package hu.hajvagosch.opening

import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.time.LocalDateTime
import java.time.LocalTime

@Service
class OpeningService(
    private val openingRepository: OpeningRepository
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
        validateOpening(request)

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
    fun cancelOpening(id: Long): OpeningDto {
        val opening = findOpening(id)

        opening.status = OpeningStatus.CANCELLED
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
}