package hu.hajvagosch.appointment

import hu.hajvagosch.opening.OpeningDto
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/appointments")
class AppointmentController(
    private val appointmentService: AppointmentService
) {

    @GetMapping("/me")
    fun getMyAppointments(): List<AppointmentDto> {
        return appointmentService.getMyAppointments()
    }

    @GetMapping("/opening/{openingId}")
    fun getAppointmentsForOpening(
        @PathVariable openingId: Long
    ): List<AppointmentDto> {
        return appointmentService
            .getAppointmentsForOpening(openingId)
    }

    @PutMapping("/application/{applicationId}")
    fun assignAppointment(
        @PathVariable applicationId: Long,
        @Valid @RequestBody request: AppointmentRequest
    ): AppointmentDto {
        return appointmentService
            .assignAppointment(applicationId, request)
    }

    @DeleteMapping("/application/{applicationId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun deleteAppointment(
        @PathVariable applicationId: Long
    ) {
        appointmentService.deleteAppointment(applicationId)
    }

    @PatchMapping("/opening/{openingId}/publish")
    fun publishSchedule(
        @PathVariable openingId: Long
    ): OpeningDto {
        return appointmentService.publishSchedule(openingId)
    }

    @PatchMapping("/opening/{openingId}/unpublish")
    fun unpublishSchedule(
        @PathVariable openingId: Long
    ): OpeningDto {
        return appointmentService.unpublishSchedule(openingId)
    }
}