package hu.hajvagosch.application

import hu.hajvagosch.appointment.AppointmentRepository
import hu.hajvagosch.opening.OpeningEntity
import hu.hajvagosch.opening.OpeningRepository
import hu.hajvagosch.opening.OpeningStatus
import hu.hajvagosch.service.ServiceDto
import hu.hajvagosch.service.ServiceEntity
import hu.hajvagosch.service.ServiceRepository
import hu.hajvagosch.user.CurrentUserService
import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.time.LocalDateTime
import java.time.LocalTime

@Service
class ApplicationService(
    private val applicationRepository: ApplicationRepository,
    private val applicationServiceRepository: ApplicationServiceRepository,
    private val openingRepository: OpeningRepository,
    private val serviceRepository: ServiceRepository,
    private val appointmentRepository: AppointmentRepository,
    private val currentUserService: CurrentUserService
) {

    @Transactional(readOnly = true)
    fun getMyApplications(): List<ApplicationDto> {
        val user = currentUserService.getCurrentUser()

        return applicationRepository
            .findAllByUserId(requireNotNull(user.id))
            .map { toDto(it) }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    fun getApplicationsForOpening(
        openingId: Long
    ): List<ApplicationDto> {
        findOpening(openingId)

        return applicationRepository
            .findAllByOpeningId(openingId)
            .map { toDto(it) }
    }

    @Transactional
    fun createApplication(
        openingId: Long,
        request: ApplicationRequest
    ): ApplicationDto {
        val user = currentUserService.getCurrentUser()
        val userId = requireNotNull(user.id)

        if (!user.isProfileComplete()) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Profile must be completed first"
            )
        }

        val opening = findOpening(openingId)

        validateApplicationWindow(opening)
        validateAvailability(opening, request)

        val services = findActiveServices(request.serviceIds)

        val existing = applicationRepository
            .findByUserIdAndOpeningId(userId, openingId)

        if (existing?.status == ApplicationStatus.ACTIVE) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Application already exists"
            )
        }

        val application = existing ?: ApplicationEntity(
            user = user,
            opening = opening,
            availableFrom = request.availableFrom,
            availableUntil = request.availableUntil
        )

        application.availableFrom = request.availableFrom
        application.availableUntil = request.availableUntil
        application.status = ApplicationStatus.ACTIVE
        application.createdAt = LocalDateTime.now()

        val saved = applicationRepository.save(application)

        replaceServices(saved, services)

        return toDto(saved)
    }

    @Transactional
    fun updateApplication(
        applicationId: Long,
        request: ApplicationRequest
    ): ApplicationDto {
        val application = findOwnApplication(applicationId)

        requireActive(application)
        validateApplicationWindow(application.opening)
        validateAvailability(application.opening, request)

        val services = findActiveServices(request.serviceIds)

        application.availableFrom = request.availableFrom
        application.availableUntil = request.availableUntil

        replaceServices(application, services)

        // A korábbi időpontot újra ki kell osztani.
        appointmentRepository.deleteByApplicationId(
            applicationId
        )

        return toDto(application)
    }

    @Transactional
    fun cancelApplication(
        applicationId: Long
    ): ApplicationDto {
        val application = findOwnApplication(applicationId)

        requireActive(application)

        val openingStart = LocalDateTime.of(
            application.opening.date,
            application.opening.startTime
        )

        if (!LocalDateTime.now().isBefore(openingStart)) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Opening has already started"
            )
        }

        application.status = ApplicationStatus.CANCELLED

        appointmentRepository.deleteByApplicationId(
            applicationId
        )

        return toDto(application)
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

    private fun findOwnApplication(
        id: Long
    ): ApplicationEntity {
        val user = currentUserService.getCurrentUser()

        val application = applicationRepository.findById(id)
            .orElseThrow {
                ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Application not found"
                )
            }

        if (application.user.id != user.id) {
            throw ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "This is not your application"
            )
        }

        return application
    }

    private fun requireActive(
        application: ApplicationEntity
    ) {
        if (application.status != ApplicationStatus.ACTIVE) {
            throw ResponseStatusException(
                HttpStatus.CONFLICT,
                "Application is not active"
            )
        }
    }

    private fun validateApplicationWindow(
        opening: OpeningEntity
    ) {
        if (opening.status != OpeningStatus.PUBLISHED) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Opening is not published"
            )
        }

        if (!LocalDateTime.now().isBefore(
                opening.applicationDeadline
            )
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Application deadline has passed"
            )
        }
    }

    private fun validateAvailability(
        opening: OpeningEntity,
        request: ApplicationRequest
    ) {
        if (!request.availableUntil.isAfter(
                request.availableFrom
            )
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid availability interval"
            )
        }

        if (request.availableFrom.isBefore(opening.startTime) ||
            request.availableUntil.isAfter(opening.endTime)
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Availability must be within opening hours"
            )
        }

        if (!isQuarterHour(request.availableFrom) ||
            !isQuarterHour(request.availableUntil)
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Times must use 15-minute intervals"
            )
        }
    }

    private fun isQuarterHour(time: LocalTime): Boolean {
        return time.minute % 15 == 0 &&
                time.second == 0 &&
                time.nano == 0
    }

    private fun findActiveServices(
        ids: Set<Long>
    ): List<ServiceEntity> {
        val services = serviceRepository.findAllById(ids)

        if (ids.isEmpty() ||
            services.size != ids.size ||
            services.any { !it.active }
        ) {
            throw ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid or inactive service selected"
            )
        }

        return services
    }

    private fun replaceServices(
        application: ApplicationEntity,
        services: List<ServiceEntity>
    ) {
        val applicationId = requireNotNull(application.id)

        applicationServiceRepository
            .deleteAllByApplicationId(applicationId)

        applicationServiceRepository.flush()

        applicationServiceRepository.saveAll(
            services.map { service ->
                ApplicationServiceEntity(
                    application = application,
                    service = service
                )
            }
        )
    }

    private fun toDto(
        application: ApplicationEntity
    ): ApplicationDto {
        val applicationId = requireNotNull(application.id)

        val services = applicationServiceRepository
            .findAllByApplicationId(applicationId)
            .map { ServiceDto.fromEntity(it.service) }

        return ApplicationDto(
            id = applicationId,
            openingId = requireNotNull(application.opening.id),
            userId = requireNotNull(application.user.id),
            name = application.user.name,
            nickname = application.user.nickname,
            email = application.user.email,
            availableFrom = application.availableFrom,
            availableUntil = application.availableUntil,
            services = services,
            estimatedDurationMinutes = services.sumOf {
                it.defaultDurationMinutes
            },
            status = application.status,
            createdAt = application.createdAt
        )
    }
}