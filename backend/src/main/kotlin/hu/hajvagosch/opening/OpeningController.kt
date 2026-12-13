package hu.hajvagosch.opening

import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/openings")
class OpeningController(
    private val openingService: OpeningService
) {

    @GetMapping
    fun getPublishedOpenings(): List<OpeningDto> {
        return openingService.getPublishedOpenings()
    }

    @GetMapping("/all")
    fun getAllOpenings(): List<OpeningDto> {
        return openingService.getAllOpenings()
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun createOpening(
        @Valid @RequestBody request: OpeningRequest
    ): OpeningDto {
        return openingService.createOpening(request)
    }

    @PutMapping("/{id}")
    fun updateOpening(
        @PathVariable id: Long,
        @Valid @RequestBody request: OpeningRequest
    ): OpeningDto {
        return openingService.updateOpening(id, request)
    }

    @PatchMapping("/{id}/publish")
    fun publishOpening(
        @PathVariable id: Long
    ): OpeningDto {
        return openingService.publishOpening(id)
    }

    @PatchMapping("/{id}/unpublish")
    fun unpublishOpening(
        @PathVariable id: Long
    ): OpeningDto {
        return openingService.unpublishOpening(id)
    }

    @PatchMapping("/{id}/cancel")
    fun cancelOpening(
        @PathVariable id: Long
    ): OpeningDto {
        return openingService.cancelOpening(id)
    }

    @PatchMapping("/{id}/restore")
    fun restoreOpening(
        @PathVariable id: Long
    ): OpeningDto {
        return openingService.restoreOpening(id)
    }
}