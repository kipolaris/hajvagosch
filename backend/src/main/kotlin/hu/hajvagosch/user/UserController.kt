package hu.hajvagosch.user

import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/users")
class UserController(
    private val userService: UserService
) {

    @PutMapping("/me/profile")
    fun updateProfile(
        @Valid @RequestBody request: UpdateProfileRequest
    ): UserDto {
        return userService.updateProfile(request)
    }
}