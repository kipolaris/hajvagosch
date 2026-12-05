package hu.hajvagosch.auth

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.access.hierarchicalroles.RoleHierarchy
import org.springframework.security.access.hierarchicalroles.RoleHierarchyImpl
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.csrf.CookieCsrfTokenRepository

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
class SecurityConfig(
    private val customOidcUserService: CustomOidcUserService
) {

    @Bean
    fun roleHierarchy(): RoleHierarchy {
        return RoleHierarchyImpl.fromHierarchy(
            """
            ROLE_ADMIN > ROLE_MEMBER
            ROLE_MEMBER > ROLE_CLIENT
            """.trimIndent()
        )
    }

    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {

        http.authorizeHttpRequests { auth ->
            auth
                .requestMatchers("/error").permitAll()
                .anyRequest().authenticated()
        }

        http.oauth2Login { oauth ->
            oauth.userInfoEndpoint { userInfo ->
                userInfo.oidcUserService(customOidcUserService)
            }

            oauth.defaultSuccessUrl("/api/auth/me", true)
        }

        http.csrf { csrf ->
            csrf.csrfTokenRepository(
                CookieCsrfTokenRepository.withHttpOnlyFalse()
            )
        }

        return http.build()
    }
}