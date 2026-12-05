package hu.hajvagosch.user

import org.springframework.data.jpa.repository.JpaRepository

interface UserRepository : JpaRepository<UserEntity, Long> {

    fun findByGoogleId(googleId: String): UserEntity?
}