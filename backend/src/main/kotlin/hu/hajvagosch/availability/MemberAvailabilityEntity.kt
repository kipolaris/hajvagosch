package hu.hajvagosch.availability

import hu.hajvagosch.opening.OpeningEntity
import hu.hajvagosch.user.UserEntity
import jakarta.persistence.*
import java.time.LocalTime

@Entity
@Table(
    name = "member_availabilities",
    uniqueConstraints = [
        UniqueConstraint(columnNames = ["user_id", "opening_id"])
    ]
)
class MemberAvailabilityEntity(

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
    var availableUntil: LocalTime
)