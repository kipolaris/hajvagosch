package hu.hajvagosch.application

import hu.hajvagosch.service.ServiceDto
import java.time.LocalTime
import java.time.LocalDateTime

data class ApplicationDto(
    val id: Long,
    val openingId: Long,
    val userId: Long,
    val name: String?,
    val nickname: String?,
    val email: String?,
    val availableFrom: LocalTime,
    val availableUntil: LocalTime,
    val services: List<ServiceDto>,
    val estimatedDurationMinutes: Int,
    val status: ApplicationStatus,
    val createdAt: LocalDateTime
)