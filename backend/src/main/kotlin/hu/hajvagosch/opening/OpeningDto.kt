package hu.hajvagosch.opening

import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime

data class OpeningDto(
    val id: Long,
    val name: String,
    val date: LocalDate,
    val startTime: LocalTime,
    val endTime: LocalTime,
    val applicationDeadline: LocalDateTime,
    val status: OpeningStatus,
    val schedulePublished: Boolean
) {
    companion object {
        fun fromEntity(opening: OpeningEntity): OpeningDto {
            return OpeningDto(
                id = requireNotNull(opening.id),
                name = opening.name,
                date = opening.date,
                startTime = opening.startTime,
                endTime = opening.endTime,
                applicationDeadline = opening.applicationDeadline,
                status = opening.status,
                schedulePublished = opening.schedulePublished
            )
        }
    }
}