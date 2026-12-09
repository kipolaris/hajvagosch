package hu.hajvagosch.user

data class UserDto(
    val id: Long,
    val name: String?,
    val nickname: String?,
    val email: String?,
    val role: UserRole,
    val profileComplete: Boolean
) {
    companion object {
        fun fromEntity(user: UserEntity): UserDto {
            return UserDto(
                id = requireNotNull(user.id),
                name = user.name,
                nickname = user.nickname,
                email = user.email,
                role = user.role,
                profileComplete = user.isProfileComplete()
            )
        }
    }
}