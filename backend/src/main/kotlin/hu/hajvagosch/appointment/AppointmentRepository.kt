package hu.hajvagosch.appointment

import org.springframework.data.jpa.repository.JpaRepository

interface AppointmentRepository :
    JpaRepository<AppointmentEntity, Long> {

    fun findByApplicationId(
        applicationId: Long
    ): AppointmentEntity?

    fun findAllByApplicationOpeningId(
        openingId: Long
    ): List<AppointmentEntity>

    fun deleteByApplicationId(applicationId: Long)
}