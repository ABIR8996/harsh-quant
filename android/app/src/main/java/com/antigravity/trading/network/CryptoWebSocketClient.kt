package com.antigravity.trading.network

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import okhttp3.*
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/**
 * HARSH QUANT - REACTIVE WEBSOCKET NETWORK LAYER
 * Streams live exchange orderbook/ticker data directly into Kotlin StateFlow.
 */
data class TickerUpdate(
    val symbol: String,
    val price: Double,
    val volume: Double,
    val timestamp: Long
)

class CryptoWebSocketClient(private val wssUrl: String = "wss://stream.binance.com:9443/ws/btcusdt@ticker") {

    private val client = OkHttpClient.Builder()
        .readTimeout(0, TimeUnit.MILLISECONDS)
        .pingInterval(10, TimeUnit.SECONDS)
        .build()

    private var webSocket: WebSocket? = null

    private val _tickerFlow = MutableStateFlow<TickerUpdate?>(null)
    val tickerFlow: StateFlow<TickerUpdate?> = _tickerFlow.asStateFlow()

    fun connect() {
        val request = Request.Builder().url(wssUrl).build()
        webSocket = client.newWebSocket(request, object : WebSocketListener() {
            override fun onMessage(webSocket: WebSocket, text: String) {
                try {
                    val json = JSONObject(text)
                    val update = TickerUpdate(
                        symbol = json.optString("s", "BTCUSDT"),
                        price = json.optString("c", "0").toDouble(),
                        volume = json.optString("v", "0").toDouble(),
                        timestamp = json.optLong("E", System.currentTimeMillis())
                    )
                    _tickerFlow.value = update
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }

            override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
                // Auto-reconnect after 3 seconds on network drop
                Thread.sleep(3000)
                connect()
            }
        })
    }

    fun disconnect() {
        webSocket?.close(1000, "App Service Stopped")
    }
}
