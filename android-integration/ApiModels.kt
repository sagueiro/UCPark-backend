package com.vp.ucpark.data.dto

// Taruh file ini di: app/src/main/java/com/vp/ucpark/data/dto/
// Nama field = nama JSON dari backend (camelCase), jadi tidak perlu @SerializedName.

data class RegisterRequest(
    val fullName: String,
    val email: String,
    val password: String,
    val confirmPassword: String
)

data class LoginRequest(val email: String, val password: String)

data class UpdateProfileRequest(val fullName: String)

data class UserDTO(
    val id: Int,
    val fullName: String,
    val email: String,
    val role: String
)

data class AuthResponseDTO(val token: String, val user: UserDTO)

data class AreaDTO(
    val id: String,
    val name: String,
    val shortName: String,
    val badge: String
)

data class SectorDTO(
    val id: String,
    val name: String,
    val range: String,
    val total: Int,
    val occupied: Int,
    val available: Int
)

data class ParkingSummaryDTO(
    val area: AreaDTO,
    val total: Int,
    val available: Int,
    val occupied: Int,
    val lastUpdated: String?,
    val sectors: List<SectorDTO>
)

data class ReportDTO(
    val id: Int,
    val author: String,
    val timeAgo: String,
    val title: String,
    val description: String,
    val status: String,      // "Menunggu" | "Diproses" | "Selesai"
    val isMine: Boolean,
    val imageUrl: String?,
    val createdAt: String
)

data class ReportListDTO(val total: Int, val reports: List<ReportDTO>)

data class ErrorDTO(val error: String)
