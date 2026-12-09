package hu.hajvagosch.appointment

import jakarta.validation.constraints.Positive
import java.time.LocalTime

data class AppointmentRequest(
    val startTime: LocalTime,

    @field:Positive
    val durationMinutes: Int? = null
)