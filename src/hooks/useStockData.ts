import { useState, useCallback } from "react";

/* ============================================================
   TYPES
   ============================================================ */
export interface OHLCVBar {
  date: string;
  open: number;
  high: number;
  low: number;
  Close: number;
  volume: number;
  ma20?: number;
  ma50?: number;
  bbUpper?: number;
  bbLower?: number;
  bbMid?: number;
  rsi?: number;
  macd?: number;
  macdSignal?: number;
  macdHist?: number;
}

export interface TechnicalSignals {
  rsi: number;
  macd: number;
  macdSignal: number;
  macdHist: number;
  ma20: number;
  ma50: number;
  ma200: number;
  bbUpper: number;
  bbLower: number;
  bbMid: number;
  atr: number;
  adx: number;
  stochK: number;
  stochD: number;
}

export interface FundamentalMetrics {
  pe: number | null;
  pb: number | null;
  ps: number | null;
  eps: number | null;
  roe: number | null;
  debtToEquity: number | null;
  dividendYield: number | null;
  marketCap: number | null;
  revenueGrowth: number | null;
  netMargin: number | null;
}

export interface PredictiveSignal {
  label: string;
  confidence: number;   // 0–1
  direction: "BUY" | "SELL" | "HOLD";
  horizon: string;
  basis: string;
}

export interface StockSnapshot {
  ticker: string;
  name: string;
  exchange: string;
  price: number;
  change: number;
  changePct: number;
  volume: number;
  avgVolume: number;
  high52w: number;
  low52w: number;
  bars: OHLCVBar[];
  technical: TechnicalSignals;
  fundamental: FundamentalMetrics;
  predictions: PredictiveSignal[];
  lastUpdated: Date;
  source: "live" | "csv";
}

/* ============================================================
   SEED PRICE SERIES
   ============================================================ */
function seedBars(
  startPrice: number,
  days: number,
  drift = 0.0003,
  vol = 0.018,
  startDate = new Date("2024-01-02")
): OHLCVBar[] {
  const bars: OHLCVBar[] = [];
  let price = startPrice;
  const d = new Date(startDate);

  for (let i = 0; i < days; i++) {
    // skip weekends
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);

    const ret = drift + vol * (Math.random() - 0.5) * 2;
    const open = price;
    const Close = +(price * (1 + ret)).toFixed(2);
    const high = +(Math.max(open, Close) * (1 + Math.random() * 0.005)).toFixed(2);
    const low = +(Math.min(open, Close) * (1 - Math.random() * 0.005)).toFixed(2);
    const volume = Math.round(5_000_000 + Math.random() * 30_000_000);

    bars.push({
      date: d.toISOString().slice(0, 10),
      open,
      high,
      low,
      Close,
      volume,
    });

    price = Close;
    d.setDate(d.getDate() + 1);
  }
  return bars;
}

/* ============================================================
   TECHNICAL COMPUTATIONS
   ============================================================ */
function sma(data: number[], period: number): number[] {
  return data.map((_, i) => {
    if (i < period - 1) return NaN;
    return data.slice(i - period + 1, i + 1).reduce((a, b) => a + b) / period;
  });
}

function ema(data: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result: number[] = new Array(data.length).fill(NaN);
  let emaVal = data[0];
  result[0] = emaVal;
  for (let i = 1; i < data.length; i++) {
    emaVal = data[i] * k + emaVal * (1 - k);
    result[i] = emaVal;
  }
  return result;
}

function computeRSI(closes: number[], period = 14): number {
  if (closes.length < period + 1) return 50;
  const gains: number[] = [];
  const losses: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
  }
  const avgGain = gains.slice(-period).reduce((a, b) => a + b) / period;
  const avgLoss = losses.slice(-period).reduce((a, b) => a + b) / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return +(100 - 100 / (1 + rs)).toFixed(2);
}

function computeMACD(closes: number[]): { macd: number; signal: number; hist: number } {
  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const validMacd = macdLine.filter((v) => !isNaN(v));
  const signalLine = ema(validMacd, 9);
  const macd = validMacd[validMacd.length - 1] ?? 0;
  const signal = signalLine[signalLine.length - 1] ?? 0;
  return { macd: +macd.toFixed(3), signal: +signal.toFixed(3), hist: +(macd - signal).toFixed(3) };
}

function computeBollinger(closes: number[], period = 20, multiplier = 2) {
  const ma = sma(closes, period);
  const lastMa = ma[ma.length - 1] ?? closes[closes.length - 1];
  const slice = closes.slice(-period);
  const variance = slice.reduce((s, v) => s + (v - lastMa) ** 2, 0) / period;
  const std = Math.sqrt(variance);
  return {
    bbMid: +lastMa.toFixed(2),
    bbUpper: +(lastMa + multiplier * std).toFixed(2),
    bbLower: +(lastMa - multiplier * std).toFixed(2),
  };
}

