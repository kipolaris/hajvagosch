package hu.hajvagosch.opening

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime

data class OpeningRequest(
    @field:NotBlank
    @field:Size(max = 255)
    val name: String,

    val date: LocalDate,
    val startTime: LocalTime,
    val endTime: LocalTime,
    val applicationDeadline: LocalDateTime
)