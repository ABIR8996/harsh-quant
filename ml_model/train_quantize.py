"""
===============================================================================
HARSH QUANT - "ANTIGRAVITY" LIGHTWEIGHT TFLITE MODEL & INT8 QUANTIZATION
===============================================================================
Quantitative Developer Blueprint:
1. 1D-CNN + GRU Time-Series Architecture predicting Next-Bar Direction
2. Mathematically aligned Technical Indicators (EMA, RSI, Normalized ATR)
3. Full Integer (INT8) Post-Training Quantization for NPU/GPU acceleration
"""

import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models

# -----------------------------------------------------------------------------
# 1. FEATURE ENGINEERING & MATHEMATICAL ALIGNMENT
# -----------------------------------------------------------------------------
def calculate_indicators(ohlcv: np.ndarray) -> np.ndarray:
    """
    Computes 3 lightweight technical indicators with strict mathematical alignment for Kotlin.
    
    Input shape: [N, 5] where columns are [Open, High, Low, Close, Volume]
    Returns shape: [N, 8] -> [Close, Volume, EMA_Ratio, RSI, NATR, Log_Return, High_Low_Diff, Vol_ZScore]
    """
    open_p, high_p, low_p, close_p, volume = (
        ohlcv[:, 0], ohlcv[:, 1], ohlcv[:, 2], ohlcv[:, 3], ohlcv[:, 4]
    )

    n = len(close_p)

    # 1. Exponential Moving Average (EMA 14) Ratio
    # Formula: EMA_t = Close_t * alpha + EMA_{t-1} * (1 - alpha), where alpha = 2 / (period + 1)
    period_ema = 14
    alpha_ema = 2.0 / (period_ema + 1.0)
    ema14 = np.zeros(n)
    ema14[0] = close_p[0]
    for i in range(1, n):
        ema14[i] = close_p[i] * alpha_ema + ema14[i-1] * (1.0 - alpha_ema)
    ema_ratio = (close_p - ema14) / (ema14 + 1e-8)

    # 2. Relative Strength Index (RSI 14)
    # Formula: RS = Smoother_Gain / Smoother_Loss, RSI = 100 - (100 / (1 + RS))
    period_rsi = 14
    delta = np.diff(close_p, prepend=close_p[0])
    gains = np.maximum(delta, 0.0)
    losses = np.maximum(-delta, 0.0)

    avg_gain = np.zeros(n)
    avg_loss = np.zeros(n)
    avg_gain[0] = np.mean(gains[:period_rsi]) if n >= period_rsi else 0.0
    avg_loss[0] = np.mean(losses[:period_rsi]) if n >= period_rsi else 0.0

    for i in range(1, n):
        avg_gain[i] = (avg_gain[i-1] * 13.0 + gains[i]) / 14.0
        avg_loss[i] = (avg_loss[i-1] * 13.0 + losses[i]) / 14.0

    rs = avg_gain / (avg_loss + 1e-8)
    rsi = 100.0 - (100.0 / (1.0 + rs))
    # Normalized RSI to [0, 1] range for neural net stability
    rsi_norm = rsi / 100.0

    # 3. Normalized Average True Range (NATR 14)
    # Formula: TR = max(H - L, |H - C_prev|, |L - C_prev|), NATR = (ATR / Close) * 100
    prev_close = np.roll(close_p, 1)
    prev_close[0] = close_p[0]
    tr1 = high_p - low_p
    tr2 = np.abs(high_p - prev_close)
    tr3 = np.abs(low_p - prev_close)
    true_range = np.maximum(tr1, np.maximum(tr2, tr3))

    atr = np.zeros(n)
    atr[0] = true_range[0]
    alpha_atr = 1.0 / 14.0
    for i in range(1, n):
        atr[i] = true_range[i] * alpha_atr + atr[i-1] * (1.0 - alpha_atr)
    natr = (atr / (close_p + 1e-8)) * 100.0

    # Combine into feature matrix
    features = np.column_stack([
        close_p,
        volume,
        ema_ratio,
        rsi_norm,
        natr,
        np.log(close_p / prev_close),
        (high_p - low_p) / (close_p + 1e-8),
        (volume - np.mean(volume)) / (np.std(volume) + 1e-8)
    ])
    return features

