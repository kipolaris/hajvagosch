package hu.hajvagosch.user

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class UpdateProfileRequest(

    @field:NotBlank
    @field:Size(max = 255)
    val name: String,

    @field:Size(max = 255)
    val nickname: String? = null,

    @field:NotBlank
    @field:Email
    @field:Size(max = 255)
    val email: String
)