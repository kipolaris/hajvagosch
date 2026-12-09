package hu.hajvagosch.application

import jakarta.validation.constraints.NotEmpty
import java.time.LocalTime

data class ApplicationRequest(

    @field:NotEmpty
    val serviceIds: Set<Long>,

    val availableFrom: LocalTime,

    val availableUntil: LocalTime
)