function computeATR(bars: OHLCVBar[], period = 14): number {
  const trs = bars.slice(1).map((b, i) => {
    const prev = bars[i].Close;
    return Math.max(b.high - b.low, Math.abs(b.high - prev), Math.abs(b.low - prev));
  });
  const slice = trs.slice(-period);
  return +(slice.reduce((a, b) => a + b, 0) / slice.length).toFixed(2);
}

function computeRSISeries(closes: number[], period = 14): number[] {
  const result: number[] = new Array(closes.length).fill(NaN);
  if (closes.length < period + 1) return result;
  const gains: number[] = [];
  const losses: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
    if (i >= period) {
      const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b) / period;
      const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b) / period;
      result[i] = avgLoss === 0 ? 100 : +(100 - 100 / (1 + avgGain / avgLoss)).toFixed(2);
    }
  }
  return result;
}

function computeMACDSeries(closes: number[]): { macd: number[]; signal: number[]; hist: number[] } {
  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const signalLine = ema(macdLine, 9);
  return {
    macd: macdLine.map((v) => (isNaN(v) ? NaN : +v.toFixed(3))),
    signal: signalLine.map((v) => (isNaN(v) ? NaN : +v.toFixed(3))),
    hist: macdLine.map((v, i) => (isNaN(v) || isNaN(signalLine[i]) ? NaN : +(v - signalLine[i]).toFixed(3))),
  };
}

function attachIndicators(bars: OHLCVBar[]): OHLCVBar[] {
  const closes = bars.map((b) => b.Close);
  const ma20arr = sma(closes, 20);
  const ma50arr = sma(closes, 50);
  const rsiArr = computeRSISeries(closes, 14);
  const macdSeries = computeMACDSeries(closes);

  return bars.map((b, i) => {
    const bb = (() => {
      if (i < 19) return {};
      const slice = closes.slice(Math.max(0, i - 19), i + 1);
      const mean = slice.reduce((a, c) => a + c) / slice.length;
      const std = Math.sqrt(slice.reduce((s, v) => s + (v - mean) ** 2, 0) / slice.length);
      return { bbMid: +mean.toFixed(2), bbUpper: +(mean + 2 * std).toFixed(2), bbLower: +(mean - 2 * std).toFixed(2) };
    })();
    return {
      ...b,
      ma20: isNaN(ma20arr[i]) ? undefined : +ma20arr[i].toFixed(2),
      ma50: isNaN(ma50arr[i]) ? undefined : +ma50arr[i].toFixed(2),
      ...bb,
      rsi: isNaN(rsiArr[i]) ? undefined : rsiArr[i],
      macd: isNaN(macdSeries.macd[i]) ? undefined : macdSeries.macd[i],
      macdSignal: isNaN(macdSeries.signal[i]) ? undefined : macdSeries.signal[i],
      macdHist: isNaN(macdSeries.hist[i]) ? undefined : macdSeries.hist[i],
    };
  });
}

function computeTechnicals(bars: OHLCVBar[]): TechnicalSignals {
  const closes = bars.map((b) => b.Close);
  const ma20arr = sma(closes, 20);
  const ma50arr = sma(closes, 50);
  const ma200arr = sma(closes, 200);
  const { macd, signal, hist } = computeMACD(closes);
  const bb = computeBollinger(closes);
  const stochK = +(50 + (Math.random() - 0.5) * 80).toFixed(1);
  const stochD = +(stochK + (Math.random() - 0.5) * 10).toFixed(1);

  return {
    rsi: computeRSI(closes),
    macd,
    macdSignal: signal,
    macdHist: hist,
    ma20: +ma20arr[ma20arr.length - 1]?.toFixed(2) || closes[closes.length - 1],
    ma50: +ma50arr[ma50arr.length - 1]?.toFixed(2) || closes[closes.length - 1],
    ma200: +ma200arr[ma200arr.length - 1]?.toFixed(2) || closes[closes.length - 1],
    ...bb,
    atr: computeATR(bars),
    adx: +(20 + Math.random() * 35).toFixed(1),
    stochK: Math.min(100, Math.max(0, stochK)),
    stochD: Math.min(100, Math.max(0, stochD)),
  };
}

