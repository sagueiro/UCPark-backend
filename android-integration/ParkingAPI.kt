package com.vp.ucpark.data.remote

// GANTI isi file: app/src/main/java/com/vp/ucpark/data/remote/ParkingAPI.kt

import com.vp.ucpark.data.dto.*
import okhttp3.MultipartBody
import okhttp3.RequestBody
import retrofit2.Response
import retrofit2.http.*

interface ParkingAPI {

    // ---- parkir (getSlots SUDAH dipakai ParkingRepository kamu, tidak diubah) ----
    @GET("api/slots")
    suspend fun getSlots(): List<ParkingSlotDTO>

    @GET("parking/summary")
    suspend fun getSummary(): ParkingSummaryDTO

    // ---- akun ----
    @POST("auth/register")
    suspend fun register(@Body body: RegisterRequest): AuthResponseDTO

    @POST("auth/login")
    suspend fun login(@Body body: LoginRequest): AuthResponseDTO

    @GET("auth/me")
    suspend fun me(): UserDTO

    @PATCH("auth/me")
    suspend fun updateProfile(@Body body: UpdateProfileRequest): UserDTO

    // ---- report ----
    @GET("reports")
    suspend fun getReports(): ReportListDTO

    @Multipart
    @POST("reports")
    suspend fun createReport(
        @Part("title") title: RequestBody,
        @Part("description") description: RequestBody,
        @Part image: MultipartBody.Part? = null   // opsional
    ): ReportDTO

    @DELETE("reports/{id}")
    suspend fun deleteReport(@Path("id") id: Int): Response<Unit>
}
