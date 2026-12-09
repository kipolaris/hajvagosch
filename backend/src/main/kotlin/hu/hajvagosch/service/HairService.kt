package hu.hajvagosch.service

import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException

@Service
class HairService(
    private val serviceRepository: ServiceRepository
) {

    @Transactional(readOnly = true)
    fun getActiveServices(): List<ServiceDto> {
        return serviceRepository.findAllByActiveTrue()
            .map { ServiceDto.fromEntity(it) }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    fun getAllServices(): List<ServiceDto> {
        return serviceRepository.findAll()
            .map { ServiceDto.fromEntity(it) }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun createService(request: ServiceRequest): ServiceDto {
        val service = ServiceEntity(
            name = request.name.trim(),
            defaultDurationMinutes = request.defaultDurationMinutes
        )

        return ServiceDto.fromEntity(
            serviceRepository.save(service)
        )
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun updateService(
        id: Long,
        request: ServiceRequest
    ): ServiceDto {
        val service = findService(id)

        service.name = request.name.trim()
        service.defaultDurationMinutes =
            request.defaultDurationMinutes

        return ServiceDto.fromEntity(service)
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    fun setServiceActive(
        id: Long,
        active: Boolean
    ): ServiceDto {
        val service = findService(id)

        service.active = active

        return ServiceDto.fromEntity(service)
    }

    private fun findService(id: Long): ServiceEntity {
        return serviceRepository.findById(id)
            .orElseThrow {
                ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Service not found"
                )
            }
    }
}