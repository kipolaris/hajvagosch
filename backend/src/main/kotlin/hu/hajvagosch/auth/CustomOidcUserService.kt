package hu.hajvagosch.auth

import hu.hajvagosch.user.UserEntity
import hu.hajvagosch.user.UserRepository
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.stereotype.Service

@Service
class CustomOidcUserService(
    private val userRepository: UserRepository
) : OidcUserService() {

    override fun loadUser(userRequest: OidcUserRequest): OidcUser {
        val oidcUser = super.loadUser(userRequest)
        val googleId = requireNotNull(oidcUser.subject) {
            "Google subject identifier is missing"
        }

        val user = userRepository.findByGoogleId(googleId)
            ?: userRepository.save(
                UserEntity(
                    googleId = googleId
                )
            )

        val authorities = oidcUser.authorities +
                SimpleGrantedAuthority("ROLE_${user.role.name}")

        return DefaultOidcUser(
            authorities,
            oidcUser.idToken,
            oidcUser.userInfo
        )
    }
}