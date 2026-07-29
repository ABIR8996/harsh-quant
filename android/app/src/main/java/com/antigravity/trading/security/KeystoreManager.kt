package com.antigravity.trading.security

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

/**
 * HARSH QUANT - HARDWARE SECURE KEYSTORE MANAGER
 * Encrypts Exchange API Keys using Android KeyStore TEE (Trusted Execution Environment) / SE.
 */
class KeystoreManager(context: Context) {

    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val sharedPreferences = EncryptedSharedPreferences.create(
        context,
        "secure_trading_keys",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    fun saveApiKeys(apiKey: String, apiSecret: String) {
        sharedPreferences.edit()
            .putString("EXCHANGE_API_KEY", apiKey)
            .putString("EXCHANGE_API_SECRET", apiSecret)
            .apply()
    }

    fun getApiKey(): String? = sharedPreferences.getString("EXCHANGE_API_KEY", null)
    fun getApiSecret(): String? = sharedPreferences.getString("EXCHANGE_API_SECRET", null)
}