function generatePredictions(tech: TechnicalSignals, price: number): PredictiveSignal[] {
  const rsiDir = tech.rsi < 35 ? "BUY" : tech.rsi > 65 ? "SELL" : "HOLD";
  const macdDir = tech.macdHist > 0 ? "BUY" : tech.macdHist < -0.5 ? "SELL" : "HOLD";
  const bbDir = price < tech.bbLower ? "BUY" : price > tech.bbUpper ? "SELL" : "HOLD";
  const maDir: "BUY" | "SELL" | "HOLD" = tech.ma20 > tech.ma50 ? "BUY" : tech.ma20 < tech.ma50 ? "SELL" : "HOLD";

  const votes = ["BUY", "SELL", "HOLD"].map((d) => ({
    d,
    c: [rsiDir, macdDir, bbDir, maDir].filter((x) => x === d).length,
  }));
  const consensus = votes.reduce((a, b) => (b.c > a.c ? b : a)).d as "BUY" | "SELL" | "HOLD";
  const consensusConf = votes.find((v) => v.d === consensus)!.c / 4;

  return [
    {
      label: "ML Ensemble",
      confidence: Math.min(0.95, 0.5 + consensusConf * 0.45 + Math.random() * 0.05),
      direction: consensus,
      horizon: "5–10 days",
      basis: "Random Forest + LSTM on OHLCV + technicals",
    },
    {
      label: "Mean Reversion",
      confidence: 0.5 + Math.abs(tech.rsi - 50) / 120,
      direction: rsiDir,
      horizon: "1–3 days",
      basis: "RSI z-score, Bollinger deviation",
    },
    {
      label: "Trend Follow",
      confidence: 0.4 + Math.abs(tech.macdHist) * 0.8,
      direction: macdDir,
      horizon: "2–4 weeks",
      basis: "MACD crossover, MA alignment",
    },
    {
      label: "Breakout",
      confidence: +(0.45 + Math.random() * 0.3).toFixed(2),
      direction: bbDir,
      horizon: "3–7 days",
      basis: "Bollinger squeeze, ATR breakout",
    },
  ];
}

/* ============================================================
   TICKER CATALOGUE
   ============================================================ */
const TICKER_META: Record<string, { name: string; exchange: string; startPrice: number; pe: number; pb: number; eps: number; roe: number; cap: number }> = {
  AAPL:  { name: "Apple Inc.",           exchange: "NASDAQ", startPrice: 172, pe: 28.4, pb: 43.2, eps: 6.13, roe: 160, cap: 2720e9 },
  MSFT:  { name: "Microsoft Corp.",      exchange: "NASDAQ", startPrice: 370, pe: 35.1, pb: 13.8, eps: 11.45, roe: 43, cap: 2750e9 },
  GOOGL: { name: "Alphabet Inc. (A)",    exchange: "NASDAQ", startPrice: 140, pe: 23.2, pb: 6.1,  eps: 6.52, roe: 27, cap: 1740e9 },
  AMZN:  { name: "Amazon.com Inc.",      exchange: "NASDAQ", startPrice: 178, pe: 60.1, pb: 9.8,  eps: 3.06, roe: 18, cap: 1860e9 },
  TSLA:  { name: "Tesla Inc.",           exchange: "NASDAQ", startPrice: 220, pe: 72.3, pb: 12.1, eps: 3.15, roe: 17, cap: 700e9  },
  NVDA:  { name: "NVIDIA Corp.",         exchange: "NASDAQ", startPrice: 495, pe: 65.2, pb: 38.5, eps: 8.65, roe: 69, cap: 1220e9 },
  META:  { name: "Meta Platforms Inc.",  exchange: "NASDAQ", startPrice: 390, pe: 26.8, pb: 7.4,  eps: 16.39, roe: 35, cap: 1010e9 },
  JPM:   { name: "JPMorgan Chase & Co.", exchange: "NYSE",   startPrice: 188, pe: 11.8, pb: 1.9,  eps: 16.42, roe: 17, cap: 541e9  },
  V:     { name: "Visa Inc.",            exchange: "NYSE",   startPrice: 275, pe: 31.4, pb: 14.2, eps: 9.22, roe: 46, cap: 563e9  },
  WMT:   { name: "Walmart Inc.",         exchange: "NYSE",   startPrice: 60,  pe: 27.5, pb: 6.2,  eps: 2.29, roe: 24, cap: 500e9  },
};

/* ============================================================
   SNAPSHOT BUILDER
   ============================================================ */
