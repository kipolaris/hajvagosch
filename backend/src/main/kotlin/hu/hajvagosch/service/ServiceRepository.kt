package hu.hajvagosch.service

import org.springframework.data.jpa.repository.JpaRepository

interface ServiceRepository : JpaRepository<ServiceEntity, Long> {

    fun findAllByActiveTrue(): List<ServiceEntity>
}