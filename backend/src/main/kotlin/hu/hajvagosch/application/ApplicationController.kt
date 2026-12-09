package hu.hajvagosch.application

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/applications")
class ApplicationController(
    private val applicationService: ApplicationService
) {

    @GetMapping("/me")
    fun getMyApplications(): List<ApplicationDto> {
        return applicationService.getMyApplications()
    }

    @GetMapping("/opening/{openingId}")
    fun getApplicationsForOpening(
        @PathVariable openingId: Long
    ): List<ApplicationDto> {
        return applicationService
            .getApplicationsForOpening(openingId)
    }

    @PostMapping("/opening/{openingId}")
    @ResponseStatus(HttpStatus.CREATED)
    fun createApplication(
        @PathVariable openingId: Long,
        @Valid @RequestBody request: ApplicationRequest
    ): ApplicationDto {
        return applicationService
            .createApplication(openingId, request)
    }

    @PutMapping("/{id}")
    fun updateApplication(
        @PathVariable id: Long,
        @Valid @RequestBody request: ApplicationRequest
    ): ApplicationDto {
        return applicationService
            .updateApplication(id, request)
    }

    @PatchMapping("/{id}/cancel")
    fun cancelApplication(
        @PathVariable id: Long
    ): ApplicationDto {
        return applicationService.cancelApplication(id)
    }
}