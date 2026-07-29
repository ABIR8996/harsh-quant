package com.antigravity.trading.utils

import kotlin.math.abs
import kotlin.math.ln
import kotlin.math.max

/**
 * HARSH QUANT - MATHEMATICALLY ALIGNED TECHNICAL INDICATORS
 * Matches Python train_quantize.py formula exactly to avoid feature drift.
 */
data class OHLCV(
    val open: Double,
    val high: Double,
    val low: Double,
    val close: Double,
    val volume: Double
)

object IndicatorMath {

    fun calculateFeatures(data: List<OHLCV>): Array<FloatArray> {
        val n = data.size
        if (n == 0) return emptyArray()

        val featureMatrix = Array(n) { FloatArray(8) }

        val closes = data.map { it.close }.toDoubleArray()
        val highs = data.map { it.high }.toDoubleArray()
        val lows = data.map { it.low }.toDoubleArray()
        val volumes = data.map { it.volume }.toDoubleArray()

        // 1. EMA 14
        val ema14 = DoubleArray(n)
        val alphaEma = 2.0 / (14.0 + 1.0)
        ema14[0] = closes[0]
        for (i in 1 until n) {
            ema14[i] = closes[i] * alphaEma + ema14[i - 1] * (1.0 - alphaEma)
        }

        // 2. RSI 14
        val gains = DoubleArray(n)
        val losses = DoubleArray(n)
        for (i in 1 until n) {
            val delta = closes[i] - closes[i - 1]
            if (delta > 0) gains[i] = delta else losses[i] = -delta
        }

        val avgGain = DoubleArray(n)
        val avgLoss = DoubleArray(n)
        for (i in 1 until n) {
            avgGain[i] = (avgGain[i - 1] * 13.0 + gains[i]) / 14.0
            avgLoss[i] = (avgLoss[i - 1] * 13.0 + losses[i]) / 14.0
        }

        // 3. NATR 14
        val trueRange = DoubleArray(n)
        trueRange[0] = highs[0] - lows[0]
        for (i in 1 until n) {
            val prevClose = closes[i - 1]
            val tr1 = highs[i] - lows[i]
            val tr2 = abs(highs[i] - prevClose)
            val tr3 = abs(lows[i] - prevClose)
            trueRange[i] = max(tr1, max(tr2, tr3))
        }

        val atr = DoubleArray(n)
        atr[0] = trueRange[0]
        val alphaAtr = 1.0 / 14.0
        for (i in 1 until n) {
            atr[i] = trueRange[i] * alphaAtr + atr[i - 1] * (1.0 - alphaAtr)
        }

        // Volume Stats
        val volMean = volumes.average()
        val volStd = Math.sqrt(volumes.map { Math.pow(it - volMean, 2.0) }.average()) + 1e-8

        // Populate Matrix
        for (i in 0 until n) {
            val emaRatio = (closes[i] - ema14[i]) / (ema14[i] + 1e-8)

            val rs = avgGain[i] / (avgLoss[i] + 1e-8)
            val rsiNorm = (100.0 - (100.0 / (1.0 + rs))) / 100.0

            val natr = (atr[i] / (closes[i] + 1e-8)) * 100.0
            val logReturn = if (i > 0) ln(closes[i] / closes[i - 1]) else 0.0
            val highLowDiff = (highs[i] - lows[i]) / (closes[i] + 1e-8)
            val volZScore = (volumes[i] - volMean) / volStd

            featureMatrix[i][0] = closes[i].toFloat()
            featureMatrix[i][1] = volumes[i].toFloat()
            featureMatrix[i][2] = emaRatio.toFloat()
            featureMatrix[i][3] = rsiNorm.toFloat()
            featureMatrix[i][4] = natr.toFloat()
            featureMatrix[i][5] = logReturn.toFloat()
            featureMatrix[i][6] = highLowDiff.toFloat()
            featureMatrix[i][7] = volZScore.toFloat()
        }

        return featureMatrix
    }
}
