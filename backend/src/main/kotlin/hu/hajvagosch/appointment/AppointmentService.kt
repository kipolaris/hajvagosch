package hu.hajvagosch.appointment

import hu.hajvagosch.application.ApplicationEntity
import hu.hajvagosch.application.ApplicationRepository
import hu.hajvagosch.application.ApplicationServiceRepository
import hu.hajvagosch.application.ApplicationStatus
import hu.hajvagosch.opening.OpeningEntity
import hu.hajvagosch.opening.OpeningRepository
import hu.hajvagosch.opening.OpeningDto
import hu.hajvagosch.opening.OpeningStatus
import hu.hajvagosch.user.CurrentUserService
import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.time.LocalDateTime
import java.time.LocalTime

@Service
class AppointmentService(
    private val appointmentRepository: AppointmentRepository,
    private val applicationRepository: ApplicationRepository,
    private val applicationServiceRepository: ApplicationServiceRepository,
    private val openingRepository: OpeningRepository,
    private val currentUserService: CurrentUserService
) {

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    fun getAppointmentsForOpening(
        openingId: Long
    ): List<AppointmentDto> {
        findOpening(openingId)

        return appointmentRepository
            .findAllByApplicationOpeningId(openingId)
            .sortedBy { it.startTime }
            .map { AppointmentDto.fromEntity(it) }
    }

    @Transactional(readOnly = true)
    fun getMyAppointments(): List<AppointmentDto> {
        val user = currentUserService.getCurrentUser()

        return applicationRepository
            .findAllByUserId(requireNotNull(user.id))
            .filter {
                it.status == ApplicationStatus.ACTIVE &&
                        it.opening.status == OpeningStatus.PUBLISHED &&
                        it.opening.schedulePublished
            }
            .mapNotNull {
                appointmentRepository.findByApplicationId(
                    requireNotNull(it.id)
                )
            }
            .map { AppointmentDto.fromEntity(it) }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun assignAppointment(
        applicationId: Long,
        request: AppointmentRequest
    ): AppointmentDto {
        val application = findApplication(applicationId)

        requireEditableOpening(application.opening)

        if (application.status != ApplicationStatus.ACTIVE) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Application is not active"
            )
        }

        val duration = request.durationMinutes
            ?: calculateDefaultDuration(applicationId)

        validateAppointment(
            application,
            request.startTime,
            duration
        )

        val appointment = appointmentRepository
            .findByApplicationId(applicationId)
            ?: AppointmentEntity(
                application = application,
                startTime = request.startTime,
                durationMinutes = duration
            )

        appointment.startTime = request.startTime
        appointment.durationMinutes = duration

        return AppointmentDto.fromEntity(
            appointmentRepository.save(appointment)
        )
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun deleteAppointment(applicationId: Long) {
        val application = findApplication(applicationId)

        requireEditableOpening(application.opening)

        appointmentRepository.deleteByApplicationId(
            applicationId
        )
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun publishSchedule(openingId: Long): OpeningDto {
        val opening = findOpening(openingId)

        requireEditableOpening(opening)

        if (LocalDateTime.now().isBefore(
                opening.applicationDeadline
            )
        ) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Application deadline has not passed"
            )
        }

        opening.schedulePublished = true

        return OpeningDto.fromEntity(opening)
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun unpublishSchedule(openingId: Long): OpeningDto {
        val opening = findOpening(openingId)

        requireEditableOpening(opening)

        opening.schedulePublished = false

        return OpeningDto.fromEntity(opening)
    }

    private fun calculateDefaultDuration(
        applicationId: Long
    ): Int {
        return applicationServiceRepository
            .findAllByApplicationId(applicationId)
            .sumOf { it.service.defaultDurationMinutes }
    }

    private fun validateAppointment(
        application: ApplicationEntity,
        startTime: LocalTime,
        durationMinutes: Int
    ) {
        if (durationMinutes <= 0) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Duration must be positive"
            )
        }

        if (startTime.minute % 15 != 0 ||
            startTime.second != 0 ||
            startTime.nano != 0
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Start time must use 15-minute intervals"
            )
        }

        val opening = application.opening

        val start = LocalDateTime.of(
            opening.date,
            startTime
        )

        val end = start.plusMinutes(
            durationMinutes.toLong()
        )

        val openingStart = LocalDateTime.of(
            opening.date,
            opening.startTime
        )

        val openingEnd = LocalDateTime.of(
            opening.date,
            opening.endTime
        )

        val availableFrom = LocalDateTime.of(
            opening.date,
            application.availableFrom
        )

        val availableUntil = LocalDateTime.of(
            opening.date,
            application.availableUntil
        )

        if (start.isBefore(openingStart) ||
            end.isAfter(openingEnd)
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Appointment must be within opening hours"
            )
        }

        if (start.isBefore(availableFrom) ||
            end.isAfter(availableUntil)
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Appointment must be within client availability"
            )
        }
    }

    private fun requireEditableOpening(
        opening: OpeningEntity
    ) {
        if (opening.status != OpeningStatus.PUBLISHED) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Opening is not published"
            )
        }

        val openingStart = LocalDateTime.of(
            opening.date,
            opening.startTime
        )

        if (!LocalDateTime.now().isBefore(openingStart)) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Opening has already started"
            )
        }
    }

    private fun findApplication(
        id: Long
    ): ApplicationEntity {
        return applicationRepository.findById(id)
            .orElseThrow {
                ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Application not found"
                )
            }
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
}