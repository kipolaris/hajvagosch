package hu.hajvagosch.appointment

import java.time.LocalTime

data class AppointmentDto(
    val id: Long,
    val applicationId: Long,
    val openingId: Long,
    val startTime: LocalTime,
    val endTime: LocalTime,
    val durationMinutes: Int
) {
    companion object {
        fun fromEntity(
            appointment: AppointmentEntity
        ): AppointmentDto {
            return AppointmentDto(
                id = requireNotNull(appointment.id),
                applicationId = requireNotNull(
                    appointment.application.id
                ),
                openingId = requireNotNull(
                    appointment.application.opening.id
                ),
                startTime = appointment.startTime,
                endTime = appointment.calculateEndTime(),
                durationMinutes = appointment.durationMinutes
            )
        }
    }
}