import './style.css';
import { QuantTradingEngine } from './services/tradingEngine.js';
import { ChartVisualizer } from './utils/chartVisualizer.js';
import { OverviewVisualizer } from './utils/overviewVisualizer.js';

/**
 * HARSH QUANT - MAIN APP APPLICATION ENTRY POINT
 */
class HarshQuantApp {
  constructor() {
    this.engine = new QuantTradingEngine();
    this.chartVisualizer = null;
    this.overviewVisualizer = null;
    this.intervalId = null;
    this.activeTab = 'trading'; // 'trading' or 'overview'
    this.isConsoleOpen = true;

    this.renderUI();
  }

  renderUI() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <!-- Top Studio Header -->
      <header class="studio-header">
        <div class="brand-section">
          <div class="brand-logo">HQ</div>
          <div class="brand-title">
            <h1>HARSH QUANT // TFLite Trading Hub</h1>
            <span>ULTRA-LOW LATENCY MOBILE ALGORITHMIC TRADING FRAMEWORK</span>
          </div>

          <!-- Symbol Selector -->
          <select id="symbolSelect" class="symbol-select">
            <option value="BTC/USDT" ${this.engine.currentSymbol === 'BTC/USDT' ? 'selected' : ''}>BTC / USDT</option>
            <option value="ETH/USDT" ${this.engine.currentSymbol === 'ETH/USDT' ? 'selected' : ''}>ETH / USDT</option>
            <option value="SOL/USDT" ${this.engine.currentSymbol === 'SOL/USDT' ? 'selected' : ''}>SOL / USDT</option>
            <option value="AVAX/USDT" ${this.engine.currentSymbol === 'AVAX/USDT' ? 'selected' : ''}>AVAX / USDT</option>
          </select>
        </div>

        <!-- Navigation Tabs -->
        <div class="nav-tabs">
          <button class="tab-btn ${this.activeTab === 'trading' ? 'active' : ''}" data-tab="trading">📈 LIVE TRADING FEED</button>
          <button class="tab-btn ${this.activeTab === 'overview' ? 'active' : ''}" data-tab="overview">📊 OVERVIEW INSTANCE</button>
        </div>

        <!-- Controls -->
        <div class="header-controls">
          <button id="toggleBotBtn" class="btn ${this.engine.isBotRunning ? 'btn-danger' : 'btn-primary'}">
            ${this.engine.isBotRunning ? '⏹ STOP BOT' : '▶ START BOT'}
          </button>
          
          <button id="emergencyBtn" class="btn btn-flatten">🚨 EMERGENCY FLATTEN</button>

          <div class="status-badge">
            <span class="status-dot"></span>
            GPU INT8 READY
          </div>
          <button id="themeToggleBtn" class="btn">🌙 DARK MODE</button>
        </div>
      </header>

      <!-- Main Tab Content Area -->
      <div id="tabContent">
        ${this.renderTabContent()}
      </div>

      <!-- Bottom Real-time System Console Log Drawer -->
      <div class="console-panel">
        <div id="consoleHeader" class="console-header">
          <div class="console-title">
            <span>💻 REAL-TIME SYSTEM CONSOLE</span>
            <span style="font-size: 0.72rem; color: var(--accent-cyan); font-family: var(--font-mono);">[ WSS Stream &amp; TFLite Log ]</span>
          </div>

          <!-- Console Filters -->
          <div class="console-filters">
            ${['ALL', 'INFO', 'SUCCESS', 'WARN', 'ERROR', 'EXECUTION'].map(f => `
              <button class="console-filter-btn ${this.engine.consoleFilter === f ? 'active' : ''}" data-filter="${f}">${f}</button>
            `).join('')}
          </div>

          <span id="consoleToggleArrow" style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">${this.isConsoleOpen ? '▲ COLLAPSE' : '▼ EXPAND'}</span>
        </div>

        <div id="consoleBody" class="console-body" style="display: ${this.isConsoleOpen ? 'flex' : 'none'};">
          ${this.renderConsoleLogs()}
        </div>
      </div>

