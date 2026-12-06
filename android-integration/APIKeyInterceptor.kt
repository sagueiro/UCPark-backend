package com.vp.ucpark.data.remote

// GANTI isi file: app/src/main/java/com/vp/ucpark/data/remote/APIKeyInterceptor.kt
//
// Sebelumnya interceptor SELALU memasang API key, jadi token login (JWT)
// akan tertimpa. Sekarang: kalau sudah login pakai JWT, kalau belum pakai API key.

import okhttp3.Interceptor
import okhttp3.Response

object TokenStore {
    @Volatile
    var token: String? = null   // isi setelah login/register sukses, kosongkan saat logout
}

class APIKeyInterceptor(private val apiKey: String) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val bearer = TokenStore.token ?: apiKey
        val request = chain.request().newBuilder()
            .header("Authorization", "Bearer $bearer")
            .build()
        return chain.proceed(request)
    }
}
