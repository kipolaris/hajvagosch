package hu.hajvagosch.availability

import org.springframework.data.jpa.repository.JpaRepository

interface MemberAvailabilityRepository :
    JpaRepository<MemberAvailabilityEntity, Long> {

    fun findAllByOpeningId(
        openingId: Long
    ): List<MemberAvailabilityEntity>

    fun findByUserIdAndOpeningId(
        userId: Long,
        openingId: Long
    ): MemberAvailabilityEntity?
}