      <footer class="studio-footer">
        HARSH QUANT // HIGH-FREQUENCY TFLite INT8 HARDWARE ACCELERATED FRAMEWORK
      </footer>
    `;

    this.initVisualizers();
    this.bindEvents();
    this.startLoop();
  }

  renderTabContent() {
    if (this.activeTab === 'trading') {
      return `
        <main class="trading-grid">
          <section class="panel">
            <h2 class="panel-title">⚡ TFLite Feed &amp; Execution Controls</h2>

            <div class="metric-card">
              <span class="metric-label">CURRENT PRICE</span>
              <span id="priceDisplay" class="metric-value">$${this.engine.price.toFixed(2)}</span>
            </div>

            <div class="metric-card">
              <span class="metric-label">MODEL SIGNAL DIRECTION</span>
              <span id="signalDisplay" class="metric-value hold">HOLD</span>
            </div>

            <div class="metric-card">
              <span class="metric-label">INT8 PROBABILITY CONFIDENCE</span>
              <span id="confDisplay" class="metric-value">50.0%</span>
            </div>

            <!-- Order Sizing Controls -->
            <div class="lot-sizing-container">
              <div class="metric-label">ORDER LOT SIZING</div>
              <div class="lot-btn-row">
                <button class="lot-btn ${this.engine.manualLotPercent === 25 ? 'active' : ''}" data-lot="25">25%</button>
                <button class="lot-btn ${this.engine.manualLotPercent === 50 ? 'active' : ''}" data-lot="50">50%</button>
                <button class="lot-btn ${this.engine.manualLotPercent === 75 ? 'active' : ''}" data-lot="75">75%</button>
                <button class="lot-btn ${this.engine.manualLotPercent === 100 ? 'active' : ''}" data-lot="100">100%</button>
              </div>
              <div class="lot-input-wrapper">
                <span>Custom Lot Size:</span>
                <input type="number" id="lotInput" class="lot-input" min="1" max="100" value="${this.engine.manualLotPercent}">
                <span>%</span>
              </div>
            </div>

            <!-- Manual Override Controls -->
            <div class="manual-trade-group">
              <button id="manualBuyBtn" class="btn btn-buy-manual">▲ MANUAL BUY</button>
              <button id="manualSellBtn" class="btn btn-sell-manual">▼ MANUAL SELL</button>
            </div>

            <!-- Telemetry Metrics -->
            <div class="metric-card">
              <span class="metric-label">TELEMETRY &amp; LATENCY</span>
              <div style="font-family: var(--font-mono); font-size: 0.78rem; display: flex; flex-direction: column; gap: 0.3rem; color: var(--text-muted); margin-top: 0.3rem;">
                <div style="display: flex; justify-content: space-between;">
                  <span>NPU Inference:</span>
                  <span id="latencyValue" style="color: var(--accent-green); text-align: right;">1.42 ms</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Exchange WebSocket:</span>
                  <span id="pingValue" style="color: var(--accent-cyan); text-align: right;">14 ms ping</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Wilder RSI (14):</span>
                  <span id="rsiValue" style="color: var(--accent-cyan); text-align: right;">50.0</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>EMA Ratio (14):</span>
                  <span id="emaValue" style="color: var(--accent-cyan); text-align: right;">+0.00%</span>
                </div>
              </div>
            </div>

            <!-- Level 2 Order Book Depth & Imbalance View -->
            <div style="border-top: 1px solid var(--border-glass); padding-top: 0.75rem;">
              <div style="font-family: var(--font-display); font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.4rem;">
                📖 Level 2 Order Book &amp; Depth Ratio
              </div>
              <table class="orderbook-table">
                <tbody id="orderBookAsks"></tbody>
              </table>

              <div id="orderBookSpread" class="spread-row">SPREAD: $0.50</div>

