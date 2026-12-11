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
import org.springframework.http.HttpStatus
import org.springframework.security.web.authentication.HttpStatusEntryPoint
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher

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

            oauth.defaultSuccessUrl("http://localhost:5173/", true)
        }

        http.exceptionHandling { exceptions ->
            exceptions.defaultAuthenticationEntryPointFor(
                HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                PathPatternRequestMatcher.withDefaults()
                    .matcher("/api/**")
            )
        }

        http.csrf { csrf ->
            csrf.csrfTokenRepository(
                CookieCsrfTokenRepository.withHttpOnlyFalse()
            )
        }

        http.logout { logout ->
            logout.logoutUrl("/api/auth/logout")
            logout.logoutSuccessHandler { _, response, _ ->
                response.status = HttpStatus.NO_CONTENT.value()
            }
            logout.invalidateHttpSession(true)
            logout.deleteCookies("JSESSIONID", "XSRF-TOKEN")
        }

        return http.build()
    }
}