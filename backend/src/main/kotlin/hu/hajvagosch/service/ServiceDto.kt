package hu.hajvagosch.service

data class ServiceDto(
    val id: Long,
    val name: String,
    val defaultDurationMinutes: Int,
    val active: Boolean
) {
    companion object {
        fun fromEntity(service: ServiceEntity): ServiceDto {
            return ServiceDto(
                id = requireNotNull(service.id),
                name = service.name,
                defaultDurationMinutes = service.defaultDurationMinutes,
                active = service.active
            )
        }
    }
}