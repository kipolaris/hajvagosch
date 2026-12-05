package hu.hajvagosch.user

import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Service

@Service
class CurrentUserService(
    private val userRepository: UserRepository
) {

    fun getCurrentUser(): UserEntity {
        val principal = SecurityContextHolder.getContext()
            .authentication?.principal as? OidcUser
            ?: error("No authenticated user")
        val googleId = requireNotNull(principal.subject) {
            "Google subject identifier is missing"
        }

        return userRepository.findByGoogleId(googleId)
            ?: error("User not found")
    }
}