# -----------------------------------------------------------------------------
# 2. ANTIGRAVITY LIGHTWEIGHT MODEL ARCHITECTURE (1D-CNN + GRU)
# -----------------------------------------------------------------------------
def build_antigravity_model(window_size=30, num_features=8):
    """
    Creates a ultra-lightweight hybrid 1D-CNN + GRU model (< 150KB size).
    Optimized for zero-latency execution on mobile GPU/NPU delegates.
    """
    inputs = layers.Input(shape=(window_size, num_features), name="input_window")
    
    # 1D-CNN for spatial feature extraction across time-steps
    x = layers.Conv1D(filters=16, kernel_size=3, padding='causal', activation='relu')(inputs)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.1)(x)

    # Lightweight GRU for temporal sequence modelling
    x = layers.GRU(units=16, return_sequences=False)(x)
    x = layers.BatchNormalization()(x)

    # Dense Classification Head: Outputs Probability of Price Increase (1 = UP, 0 = DOWN)
    x = layers.Dense(16, activation='relu')(x)
    outputs = layers.Dense(1, activation='sigmoid', name="prediction_up")(x)

    model = models.Model(inputs=inputs, outputs=outputs, name="antigravity_quant_model")
    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    return model

# -----------------------------------------------------------------------------
# 3. FULL INTEGER (INT8) POST-TRAINING QUANTIZATION
# -----------------------------------------------------------------------------
def convert_to_tflite_int8(keras_model, sample_dataset):
    """
    Converts Keras model to TFLite with Full Integer (INT8) Quantization.
    Generates representative dataset generator for exact quantization scaling.
    """
    def representative_dataset_gen():
        for i in range(100):
            # Sample slice of shape [1, 30, 8]
            sample = sample_dataset[i:i+1].astype(np.float32)
            yield [sample]

    converter = tf.lite.TFLiteConverter.from_keras_model(keras_model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    converter.representative_dataset = representative_dataset_gen

    # Enforce Full Integer Quantization for NPU compatibility
    converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
    converter.inference_input_type = tf.float32  # Kept float32 for seamless Android FloatBuffer input
    converter.inference_output_type = tf.float32

    tflite_quant_model = converter.convert()
    return tflite_quant_model

if __name__ == "__main__":
    print("⚡ Generating synthetic OHLCV time-series data...")
    np.random.seed(42)
    timesteps = 1000
    dates = np.arange(timesteps)
    price = 50000 + np.cumsum(np.random.randn(timesteps) * 150)
    high = price + np.random.rand(timesteps) * 50
    low = price - np.random.rand(timesteps) * 50
    open_p = price + np.random.randn(timesteps) * 10
    vol = np.random.rand(timesteps) * 1000 + 100

    raw_ohlcv = np.column_stack([open_p, high, low, price, vol])
    features = calculate_indicators(raw_ohlcv)

    # Prepare windowed dataset [Batch, Window_Size=30, Features=8]
    WINDOW_SIZE = 30
    X, y = [], []
    for i in range(len(features) - WINDOW_SIZE - 1):
        X.append(features[i : i + WINDOW_SIZE])
        # Target: 1 if close[t+1] > close[t], else 0
        future_return = raw_ohlcv[i + WINDOW_SIZE, 3] - raw_ohlcv[i + WINDOW_SIZE - 1, 3]
        y.append(1 if future_return > 0 else 0)

    X, y = np.array(X), np.array(y)
    print(f"Dataset shape: X={X.shape}, y={y.shape}")

    # Build and train lightweight model
    model = build_antigravity_model(WINDOW_SIZE, num_features=8)
    model.summary()

    model.fit(X, y, epochs=5, batch_size=32, verbose=1)

    # Quantize to INT8 TFLite
    print("\n⚡ Converting to Full Integer INT8 TFLite model...")
    tflite_model = convert_to_tflite_int8(model, X)

    output_path = "antigravity_quant_trader.tflite"
    with open(output_path, "wb") as f:
        f.write(tflite_model)

    print(f"✅ Model successfully saved to {output_path} ({len(tflite_model)/1024:.2f} KB)")
