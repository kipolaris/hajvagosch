package hu.hajvagosch.opening

import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime

data class OpeningRequest(
    val date: LocalDate,
    val startTime: LocalTime,
    val endTime: LocalTime,
    val applicationDeadline: LocalDateTime
)