              <div class="ob-imbalance-container">
                <div class="ob-imbalance-bar">
                  <div id="obBidBar" class="ob-imbalance-bid" style="width: 50%;"></div>
                  <div id="obAskBar" class="ob-imbalance-ask" style="width: 50%;"></div>
                </div>
                <div class="ob-imbalance-labels">
                  <span id="obBidPercentLabel" style="color: var(--accent-green);">Bids: 50%</span>
                  <span id="obAskPercentLabel" style="color: var(--accent-red);">Asks: 50%</span>
                </div>
              </div>

              <table class="orderbook-table">
                <tbody id="orderBookBids"></tbody>
              </table>
            </div>
          </section>

          <!-- Center Column: Chart Header with Timeframe Buttons, Canvas with Markers, Active Open Positions -->
          <section class="chart-container-col" style="display: flex; flex-direction: column;">
            <div class="chart-header-bar">
              <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-cyan); font-weight: 700;">
                ${this.engine.currentSymbol} // LIVE STREAM [ON-CHART MARKERS ACTIVE]
              </span>

              <!-- Timeframe Selector -->
              <div class="tf-group">
                ${['1s', '5s', '1m', '5m', '15m', '1h'].map(tf => `
                  <button class="tf-btn ${this.engine.currentTimeframe === tf ? 'active' : ''}" data-tf="${tf}">${tf}</button>
                `).join('')}
              </div>
            </div>

            <div class="canvas-wrapper">
              <canvas id="chartCanvas"></canvas>
            </div>

            <!-- Active Open Positions Panel -->
            <div class="panel" style="margin-top: 1.25rem;">
              <h2 class="panel-title">
                <span>🎯 Active Open Positions</span>
                <span style="font-size: 0.75rem; font-family: var(--font-mono); color: var(--accent-cyan);">[ Live PnL Tracking ]</span>
              </h2>

              <div style="overflow-x: auto;">
                <table class="log-table">
                  <thead>
                    <tr>
                      <th>SYMBOL</th>
                      <th>SIDE</th>
                      <th>SIZE</th>
                      <th>LEVERAGE</th>
                      <th>ENTRY</th>
                      <th>MARK</th>
                      <th>UNREALIZED PnL</th>
                    </tr>
                  </thead>
                  <tbody id="positionsBody">
                    ${this.renderPositionsTable()}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <!-- Right Column: Account Capital Summary & Executed Trade Log -->
          <section class="panel">
            <h2 class="panel-title">💼 Account Capital Summary</h2>

            <div class="instance-card">
              <div class="instance-row">
                <span class="instance-label">Total Equity</span>
                <span id="capitalEquity" class="instance-val" style="color: var(--accent-green);">$100,000.00</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Available Margin</span>
                <span id="capitalMargin" class="instance-val" style="color: var(--accent-cyan);">$85,500.00</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Margin Level</span>
                <span class="instance-val" style="color: var(--accent-green);">584.2%</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Daily Drawdown</span>
                <span class="instance-val" style="color: var(--accent-amber);">-1.25% (Limit: -5.0%)</span>
              </div>
            </div>

            <h2 class="panel-title" style="margin-top: 0.5rem;">📋 Executed Trades (Room DB)</h2>
            <div style="overflow-y: auto; max-height: 380px;">
              <table class="log-table">
                <thead>
                  <tr>
                    <th>TIME</th>
                    <th>SIDE</th>
                    <th>PRICE</th>
                    <th>CONF</th>
                    <th>PNL</th>
                  </tr>
                </thead>
                <tbody id="tradeLogBody">
                  ${this.renderTradeLogsTable()}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      `;
    } else {
      return `
        <main class="overview-grid">
          <!-- Card 1: System & NPU Instance -->
          <section class="panel">
            <h2 class="panel-title">🖥️ Hardware &amp; NPU Instance</h2>
            <div class="instance-card">
              <div class="instance-row">
                <span class="instance-label">Status</span>
                <span class="instance-val" style="color: var(--accent-green);">● ONLINE (ACCELERATED)</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Hardware Delegate</span>
                <span class="instance-val" style="color: var(--accent-cyan);">GPU Delegate (Vulkan INT8)</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Inference Latency</span>
                <span id="overviewLatency" class="instance-val" style="color: var(--accent-green);">1.42 ms</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Network RTT Ping</span>
                <span id="overviewPing" class="instance-val" style="color: var(--accent-cyan);">14 ms</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">NPU / CPU Load</span>
                <span id="overviewCpu" class="instance-val">12.4%</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">RAM Footprint</span>
                <span class="instance-val">14.2 MB</span>
              </div>
            </div>
          </section>

          <!-- Card 2: Neural Model Metrics -->
          <section class="panel">
            <h2 class="panel-title">🧠 TFLite Neural Model</h2>
            <div class="instance-card">
              <div class="instance-row">
                <span class="instance-label">Model Name</span>
                <span class="instance-val">Antigravity INT8 v2.4</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Architecture</span>
                <span class="instance-val">Hybrid 1D-CNN + GRU</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Quantization</span>
                <span class="instance-val" style="color: var(--accent-purple);">Full Integer (INT8)</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Input Window</span>
                <span class="instance-val">[1, 30, 8] Float32 Buffer</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Model Size</span>
                <span class="instance-val">148 KB</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Feature Alignment</span>
                <span class="instance-val" style="color: var(--accent-green);">Strict Kotlin ⇔ Python</span>
              </div>
            </div>
          </section>

          <!-- Card 3: Trading Performance Summary -->
          <section class="panel">
            <h2 class="panel-title">📈 Strategy Performance</h2>
            <div class="instance-card">
              <div class="instance-row">
                <span class="instance-label">Total Strategy PnL</span>
                <span id="overviewPnL" class="instance-val" style="color: var(--accent-green);">+18.45%</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Win Rate</span>
                <span id="overviewWinRate" class="instance-val" style="color: var(--accent-green);">68.4%</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Trades Executed</span>
                <span id="overviewTradesCount" class="instance-val">142</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Profit Factor</span>
                <span class="instance-val">2.14</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Max Drawdown</span>
                <span class="instance-val" style="color: var(--accent-amber);">-3.2%</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Security KeyStore</span>
                <span class="instance-val" style="color: var(--accent-green);">AES-256 GCM TEE</span>
              </div>
            </div>
          </section>

          <!-- Card 4: Network & Persistence -->
          <section class="panel">
            <h2 class="panel-title">🌐 Stream &amp; Room DB</h2>
            <div class="instance-card">
              <div class="instance-row">
                <span class="instance-label">Ticker Stream</span>
                <span class="instance-val" style="color: var(--accent-green);">wss://.../btcusdt</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Reactivity Pipeline</span>
                <span class="instance-val">OkHttp + Kotlin StateFlow</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Room DB Cache</span>
                <span class="instance-val">1,420 Bars Cached</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Network Drops Saved</span>
                <span class="instance-val">Auto-Reconnect Active</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Foreground Service</span>
                <span class="instance-val" style="color: var(--accent-green);">WakeLock Active</span>
              </div>
              <div class="instance-row">
                <span class="instance-label">Process Protection</span>
                <span class="instance-val">Doze Mode Immune</span>
              </div>
            </div>
          </section>

          <!-- Telemetry Graph Panel -->
          <section class="panel" style="grid-column: 1 / -1;">
            <h2 class="panel-title">⚡ Real-time NPU Latency Telemetry (0ms - 5ms Scale)</h2>
            <div class="canvas-wrapper" style="height: 240px; border-radius: var(--radius-md);">
              <canvas id="overviewCanvas"></canvas>
            </div>
          </section>
        </main>
      `;
    }
  }

  renderPositionsTable() {
    if (this.engine.positions.length === 0) {
      return `<tr><td colspan="7" style="color: var(--text-dim); text-align: center;">No active open positions.</td></tr>`;
    }

    return this.engine.positions.map(p => `
      <tr>
        <td style="font-weight: 700; color: var(--accent-cyan);">${p.symbol}</td>
        <td class="badge-${p.side.toLowerCase()}">${p.side}</td>
        <td>${p.size}</td>
        <td>${p.leverage}</td>
        <td>$${p.entryPrice.toFixed(2)}</td>
        <td>$${p.markPrice.toFixed(2)}</td>
        <td style="color: ${p.unrealizedPnL >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'}; font-weight: 700;">
          ${p.unrealizedPnL >= 0 ? '+' : ''}$${p.unrealizedPnL.toFixed(2)} (${p.pnlPercent >= 0 ? '+' : ''}${p.pnlPercent.toFixed(2)}%)
        </td>
      </tr>
    `).join('');
  }

  renderTradeLogsTable() {
    if (this.engine.tradeLogs.length === 0) {
      return `<tr><td colspan="5" style="color: var(--text-dim); text-align: center;">Bot stopped. Click START BOT to execute.</td></tr>`;
    }

    return this.engine.tradeLogs.map(t => `
      <tr>
        <td>${t.time}</td>
        <td class="badge-${t.side.toLowerCase()}">${t.side}</td>
        <td>$${t.price}</td>
        <td>${t.confidence}</td>
        <td style="color: ${t.pnl.startsWith('+') ? 'var(--accent-green)' : 'var(--accent-red)'}">${t.pnl}</td>
      </tr>
    `).join('');
  }

  renderConsoleLogs() {
    const filtered = this.engine.getFilteredConsoleLogs();
    if (filtered.length === 0) return '<div style="color: var(--text-dim);">No console logs matching filter.</div>';

    return filtered.map(l => `
      <div class="console-line">
        <span class="console-time">[${l.time}]</span>
        <span class="console-cat">[${l.category}]</span>
        <span class="log-type-${l.type}">${l.message}</span>
      </div>
    `).join('');
  }

  initVisualizers() {
    if (this.activeTab === 'trading') {
      this.chartVisualizer = new ChartVisualizer('chartCanvas');
    } else if (this.activeTab === 'overview') {
      this.overviewVisualizer = new OverviewVisualizer('overviewCanvas');
    }
  }

  bindEvents() {
    const symbolSelect = document.getElementById('symbolSelect');
    if (symbolSelect) {
      symbolSelect.addEventListener('change', (e) => {
        this.engine.setSymbol(e.target.value);
        if (this.activeTab === 'trading') {
          document.getElementById('tabContent').innerHTML = this.renderTabContent();
          this.initVisualizers();
          this.bindEvents();
        }
      });
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.target.dataset.tab;
        if (tab && tab !== this.activeTab) {
          this.activeTab = tab;
          document.getElementById('tabContent').innerHTML = this.renderTabContent();
          document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          this.initVisualizers();
          this.bindEvents();
        }
      });
    });

    document.querySelectorAll('.tf-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tf = e.target.dataset.tf;
        if (tf) {
          this.engine.setTimeframe(tf);
          document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
        }
      });
    });

    document.querySelectorAll('.console-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const filter = e.target.dataset.filter;
        if (filter) {
          this.engine.consoleFilter = filter;
          document.querySelectorAll('.console-filter-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          const consoleBody = document.getElementById('consoleBody');
          if (consoleBody) consoleBody.innerHTML = this.renderConsoleLogs();
        }
      });
    });

    document.querySelectorAll('.lot-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const lot = parseInt(e.target.dataset.lot);
        if (lot) {
          this.engine.manualLotPercent = lot;
          document.querySelectorAll('.lot-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          const lotInput = document.getElementById('lotInput');
          if (lotInput) lotInput.value = lot;
        }
      });
    });

    const lotInput = document.getElementById('lotInput');
    if (lotInput) {
      lotInput.addEventListener('input', (e) => {
        const val = Math.min(100, Math.max(1, parseInt(e.target.value) || 1));
        this.engine.manualLotPercent = val;
      });
    }

    const botBtn = document.getElementById('toggleBotBtn');
    if (botBtn) {
      botBtn.addEventListener('click', () => {
        this.engine.isBotRunning = !this.engine.isBotRunning;
        if (this.engine.isBotRunning) {
          botBtn.textContent = '⏹ STOP BOT';
          botBtn.classList.add('btn-danger');
          this.engine.logConsole('BOT', 'Automated algorithmic trading bot started.', 'SUCCESS');
        } else {
          botBtn.textContent = '▶ START BOT';
          botBtn.classList.remove('btn-danger');
          this.engine.logConsole('BOT', 'Automated trading bot stopped.', 'WARN');
        }
      });
    }

    const emergencyBtn = document.getElementById('emergencyBtn');
    if (emergencyBtn) {
      emergencyBtn.addEventListener('click', () => {
        this.engine.flattenAll();
        const botBtnRef = document.getElementById('toggleBotBtn');
        if (botBtnRef) {
          botBtnRef.textContent = '▶ START BOT';
          botBtnRef.classList.remove('btn-danger');
        }
        if (this.activeTab === 'trading') {
          const posBody = document.getElementById('positionsBody');
          if (posBody) posBody.innerHTML = this.renderPositionsTable();
        }
        const consoleBody = document.getElementById('consoleBody');
        if (consoleBody) consoleBody.innerHTML = this.renderConsoleLogs();
      });
    }

    const manualBuyBtn = document.getElementById('manualBuyBtn');
    if (manualBuyBtn) {
      manualBuyBtn.addEventListener('click', () => {
        this.engine.manualTrade('BUY');
      });
    }

    const manualSellBtn = document.getElementById('manualSellBtn');
    if (manualSellBtn) {
      manualSellBtn.addEventListener('click', () => {
        this.engine.manualTrade('SELL');
      });
    }

    const consoleHeader = document.getElementById('consoleHeader');
    if (consoleHeader) {
      consoleHeader.addEventListener('click', () => {
        this.isConsoleOpen = !this.isConsoleOpen;
        const consoleBody = document.getElementById('consoleBody');
        const arrow = document.getElementById('consoleToggleArrow');
        if (consoleBody && arrow) {
          consoleBody.style.display = this.isConsoleOpen ? 'flex' : 'none';
          arrow.textContent = this.isConsoleOpen ? '▲ COLLAPSE' : '▼ EXPAND';
        }
      });
    }

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        const isLight = document.body.classList.contains('light-mode');
        themeBtn.textContent = isLight ? '☀️ LIGHT MODE' : '🌙 DARK MODE';
      });
    }

    window.addEventListener('resize', () => {
      if (this.activeTab === 'trading' && this.chartVisualizer) {
        this.chartVisualizer.render(this.engine.history, this.engine.modelConfidence, this.engine.tradeMarkers);
      } else if (this.activeTab === 'overview' && this.overviewVisualizer) {
        this.overviewVisualizer.render();
      }
    });
  }

  startLoop() {
    if (this.intervalId) clearInterval(this.intervalId);

    this.intervalId = setInterval(() => {
      const data = this.engine.stepInference();

      if (this.activeTab === 'trading') {
        const priceEl = document.getElementById('priceDisplay');
        if (priceEl) {
          priceEl.textContent = `$${data.price.toFixed(2)}`;
        }

        const sigEl = document.getElementById('signalDisplay');
        if (sigEl) {
          sigEl.textContent = data.signal;
          sigEl.className = `metric-value ${data.signal.toLowerCase()}`;
        }

        const confEl = document.getElementById('confDisplay');
        if (confEl) confEl.textContent = `${(data.confidence * 100).toFixed(1)}%`;

        const rsiEl = document.getElementById('rsiValue');
        if (rsiEl) rsiEl.textContent = data.rsi.toFixed(1);

        const emaEl = document.getElementById('emaValue');
        if (emaEl) emaEl.textContent = `${(data.emaRatio * 100).toFixed(2)}%`;

        const latEl = document.getElementById('latencyValue');
        if (latEl) latEl.textContent = `${data.stats.latencyMs.toFixed(2)} ms`;

        const pingEl = document.getElementById('pingValue');
        if (pingEl) pingEl.textContent = `${data.stats.networkPingMs} ms ping`;

        const asksTbody = document.getElementById('orderBookAsks');
        const bidsTbody = document.getElementById('orderBookBids');
        const spreadEl = document.getElementById('orderBookSpread');
        const bidBar = document.getElementById('obBidBar');
        const askBar = document.getElementById('obAskBar');
        const bidLabel = document.getElementById('obBidPercentLabel');
        const askLabel = document.getElementById('obAskPercentLabel');

        if (asksTbody && bidsTbody && spreadEl) {
          asksTbody.innerHTML = data.orderBook.asks.map(a => `
            <tr class="ob-ask-row">
              <td>$${a.price.toFixed(2)}</td>
              <td style="text-align: right;">${a.amount.toFixed(3)}</td>
            </tr>
          `).join('');

          bidsTbody.innerHTML = data.orderBook.bids.map(b => `
            <tr class="ob-bid-row">
              <td>$${b.price.toFixed(2)}</td>
              <td style="text-align: right;">${b.amount.toFixed(3)}</td>
            </tr>
          `).join('');

          spreadEl.textContent = `SPREAD: $${data.orderBook.spread.toFixed(2)}`;

          if (bidBar && askBar && bidLabel && askLabel) {
            bidBar.style.width = `${data.orderBook.bidPercent}%`;
            askBar.style.width = `${data.orderBook.askPercent}%`;
            bidLabel.textContent = `Bids: ${data.orderBook.bidPercent}%`;
            askLabel.textContent = `Asks: ${data.orderBook.askPercent}%`;
          }
        }

        const equityEl = document.getElementById('capitalEquity');
        if (equityEl) equityEl.textContent = `$${data.capital.totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        const marginEl = document.getElementById('capitalMargin');
        if (marginEl) marginEl.textContent = `$${data.capital.availableMargin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        const posBody = document.getElementById('positionsBody');
        if (posBody) posBody.innerHTML = this.renderPositionsTable();

        if (this.chartVisualizer) {
          this.chartVisualizer.render(this.engine.history, data.confidence, data.tradeMarkers);
        }

        if (this.engine.hasNewTrade && this.engine.tradeLogs.length > 0) {
          const tbody = document.getElementById('tradeLogBody');
          if (tbody) tbody.innerHTML = this.renderTradeLogsTable();
        }
      } 
      else if (this.activeTab === 'overview') {
        const latEl = document.getElementById('overviewLatency');
        if (latEl) latEl.textContent = `${data.stats.latencyMs.toFixed(2)} ms`;

        const pingEl = document.getElementById('overviewPing');
        if (pingEl) pingEl.textContent = `${data.stats.networkPingMs} ms`;

        const cpuEl = document.getElementById('overviewCpu');
        if (cpuEl) cpuEl.textContent = `${data.stats.cpuLoadPercent.toFixed(1)}%`;

        const pnlEl = document.getElementById('overviewPnL');
        if (pnlEl) {
          pnlEl.textContent = `${data.stats.totalPnL >= 0 ? '+' : ''}${data.stats.totalPnL.toFixed(2)}%`;
        }

        const tradesEl = document.getElementById('overviewTradesCount');
        if (tradesEl) tradesEl.textContent = data.stats.executedTradesCount;

        if (this.overviewVisualizer) {
          this.overviewVisualizer.update(data.stats.latencyMs);
          this.overviewVisualizer.render();
        }
      }

      const consoleBody = document.getElementById('consoleBody');
      if (consoleBody && this.isConsoleOpen) {
        consoleBody.innerHTML = this.renderConsoleLogs();
      }
    }, 400);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new HarshQuantApp();
});
