package hu.hajvagosch.opening

import jakarta.persistence.*
import java.time.LocalDate
import java.time.LocalTime
import java.time.LocalDateTime

@Entity
@Table(name = "openings")
class OpeningEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Column(nullable = false, length = 255)
    var name: String,

    @Column(nullable = false)
    var date: LocalDate,

    @Column(nullable = false)
    var startTime: LocalTime,

    @Column(nullable = false)
    var endTime: LocalTime,

    @Column(nullable = false)
    var applicationDeadline: LocalDateTime,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: OpeningStatus = OpeningStatus.DRAFT,

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status")
    var previousStatus: OpeningStatus? = null,

    @Column(nullable = false)
    var schedulePublished: Boolean = false
)