package hu.hajvagosch.application

import hu.hajvagosch.opening.OpeningEntity
import hu.hajvagosch.user.UserEntity
import jakarta.persistence.*
import java.time.LocalTime
import java.time.LocalDateTime

@Entity
@Table(
    name = "applications",
    uniqueConstraints = [
        UniqueConstraint(columnNames = ["user_id", "opening_id"])
    ]
)
class ApplicationEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    var user: UserEntity,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "opening_id", nullable = false)
    var opening: OpeningEntity,

    @Column(nullable = false)
    var availableFrom: LocalTime,

    @Column(nullable = false)
    var availableUntil: LocalTime,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: ApplicationStatus = ApplicationStatus.ACTIVE,

    @Column(nullable = false)
    var createdAt: LocalDateTime = LocalDateTime.now()
)