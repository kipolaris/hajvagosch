package hu.hajvagosch.appointment

import hu.hajvagosch.application.ApplicationEntity
import jakarta.persistence.*
import java.time.LocalTime

@Entity
@Table(name = "appointments")
class AppointmentEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "application_id",
        nullable = false,
        unique = true
    )
    var application: ApplicationEntity,

    @Column(nullable = false)
    var startTime: LocalTime,

    @Column(nullable = false)
    var durationMinutes: Int
) {
    fun calculateEndTime(): LocalTime {
        return startTime.plusMinutes(durationMinutes.toLong())
    }
}