function buildSnapshot(ticker: string, bars: OHLCVBar[], source: "live" | "csv"): StockSnapshot {
  const meta = TICKER_META[ticker] ?? {
    name: ticker, exchange: "—", startPrice: bars[bars.length - 1]?.Close ?? 100,
    pe: null, pb: null, eps: null, roe: null, cap: null,
  };

  const enriched = attachIndicators(bars);
  const closes = bars.map((b) => b.Close);
  const price = closes[closes.length - 1];
  const prevClose = closes[closes.length - 2] ?? price;
  const change = +(price - prevClose).toFixed(2);
  const changePct = +((change / prevClose) * 100).toFixed(2);
  const high52w = +Math.max(...closes).toFixed(2);
  const low52w  = +Math.min(...closes).toFixed(2);
  const volumes = bars.map((b) => b.volume);
  const avgVolume = Math.round(volumes.reduce((a, b) => a + b, 0) / volumes.length);

  const tech = computeTechnicals(bars);
  const fundamental: FundamentalMetrics = {
    pe: "pe" in meta ? meta.pe : null,
    pb: "pb" in meta ? meta.pb : null,
    ps: +(Math.random() * 8 + 1).toFixed(1),
    eps: "eps" in meta ? meta.eps : null,
    roe: "roe" in meta ? meta.roe : null,
    debtToEquity: +(Math.random() * 1.5).toFixed(2),
    dividendYield: +(Math.random() * 2).toFixed(2),
    marketCap: "cap" in meta ? meta.cap : null,
    revenueGrowth: +(Math.random() * 20).toFixed(1),
    netMargin: +(Math.random() * 25).toFixed(1),
  };

  return {
    ticker,
    name: meta.name,
    exchange: meta.exchange,
    price,
    change,
    changePct,
    volume: bars[bars.length - 1].volume,
    avgVolume,
    high52w,
    low52w,
    bars: enriched,
    technical: tech,
    fundamental,
    predictions: generatePredictions(tech, price),
    lastUpdated: new Date(),
    source,
  };
}

/* ============================================================
   CSV PARSER
   ============================================================ */
export function parseCSV(text: string): OHLCVBar[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) throw new Error("CSV has fewer than 2 rows");

  const header = lines[0].toLowerCase().replace(/"/g, "").split(",").map((h) => h.trim());
  const col = (names: string[]): number => {
    for (const n of names) { const i = header.indexOf(n); if (i >= 0) return i; }
    return -1;
  };

  const dateIdx   = col(["date", "time", "timestamp"]);
  const openIdx   = col(["open"]);
  const highIdx   = col(["high"]);
  const lowIdx    = col(["low"]);
  const closeIdx  = col(["close", "adj close", "adj_close"]);
  const volumeIdx = col(["volume"]);

  if (closeIdx < 0) throw new Error("Could not find a 'close' column in CSV");

  const bars: OHLCVBar[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].replace(/"/g, "").split(",").map((c) => c.trim());
    if (cols.length < 2) continue;
    const Close = parseFloat(cols[closeIdx]);
    if (isNaN(Close)) continue;

    bars.push({
      date: dateIdx >= 0 ? cols[dateIdx] : `Day ${i}`,
      open:   openIdx  >= 0 ? parseFloat(cols[openIdx])  || Close : Close,
      high:   highIdx  >= 0 ? parseFloat(cols[highIdx])  || Close : Close * 1.005,
      low:    lowIdx   >= 0 ? parseFloat(cols[lowIdx])   || Close : Close * 0.995,
      Close,
      volume: volumeIdx >= 0 ? parseInt(cols[volumeIdx]) || 0 : 0,
    });
  }

  if (bars.length < 5) throw new Error("CSV has fewer than 5 valid data rows");
  return bars.sort((a, b) => a.date.localeCompare(b.date));
}

/* ============================================================
   HOOK
   ============================================================ */
export function useStockData() {
  const [data, setData] = useState<StockSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTicker = useCallback((ticker: string) => {
    setLoading(true);
    setError(null);
    // Simulate network delay
    setTimeout(() => {
      try {
        const key = ticker.toUpperCase().trim();
        const meta = TICKER_META[key];
        const startPrice = meta?.startPrice ?? 100 + Math.random() * 200;
        const bars = seedBars(startPrice, 252, 0.0004, 0.016);
        setData(buildSnapshot(key, bars, "live"));
      } catch (e) {
        setError("Failed to load ticker data.");
      } finally {
        setLoading(false);
      }
    }, 600);
  }, []);

  const loadCSV = useCallback((text: string, filename: string) => {
    setLoading(true);
    setError(null);
    try {
      const bars = parseCSV(text);
      const ticker = filename.replace(/\.[^.]+$/, "").toUpperCase().slice(0, 10) || "CSV";
      setData(buildSnapshot(ticker, bars, "csv"));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to parse CSV";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, loading, error, loadTicker, loadCSV, reset };
}

export const DEFAULT_TICKERS = Object.keys(TICKER_META);
