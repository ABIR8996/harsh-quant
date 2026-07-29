/**
 * HARSH QUANT - WEB DASHBOARD TRADING ENGINE SERVICE
 * Simulates TFLite neural model inferences, Level 2 orderbook depth & imbalance, active positions, 
 * account capital, system console logs, emergency kill-switch, and manual lot sizing.
 */

export class QuantTradingEngine {
  constructor() {
    this.currentSymbol = 'BTC/USDT';
    this.currentTimeframe = '5s';
    this.manualLotPercent = 100;
    this.consoleFilter = 'ALL';

    this.symbols = {
      'BTC/USDT': { basePrice: 68420.50, tickSize: 0.50 },
      'ETH/USDT': { basePrice: 3450.25, tickSize: 0.10 },
      'SOL/USDT': { basePrice: 185.40, tickSize: 0.05 },
      'AVAX/USDT': { basePrice: 28.60, tickSize: 0.01 }
    };

    this.price = this.symbols[this.currentSymbol].basePrice;
    this.history = [];
    this.isBotRunning = false;
    this.tradeLogs = [];
    this.tradeMarkers = [];
    this.consoleLogs = [];
    this.hasNewTrade = false;
    this.modelConfidence = 0.50;
    this.signal = 'HOLD';

    // Account Capital Summary
    this.capital = {
      totalEquity: 100000.00,
      availableMargin: 82500.00,
      marginLevel: 584.2,
      dailyDrawdown: -1.25
    };

    // Active Open Positions
    this.positions = [
      {
        symbol: 'BTC/USDT',
        side: 'LONG',
        size: '0.450 BTC',
        leverage: '10x',
        entryPrice: 68120.00,
        markPrice: 68420.50,
        unrealizedPnL: +135.22,
        pnlPercent: +4.41
      }
    ];

    // Level 2 Order Book
    this.orderBook = {
      bids: [],
      asks: [],
      spread: 0.50,
      bidVolume: 0,
      askVolume: 0,
      bidPercent: 50,
      askPercent: 50
    };

    // System Telemetry & Overview Stats
    this.stats = {
      winRate: 68.4,
      totalPnL: 18.45,
      executedTradesCount: 142,
      latencyMs: 1.42,
      networkPingMs: 14,
      cpuLoadPercent: 12.4,
      ramUsageMb: 14.2,
      delegateName: 'GPU Delegate (Vulkan INT8)',
      wsStatus: 'CONNECTED (14ms ping)'
    };

    this.resetHistory();

    this.logConsole('NETWORK', 'WebSocket streaming feed connected to Binance Orderbook wss://stream.binance.com:9443.', 'SUCCESS');
    this.logConsole('SYSTEM', 'TFLite INT8 Quantization Engine initialized with Vulkan GPU Delegate.', 'INFO');
    this.logConsole('MODEL', 'Loaded Antigravity INT8 v2.4 model weights (148 KB).', 'INFO');
  }

  setSymbol(newSymbol) {
    if (this.symbols[newSymbol]) {
      this.currentSymbol = newSymbol;
      this.price = this.symbols[newSymbol].basePrice;
      this.resetHistory();
      this.tradeMarkers = [];
      this.logConsole('MARKET', `Switched active trading pair to ${newSymbol}.`, 'INFO');
    }
  }

  setTimeframe(tf) {
    this.currentTimeframe = tf;
    this.resetHistory();
    this.logConsole('CHART', `Timeframe resolution set to ${tf}.`, 'INFO');
  }

  resetHistory() {
    this.history = [];
    let p = this.price;
    const now = Date.now();
    for (let i = 0; i < 60; i++) {
      p += (Math.random() - 0.49) * (p * 0.0008);
      this.history.push({
        time: now - (60 - i) * 2000,
        price: p,
        high: p + Math.random() * (p * 0.0003),
        low: p - Math.random() * (p * 0.0003),
        volume: Math.random() * 2.5 + 0.1
      });
    }
  }

