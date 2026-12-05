package hu.hajvagosch.opening

import org.springframework.data.jpa.repository.JpaRepository

interface OpeningRepository : JpaRepository<OpeningEntity, Long> {

    fun findAllByStatusOrderByDateAscStartTimeAsc(
        status: OpeningStatus
    ): List<OpeningEntity>
}