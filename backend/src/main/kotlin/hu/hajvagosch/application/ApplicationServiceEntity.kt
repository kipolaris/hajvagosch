package hu.hajvagosch.application

import hu.hajvagosch.service.ServiceEntity
import jakarta.persistence.*

@Entity
@Table(
    name = "application_services",
    uniqueConstraints = [
        UniqueConstraint(columnNames = ["application_id", "service_id"])
    ]
)
class ApplicationServiceEntity(

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false)
    var application: ApplicationEntity,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "service_id", nullable = false)
    var service: ServiceEntity
)