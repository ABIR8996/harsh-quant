<div align="center">

# ⚡ HARSH QUANT // TFLite Trading Hub

**Ultra-Low Latency Cybernetic Algorithmic Trading Terminal & Local Android TFLite Architecture**

[![Vite](https://img.shields.io/badge/Vite-8.1.5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TensorFlow Lite](https://img.shields.io/badge/TensorFlow_Lite-INT8_Quantized-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)](https://www.tensorflow.org/lite)
[![Kotlin](https://img.shields.io/badge/Kotlin-Android_Mobile-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)](https://kotlinlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.style=for-the-badge)](LICENSE)

</div>

---

## 🌌 Overview

**HARSH QUANT** is a production-grade algorithmic trading dashboard and mobile code architecture designed around an **"antigravity"** engineering philosophy: ultra-lightweight, frictionless, and hardware-accelerated for sub-2ms local inference on mobile NPUs and GPUs.

It pairs a **Modern Glassmorphic Web Dashboard** (Vite + HTML5 Canvas) with a **Kotlin Android TFLite Execution Blueprint** powered by Full Integer (INT8) Quantized Neural Models.

---

## 🎨 Glassmorphic Interface Preview

> [!NOTE]
> *Screenshots below illustrate the semi-transparent frosted glass panels, space gradient accents, and real-time canvas visualizations.*

| Live Trading Feed | Overview Instance & Telemetry |
| :---: | :---: |
| ![Live Trading Feed Screenshot Placeholder](https://via.placeholder.com/600x350/0d111c/00f0ff?text=HARSH+QUANT+Live+Trading+Feed+Dashboard) | ![Overview Instance Screenshot Placeholder](https://via.placeholder.com/600x350/0d111c/9d00ff?text=NPU+Hardware+Telemetry+Dashboard) |

---

## ✨ Key Features

- 💎 **Modern Glassmorphism UI**: Semi-transparent frosted glass containers (`backdrop-filter: blur(16px)`), specular highlights, and luminous cyan/purple borders over a deep dark space gradient.
- ⚡ **Full Integer (INT8) Post-Training Quantization**: Hybrid 1D-CNN + GRU time-series model compressed to `<150 KB` for zero-latency execution.
- 🚀 **Hardware Accelerated Android Delegates**: Native Kotlin integration supporting **OpenCL/Vulkan GPU Delegate** and **Android NNAPI** NPU acceleration.
- 📐 **Strict Mathematical Indicator Alignment**: Mathematically synchronized Wilder's RSI 14, EMA 14 ratio, and NATR across Python training and Kotlin runtime to eliminate feature drift.
- 📊 **Level 2 Order Book Depth & Imbalance**: Real-time Level 2 orderbook depth view with live dual-color volume ratio bar (Bids vs Asks).
- 🚨 **Emergency Kill-Switch**: High-visibility `EMERGENCY FLATTEN` button to instantly terminate active positions and halt execution.
- 💻 **Real-time Filterable System Console**: Bottom glass console drawer streaming WebSocket events, model fallbacks, and execution logs with category filters (`ALL`, `INFO`, `SUCCESS`, `WARN`, `ERROR`, `EXECUTION`).
- 🔐 **Hardware KeyStore Security**: Android KeyStore TEE AES-256 GCM encryption for exchange API keys.

---

## 📂 Project Architecture

```
harsh/
├── index.html                   # HTML5 document with Google Fonts & meta tags
├── package.json                 # Node dependencies & Vite scripts
├── setup.sh                     # One-click environment installer & build verification script
├── LICENSE                      # MIT Open Source License
├── README.md                    # Project documentation
├── .gitignore                   # Vite & Node environment ignore configuration
├── src/
│   ├── main.js                  # Application entry point & tab router
│   ├── style.css                # Glassmorphism design system & CSS custom properties
│   ├── services/
│   │   └── tradingEngine.js     # Quantitative trading engine & telemetry simulator
│   └── utils/
│       ├── chartVisualizer.js   # Live price chart canvas renderer with trade markers
│       └── overviewVisualizer.js # NPU latency telemetry canvas renderer
├── ml_model/
│   └── train_quantize.py        # Python 1D-CNN + GRU training & INT8 TFLite converter
└── android/app/src/main/java/com/antigravity/trading/
    ├── ml/TFLiteTrader.kt       # TFLite Interpreter with GPU Delegate & NNAPI
    ├── network/CryptoWebSocketClient.kt # OkHttp WebSocket streamer with Kotlin StateFlow
    ├── service/TradingForegroundService.kt # Foreground Service with Partial WakeLock
    ├── security/KeystoreManager.kt       # EncryptedSharedPreferences with Android KeyStore
    ├── db/TradingDatabase.kt    # Room DB for OHLCV caching & trade logging
    └── utils/IndicatorMath.kt   # Kotlin technical indicators matched 1:1 with Python
```

---

## 🛠️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (`>= 18.0.0`)
- [npm](https://www.npmjs.com/) (`>= 9.0.0`)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/harsh-quant.git
cd harsh-quant
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Local Development Server
```bash
npm run dev
```
Open [`http://localhost:5173`](http://localhost:5173) in your web browser.

### 4. Build for Production
```bash
npm run build
```

---

## 🐍 Python Model Training & Quantization

To retrain the lightweight time-series model and export an INT8 `.tflite` model file:
```bash
python ml_model/train_quantize.py
```

---

## 📄 License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.
