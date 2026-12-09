package hu.hajvagosch.service

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Positive
import jakarta.validation.constraints.Size

data class ServiceRequest(

    @field:NotBlank
    @field:Size(max = 255)
    val name: String,

    @field:Positive
    val defaultDurationMinutes: Int
)