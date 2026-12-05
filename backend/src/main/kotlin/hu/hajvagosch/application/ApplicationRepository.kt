package hu.hajvagosch.application

import org.springframework.data.jpa.repository.JpaRepository

interface ApplicationRepository : JpaRepository<ApplicationEntity, Long> {

    fun findAllByOpeningId(openingId: Long): List<ApplicationEntity>

    fun findAllByUserId(userId: Long): List<ApplicationEntity>

    fun findByUserIdAndOpeningId(
        userId: Long,
        openingId: Long
    ): ApplicationEntity?
}