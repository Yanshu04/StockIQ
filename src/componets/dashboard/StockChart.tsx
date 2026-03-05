import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Area, Legend,
} from "recharts";
import { useState } from "react";
import type { OHLCVBar } from "@/hooks/useStockData";

type Range = "1M" | "3M" | "6M" | "1Y";

function sliceBars(bars: OHLCVBar[], range: Range): OHLCVBar[] {
  const days: Record<Range, number> = { "1M": 21, "3M": 63, "6M": 126, "1Y": 252 };
  return bars.slice(-days[range]);
}

function formatVol(v: number) {
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(0)}K`;
  return String(v);
}

/// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = (currency: string) => ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as OHLCVBar;
  return (
    <div className="panel px-3 py-2 text-xs shadow-xl space-y-1">
      <p className="text-muted-foreground">{label}</p>
      <div className="flex gap-4">
        <span>O <span className="font-mono text-foreground">{currency}{d.open?.toFixed(2)}</span></span>
        <span>H <span className="font-mono text-gain">{currency}{d.high?.toFixed(2)}</span></span>
        <span>L <span className="font-mono text-loss">{currency}{d.low?.toFixed(2)}</span></span>
        <span>C <span className="font-mono text-foreground">{currency}{d.Close?.toFixed(2)}</span></span>
      </div>
      {d.volume > 0 && <p className="text-muted-foreground">Vol: <span className="font-mono text-foreground">{formatVol(d.volume)}</span></p>}
      {d.ma20 && <p className="text-chart-ma20">MA20: <span className="font-mono">{currency}{d.ma20.toFixed(2)}</span></p>}
      {d.ma50 && <p className="text-chart-ma50">MA50: <span className="font-mono">{currency}{d.ma50.toFixed(2)}</span></p>}
    </div>
  );
};

const RANGES: Range[] = ["1M", "3M", "6M", "1Y"];

interface Props { bars: OHLCVBar[]; ticker: string; price: number }

export default function StockChart({ bars, ticker, price }: Props) {
  const [range, setRange] = useState<Range>("3M");
  const [showBB, setShowBB] = useState(false);
  const [showMA, setShowMA] = useState(true);

  const visible = sliceBars(bars, range);
  const prices = visible.map((b) => b.Close);
  const minP = Math.min(...prices) * 0.995;
  const maxP = Math.max(...prices) * 1.005;

  const startPrice = visible[0]?.Close ?? price;
  const isUp = price >= startPrice;
  const currency = "₹";

  return (
    <div className="panel p-4 space-y-4 animate-fade-in">
      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <h3 className="text-foreground font-semibold">{ticker} Price Chart</h3>
          <span className={`text-xs px-2 py-0.5 rounded font-mono ${isUp ? "bg-gain-muted text-gain" : "bg-loss-muted text-loss"}`}>
            {isUp ? "▲" : "▼"} {range}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Overlay toggles */}
          <button
            onClick={() => setShowMA(!showMA)}
            className={`text-xs px-2 py-1 rounded border transition-colors ${showMA ? "border-chart-ma20 text-chart-ma20 bg-neutral-muted" : "border-border text-muted-foreground"}`}
          >
            MA Lines
          </button>
          <button
            onClick={() => setShowBB(!showBB)}
            className={`text-xs px-2 py-1 rounded border transition-colors ${showBB ? "border-primary text-primary bg-muted" : "border-border text-muted-foreground"}`}
          >
            Bollinger
          </button>
          {/* Range selector */}
          <div className="flex items-center bg-secondary rounded-lg overflow-hidden border border-border">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 text-xs font-medium transition-colors ${range === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Price Chart */}
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={visible} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={isUp ? "hsl(145 72% 42%)" : "hsl(0 72% 55%)"} stopOpacity={0.15} />
              <stop offset="95%" stopColor={isUp ? "hsl(145 72% 42%)" : "hsl(0 72% 55%)"} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 20% 16%)" vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "hsl(215 15% 50%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
            tickFormatter={(d) => d.slice(5)}
            interval="preserveStartEnd"
          />
                    <YAxis
                      domain={[minP, maxP]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "hsl(215 15% 50%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
                      tickFormatter={(v) => `${currency}${v.toFixed(0)}`}
                      width={55}
                      orientation="right"
                    />
                    <Tooltip content={CustomTooltip(currency)} />
          {/* Bollinger Bands */}
          {showBB && (
            <>
              <Area dataKey="bbUpper" stroke="hsl(210 100% 56% / 0.3)" strokeWidth={1} fill="hsl(210 100% 56% / 0.04)" dot={false} />
              <Area dataKey="bbLower" stroke="hsl(210 100% 56% / 0.3)" strokeWidth={1} fill="transparent" dot={false} />
              <Line dataKey="bbMid"   stroke="hsl(210 100% 56% / 0.5)" strokeWidth={1} dot={false} strokeDasharray="4 4" />
            </>
          )}

          {/* MA Lines */}
          {showMA && (
            <>
              <Line dataKey="ma20" stroke="hsl(38 90% 56%)"  strokeWidth={1.5} dot={false} connectNulls />
              <Line dataKey="ma50" stroke="hsl(280 70% 65%)" strokeWidth={1.5} dot={false} connectNulls />
            </>
          )}

          {/* Price area */}
          <Area
            dataKey="Close"
            stroke={isUp ? "hsl(145 72% 42%)" : "hsl(0 72% 55%)"}
            strokeWidth={2}
            fill="url(#priceGrad)"
            dot={false}
          />

          <ReferenceLine y={startPrice} stroke="hsl(215 15% 40%)" strokeDasharray="4 4" strokeWidth={1} />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Volume Chart */}
      <ResponsiveContainer width="100%" height={60}>
        <ComposedChart data={visible} margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
          <XAxis dataKey="date" hide />
          <YAxis hide />
          <Tooltip content={() => null} />
          <Bar dataKey="volume" fill="hsl(210 60% 30%)" radius={[1, 1, 0, 0]} />
        </ComposedChart>
      </ResponsiveContainer>
      <p className="text-muted-foreground text-xs text-center -mt-2">Volume</p>

      {/* Legend */}
      {showMA && (
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-4 h-0.5 bg-chart-ma20 inline-block" /> MA20</span>
          <span className="flex items-center gap-1"><span className="w-4 h-0.5 bg-chart-ma50 inline-block" /> MA50</span>
          {showBB && <span className="flex items-center gap-1"><span className="w-4 h-0.5 bg-primary/50 inline-block border-dashed border-t border-primary" /> Bollinger</span>}
        </div>
      )}
    </div>
  );
}
