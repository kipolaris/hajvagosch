package hu.hajvagosch.service

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/services")
class ServiceController(
    private val hairService: HairService
) {

    @GetMapping
    fun getActiveServices(): List<ServiceDto> {
        return hairService.getActiveServices()
    }

    @GetMapping("/all")
    fun getAllServices(): List<ServiceDto> {
        return hairService.getAllServices()
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun createService(
        @Valid @RequestBody request: ServiceRequest
    ): ServiceDto {
        return hairService.createService(request)
    }

    @PutMapping("/{id}")
    fun updateService(
        @PathVariable id: Long,
        @Valid @RequestBody request: ServiceRequest
    ): ServiceDto {
        return hairService.updateService(id, request)
    }

    @PatchMapping("/{id}/activate")
    fun activateService(
        @PathVariable id: Long
    ): ServiceDto {
        return hairService.setServiceActive(id, true)
    }

    @PatchMapping("/{id}/deactivate")
    fun deactivateService(
        @PathVariable id: Long
    ): ServiceDto {
        return hairService.setServiceActive(id, false)
    }
}