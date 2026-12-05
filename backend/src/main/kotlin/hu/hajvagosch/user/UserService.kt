package hu.hajvagosch.user

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class UserService(
    private val currentUserService: CurrentUserService
) {

    @Transactional
    fun updateProfile(request: UpdateProfileRequest): UserDto {
        val user = currentUserService.getCurrentUser()

        user.name = request.name.trim()
        user.nickname = request.nickname
            ?.trim()
            ?.takeIf { it.isNotBlank() }
        user.email = request.email.trim()

        return UserDto.fromEntity(user)
    }
}