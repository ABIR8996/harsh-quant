package com.antigravity.trading.service

import android.app.*
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import com.antigravity.trading.ml.TFLiteTrader
import com.antigravity.trading.network.CryptoWebSocketClient
import com.antigravity.trading.utils.IndicatorMath
import com.antigravity.trading.utils.OHLCV
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.collectLatest

/**
 * HARSH QUANT - FOREGROUND SERVICE WITH WAKELOCK
 * Guarantees 24/7 background algorithmic execution without OS Doze mode killing the process.
 */
class TradingForegroundService : Service() {

    private val serviceScope = CoroutineScope(Dispatchers.Default + SupervisorJob())
    private var wakeLock: PowerManager.WakeLock? = null

    private lateinit var wsClient: CryptoWebSocketClient
    private lateinit var tfLiteTrader: TFLiteTrader
    private val buffer = mutableListOf<OHLCV>()

    companion object {
        const val CHANNEL_ID = "harsh_trading_channel"
        const val NOTIFICATION_ID = 888
    }

    override fun onCreate() {
        super.onCreate()

        // Acquire Partial WakeLock
        val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "HarshQuant::TradingWakeLock").apply {
            acquire()
        }

        createNotificationChannel()
        startForeground(NOTIFICATION_ID, buildNotification("Initializing ML Trading Engine..."))

        tfLiteTrader = TFLiteTrader(this)
        wsClient = CryptoWebSocketClient()
        wsClient.connect()

        startTradingPipeline()
    }

    private fun startTradingPipeline() {
        serviceScope.launch {
            wsClient.tickerFlow.collectLatest { ticker ->
                ticker?.let {
                    val ohlcv = OHLCV(it.price, it.price, it.price, it.price, it.volume)
                    buffer.add(ohlcv)

                    if (buffer.size > 50) buffer.removeAt(0)

                    if (buffer.size >= 30) {
                        val features = IndicatorMath.calculateFeatures(buffer.takeLast(30))
                        val upProbability = tfLiteTrader.predictDirection(features)

                        val signalText = when {
                            upProbability > 0.65f -> "🚀 BUY SIGNAL (Conf: ${(upProbability * 100).toInt()}%)"
                            upProbability < 0.35f -> "📉 SELL SIGNAL (Conf: ${((1 - upProbability) * 100).toInt()}%)"
                            else -> "⏸ HOLD (${(upProbability * 100).toInt()}%)"
                        }

                        updateNotification("BTC Price: $${it.price} | $signalText")
                    }
                }
            }
        }
    }

    private fun buildNotification(text: String): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("HARSH Quant Engine (Active)")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.ic_menu_compass)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setOngoing(true)
            .build()
    }

    private fun updateNotification(text: String) {
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        notificationManager.notify(NOTIFICATION_ID, buildNotification(text))
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Harsh Algorithmic Trading Service",
                NotificationManager.IMPORTANCE_LOW
            )
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
        wsClient.disconnect()
        tfLiteTrader.close()
        wakeLock?.release()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
