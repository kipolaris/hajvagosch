package hu.hajvagosch.auth

import hu.hajvagosch.user.CurrentUserService
import hu.hajvagosch.user.UserDto
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.security.web.csrf.CsrfToken

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val currentUserService: CurrentUserService
) {

    @GetMapping("/me")
    fun getCurrentUser(): UserDto {
        return UserDto.fromEntity(
            currentUserService.getCurrentUser()
        )
    }

    @GetMapping("/csrf")
    fun getCsrfToken(csrfToken: CsrfToken): CsrfToken {
        return csrfToken
    }
}