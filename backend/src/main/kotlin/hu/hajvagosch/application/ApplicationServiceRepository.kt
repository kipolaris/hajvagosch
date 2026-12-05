package hu.hajvagosch.application

import org.springframework.data.jpa.repository.JpaRepository

interface ApplicationServiceRepository :
    JpaRepository<ApplicationServiceEntity, Long> {

    fun findAllByApplicationId(
        applicationId: Long
    ): List<ApplicationServiceEntity>

    fun deleteAllByApplicationId(applicationId: Long)
}