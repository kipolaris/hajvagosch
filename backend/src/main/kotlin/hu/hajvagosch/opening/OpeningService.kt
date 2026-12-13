package hu.hajvagosch.opening

import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.time.LocalDateTime
import java.time.LocalTime
import hu.hajvagosch.appointment.AppointmentRepository

@Service
class OpeningService(
    private val openingRepository: OpeningRepository,
    private val appointmentRepository: AppointmentRepository
) {

    @Transactional(readOnly = true)
    fun getPublishedOpenings(): List<OpeningDto> {
        return openingRepository
            .findAllByStatusOrderByDateAscStartTimeAsc(
                OpeningStatus.PUBLISHED
            )
            .map { OpeningDto.fromEntity(it) }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    fun getAllOpenings(): List<OpeningDto> {
        return openingRepository.findAll()
            .sortedWith(
                compareBy({ it.date }, { it.startTime })
            )
            .map { OpeningDto.fromEntity(it) }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun createOpening(request: OpeningRequest): OpeningDto {
        validateOpening(request)

        val opening = OpeningEntity(
            name = request.name.trim(),
            date = request.date,
            startTime = request.startTime,
            endTime = request.endTime,
            applicationDeadline = request.applicationDeadline
        )

        return OpeningDto.fromEntity(
            openingRepository.save(opening)
        )
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun updateOpening(
        id: Long,
        request: OpeningRequest
    ): OpeningDto {
        val opening = findOpening(id)

        requireDraft(opening)
        requireNotStarted(opening)
        validateOpening(request)

        val dateChanged = opening.date != request.date

        val hoursChanged =
            opening.startTime != request.startTime ||
                    opening.endTime != request.endTime

        if (dateChanged || hoursChanged) {
            val appointments = appointmentRepository
                .findAllByApplicationOpeningId(id)

            val invalidAppointments = appointments.filter {
                dateChanged ||
                        it.startTime.isBefore(request.startTime) ||
                        it.calculateEndTime().isAfter(request.endTime)
            }

            appointmentRepository.deleteAll(invalidAppointments)
        }

        opening.name = request.name.trim()
        opening.date = request.date
        opening.startTime = request.startTime
        opening.endTime = request.endTime
        opening.applicationDeadline =
            request.applicationDeadline

        return OpeningDto.fromEntity(opening)
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun publishOpening(id: Long): OpeningDto {
        val opening = findOpening(id)

        requireDraft(opening)
        requireNotStarted(opening)

        if (!opening.applicationDeadline.isAfter(
                LocalDateTime.now()
            )
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Application deadline has already passed"
            )
        }

        opening.status = OpeningStatus.PUBLISHED

        return OpeningDto.fromEntity(opening)
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun unpublishOpening(id: Long): OpeningDto {
        val opening = findOpening(id)

        if (opening.status != OpeningStatus.PUBLISHED) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Opening is not published"
            )
        }

        requireNotStarted(opening)

        opening.status = OpeningStatus.DRAFT
        opening.schedulePublished = false

        return OpeningDto.fromEntity(opening)
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun cancelOpening(id: Long): OpeningDto {
        val opening = findOpening(id)

        if (opening.status == OpeningStatus.CANCELLED) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Opening is already cancelled"
            )
        }

        requireNotStarted(opening)

        opening.previousStatus = opening.status
        opening.status = OpeningStatus.CANCELLED
        opening.schedulePublished = false

        return OpeningDto.fromEntity(opening)
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun restoreOpening(id: Long): OpeningDto {
        val opening = findOpening(id)

        if (opening.status != OpeningStatus.CANCELLED) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Opening is not cancelled"
            )
        }

        requireNotStarted(opening)

        val restoredStatus =
            opening.previousStatus ?: OpeningStatus.DRAFT

        opening.status = restoredStatus
        opening.previousStatus = null
        opening.schedulePublished = false

        return OpeningDto.fromEntity(opening)
    }

    private fun findOpening(id: Long): OpeningEntity {
        return openingRepository.findById(id)
            .orElseThrow {
                ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Opening not found"
                )
            }
    }

    private fun requireDraft(opening: OpeningEntity) {
        if (opening.status != OpeningStatus.DRAFT) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Opening is not a draft"
            )
        }
    }

    private fun validateOpening(request: OpeningRequest) {
        if (request.name.isBlank() || request.name.length > 255) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid opening name"
            )
        }

        val openingStart = LocalDateTime.of(
            request.date,
            request.startTime
        )

        if (!openingStart.isAfter(LocalDateTime.now())) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Opening must be in the future"
            )
        }

        if (!request.endTime.isAfter(request.startTime)) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "End time must be after start time"
            )
        }

        if (!isQuarterHour(request.startTime) ||
            !isQuarterHour(request.endTime)
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Times must use 15-minute intervals"
            )
        }

        if (!request.applicationDeadline.isBefore(
                openingStart
            )
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Deadline must be before opening start"
            )
        }

        if (!request.applicationDeadline.isAfter(
                LocalDateTime.now()
            )
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Deadline must be in the future"
            )
        }
    }

    private fun isQuarterHour(time: LocalTime): Boolean {
        return time.minute % 15 == 0 &&
                time.second == 0 &&
                time.nano == 0
    }

    private fun requireNotStarted(opening: OpeningEntity) {
        val openingStart = LocalDateTime.of(
            opening.date,
            opening.startTime
        )

        if (!openingStart.isAfter(LocalDateTime.now())) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Opening has already started"
            )
        }
    }
}