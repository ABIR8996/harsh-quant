package com.antigravity.trading.db

import androidx.room.*

/**
 * HARSH QUANT - ROOM DATABASE ARCHITECTURE
 * Caches recent OHLCV bars and logs real-time executed trades.
 */
@Entity(tableName = "ohlcv_cache")
data class OHLCVEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val timestamp: Long,
    val open: Double,
    val high: Double,
    val low: Double,
    val close: Double,
    val volume: Double
)

@Entity(tableName = "trade_logs")
data class TradeLogEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val timestamp: Long,
    val symbol: String,
    val side: String, // BUY or SELL
    val price: Double,
    val quantity: Double,
    val confidenceScore: Float
)

@Dao
interface TradingDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOHLCV(bar: OHLCVEntity)

    @Query("SELECT * FROM ohlcv_cache ORDER BY timestamp DESC LIMIT 100")
    suspend fun getRecentBars(): List<OHLCVEntity>

    @Insert
    suspend fun logTrade(trade: TradeLogEntity)

    @Query("SELECT * FROM trade_logs ORDER BY timestamp DESC")
    suspend fun getAllTradeLogs(): List<TradeLogEntity>
}

@Database(entities = [OHLCVEntity::class, TradeLogEntity::class], version = 1, exportSchema = false)
abstract class TradingDatabase : RoomDatabase() {
    abstract fun tradingDao(): TradingDao
}