  computeIndicators() {
    const closes = this.history.map(h => h.price);
    const n = closes.length;
    if (n < 15) return { emaRatio: 0, rsi: 50, price: closes[n - 1] };

    let ema = closes[0];
    const alphaEma = 2 / 15;
    for (let i = 1; i < n; i++) {
      ema = closes[i] * alphaEma + ema * (1 - alphaEma);
    }
    const emaRatio = (closes[n - 1] - ema) / (ema + 1e-8);

    let avgGain = 0;
    let avgLoss = 0;

    for (let i = 1; i <= 14; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff > 0) avgGain += diff;
      else avgLoss -= diff;
    }
    avgGain /= 14;
    avgLoss /= 14;

    for (let i = 15; i < n; i++) {
      const diff = closes[i] - closes[i - 1];
      const gain = diff > 0 ? diff : 0;
      const loss = diff < 0 ? -diff : 0;
      avgGain = (avgGain * 13 + gain) / 14;
      avgLoss = (avgLoss * 13 + loss) / 14;
    }

    const rs = avgGain / (avgLoss + 1e-8);
    const rsi = 100 - (100 / (1 + rs));

    return { emaRatio, rsi, price: closes[n - 1] };
  }

  updateOrderBook() {
    const p = this.price;
    const step = p * 0.0002;
    this.orderBook.asks = [];
    this.orderBook.bids = [];
    let totalAskVol = 0;
    let totalBidVol = 0;

    for (let i = 1; i <= 5; i++) {
      const askAmt = Math.random() * 1.5 + 0.1;
      const bidAmt = Math.random() * 1.5 + 0.1;
      totalAskVol += askAmt;
      totalBidVol += bidAmt;

      this.orderBook.asks.unshift({
        price: p + i * step,
        amount: askAmt
      });
      this.orderBook.bids.push({
        price: p - i * step,
        amount: bidAmt
      });
    }

    this.orderBook.spread = (this.orderBook.asks[4].price - this.orderBook.bids[0].price);
    this.orderBook.askVolume = totalAskVol;
    this.orderBook.bidVolume = totalBidVol;

    const totalVol = totalAskVol + totalBidVol || 1;
    this.orderBook.bidPercent = Math.round((totalBidVol / totalVol) * 100);
    this.orderBook.askPercent = 100 - this.orderBook.bidPercent;
  }

  stepInference() {
    this.hasNewTrade = false;

    const delta = (Math.random() - 0.485) * (this.price * 0.0005);
    this.price = Math.max(0.01, this.price + delta);
    const now = Date.now();

    this.history.push({
      time: now,
      price: this.price,
      high: this.price + Math.random() * 5,
      low: this.price - Math.random() * 5,
      volume: Math.random() * 3 + 0.2
    });

    if (this.history.length > 100) this.history.shift();

    const { emaRatio, rsi } = this.computeIndicators();

    this.modelConfidence = Math.min(0.99, Math.max(0.01, 0.5 + emaRatio * 15 + (rsi - 50) / 100));

    this.stats.latencyMs = Math.max(0.8, Math.min(3.5, 1.42 + (Math.random() - 0.5) * 0.4));
    this.stats.networkPingMs = Math.max(8, Math.min(35, 14 + Math.floor((Math.random() - 0.5) * 6)));
    this.stats.cpuLoadPercent = Math.max(5, Math.min(30, 12.4 + (Math.random() - 0.5) * 3));

    this.updateOrderBook();
    this.updatePositions();

    if (this.modelConfidence > 0.65) {
      this.signal = 'BUY';
      if (this.isBotRunning && Math.random() > 0.75) {
        this.executeAutoTrade('BUY', this.price, this.modelConfidence);
      }
    } else if (this.modelConfidence < 0.35) {
      this.signal = 'SELL';
      if (this.isBotRunning && Math.random() > 0.75) {
        this.executeAutoTrade('SELL', this.price, 1 - this.modelConfidence);
      }
    } else {
      this.signal = 'HOLD';
    }

    return {
      price: this.price,
      confidence: this.modelConfidence,
      signal: this.signal,
      rsi,
      emaRatio,
      stats: this.stats,
      capital: this.capital,
      orderBook: this.orderBook,
      positions: this.positions,
      tradeMarkers: this.tradeMarkers
    };
  }

  updatePositions() {
    let openUnrealized = 0;
    this.positions.forEach(pos => {
      if (pos.symbol === this.currentSymbol) {
        pos.markPrice = this.price;
        const diff = pos.side === 'LONG' ? (this.price - pos.entryPrice) : (pos.entryPrice - this.price);
        pos.pnlPercent = (diff / pos.entryPrice) * 100 * 10;
        pos.unrealizedPnL = (pos.pnlPercent / 100) * 3000;
      }
      openUnrealized += pos.unrealizedPnL;
    });

    this.capital.totalEquity = 100000.00 + openUnrealized;
    this.capital.availableMargin = this.capital.totalEquity - 14500.00;
  }

  executeAutoTrade(side, price, conf) {
    const now = Date.now();
    const isWin = Math.random() < 0.68;
    const pnlDelta = isWin ? (Math.random() * 0.4 + 0.1) : -(Math.random() * 0.25 + 0.05);
    this.stats.totalPnL += pnlDelta;
    this.stats.executedTradesCount++;

    const trade = {
      id: Math.floor(Math.random() * 900000 + 100000),
      time: new Date().toLocaleTimeString(),
      side,
      price: price.toFixed(2),
      size: (Math.random() * 0.25 + 0.05).toFixed(4),
      confidence: (conf * 100).toFixed(1) + '%',
      pnl: (pnlDelta >= 0 ? '+' : '') + pnlDelta.toFixed(2) + '%'
    };

    this.tradeLogs.unshift(trade);
    if (this.tradeLogs.length > 20) this.tradeLogs.pop();

    this.tradeMarkers.push({ timestamp: now, price, side });
    if (this.tradeMarkers.length > 30) this.tradeMarkers.shift();

    this.hasNewTrade = true;
    this.logConsole('EXECUTION', `Auto ${side} order executed for ${this.currentSymbol} @ $${price.toFixed(2)} [Conf: ${(conf*100).toFixed(1)}%]`, 'SUCCESS');
  }

  manualTrade(side) {
    const now = Date.now();
    const sizeVal = (0.25 * (this.manualLotPercent / 100)).toFixed(4);
    
    const trade = {
      id: Math.floor(Math.random() * 900000 + 100000),
      time: new Date().toLocaleTimeString(),
      side,
      price: this.price.toFixed(2),
      size: sizeVal,
      confidence: 'MANUAL',
      pnl: '+0.00%'
    };

    this.tradeLogs.unshift(trade);
    if (this.tradeLogs.length > 20) this.tradeLogs.pop();

    this.tradeMarkers.push({ timestamp: now, price: this.price, side });
    if (this.tradeMarkers.length > 30) this.tradeMarkers.shift();

    this.hasNewTrade = true;
    this.logConsole('MANUAL', `Manual ${side} order triggered for ${this.currentSymbol} @ $${this.price.toFixed(2)} [Size: ${sizeVal} (Lot: ${this.manualLotPercent}%)]`, 'WARN');
  }

  flattenAll() {
    this.isBotRunning = false;
    const count = this.positions.length;
    this.positions = [];
    this.logConsole('EMERGENCY', `EMERGENCY FLATTEN ACTIVATED! Closed all ${count} active positions and stopped bot execution.`, 'ERROR');
  }

  logConsole(category, message, type = 'INFO') {
    const log = {
      id: Date.now() + Math.random(),
      time: new Date().toLocaleTimeString(),
      category,
      message,
      type
    };
    this.consoleLogs.unshift(log);
    if (this.consoleLogs.length > 50) this.consoleLogs.pop();
  }

  getFilteredConsoleLogs() {
    if (this.consoleFilter === 'ALL') return this.consoleLogs;
    return this.consoleLogs.filter(l => l.type === this.consoleFilter || l.category === this.consoleFilter);
  }
}
