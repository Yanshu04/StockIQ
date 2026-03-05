import { RadialBarChart, RadialBar, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import type { TechnicalSignals } from "@/hooks/useStockData";

function rsiColor(v: number) {
  if (v >= 70) return "hsl(var(--loss))";
  if (v <= 30) return "hsl(var(--gain))";
  return "hsl(var(--neutral))";
}
function rsiLabel(v: number) {
  if (v >= 70) return { text: "Overbought", cls: "text-loss bg-loss-muted" };
  if (v <= 30) return { text: "Oversold", cls: "text-gain bg-gain-muted" };
  return { text: "Neutral", cls: "text-neutral bg-neutral-muted" };
}

function Gauge({ value, max = 100, color, label, sublabel }: { value: number; max?: number; color: string; label: string; sublabel: string }) {
  const pct = Math.min(1, value / max);
  const data = [{ value: pct * 100 }, { value: (1 - pct) * 100 }];
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-12 overflow-hidden">
        <RadialBarChart
          width={96} height={96}
          cx={48} cy={72}
          innerRadius={36} outerRadius={52}
          startAngle={180} endAngle={0}
          data={data}
        >
          <RadialBar dataKey="value" cornerRadius={4} background={{ fill: "hsl(220 20% 14%)" }}>
            <Cell fill={color} />
            <Cell fill="transparent" />
          </RadialBar>
        </RadialBarChart>
        <div className="absolute inset-0 flex items-end justify-center pb-0.5">
          <span className="text-foreground font-bold font-mono text-sm">{value.toFixed(1)}</span>
        </div>
      </div>
      <p className="text-xs font-semibold text-foreground mt-1">{label}</p>
      <p className="text-xs text-muted-foreground">{sublabel}</p>
    </div>
  );
}

interface MeterProps { label: string; value: number; min?: number; max?: number }
function Meter({ label, value, min = 0, max = 100 }: MeterProps) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground">{value.toFixed(1)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary relative overflow-hidden">
        <div className="absolute inset-0 signal-bar opacity-30" />
        <div className="absolute top-0 bottom-0 w-0.5 bg-foreground/60" style={{ left: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground/60">
        <span>{min}</span><span>{max}</span>
      </div>
    </div>
  );
}

interface Props { tech: TechnicalSignals; price: number }

export default function TechnicalIndicators({ tech, price }: Props) {
  const rsiLbl = rsiLabel(tech.rsi);

  const macdData = [
    { name: "MACD",   value: tech.macd },
    { name: "Signal", value: tech.macdSignal },
    { name: "Hist",   value: tech.macdHist },
  ];

  const maSignal = tech.ma20 > tech.ma50 ? { text: "Bullish Cross", cls: "text-gain bg-gain-muted" }
                                          : { text: "Bearish Cross", cls: "text-loss bg-loss-muted" };

  return (
    <div className="panel p-4 space-y-5 animate-fade-in">
      <h3 className="text-foreground font-semibold">Technical Indicators</h3>

      {/* RSI + Stochastic Gauges */}
      <div className="flex justify-around">
        <Gauge value={tech.rsi}    color={rsiColor(tech.rsi)}     label="RSI (14)" sublabel={rsiLabel(tech.rsi).text} />
        <Gauge value={tech.adx}    color="hsl(var(--primary))"    label="ADX"       sublabel={tech.adx > 25 ? "Trending" : "Ranging"} />
        <Gauge value={tech.stochK} color="hsl(var(--accent))"     label="Stoch %K"  sublabel={tech.stochK > 80 ? "Overbought" : tech.stochK < 20 ? "Oversold" : "Neutral"} />
      </div>

      {/* RSI signal tag */}
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-xs">RSI Signal</span>
        <span className={`text-xs px-2 py-0.5 rounded font-medium ${rsiLbl.cls}`}>{rsiLbl.text}</span>
      </div>

      {/* MACD */}
      <div className="space-y-2">
        <p className="text-muted-foreground text-xs">MACD (12, 26, 9)</p>
        <ResponsiveContainer width="100%" height={80}>
          <BarChart data={macdData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="2 2" stroke="hsl(220 20% 16%)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "hsl(215 15% 50%)", fontSize: 9 }} axisLine={false} tickLine={false} />
            <YAxis hide domain={["auto", "auto"]} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 11 }}
              itemStyle={{ color: "hsl(var(--foreground))" }}
              formatter={(v: number) => v.toFixed(3)}
            />
            <ReferenceLine y={0} stroke="hsl(215 15% 40%)" strokeWidth={1} />
            <Bar dataKey="value" radius={[3, 3, 0, 0]}>
              {macdData.map((entry) => (
                <Cell key={entry.name} fill={entry.value >= 0 ? "hsl(var(--gain))" : "hsl(var(--loss))"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className={`text-xs font-medium ${tech.macdHist > 0 ? "text-gain" : "text-loss"}`}>
          Hist: {tech.macdHist > 0 ? "+" : ""}{tech.macdHist.toFixed(3)} — {tech.macdHist > 0 ? "Bullish momentum" : "Bearish momentum"}
        </p>
      </div>

      {/* Moving Averages */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground text-xs">Moving Averages vs Price</p>
          <span className={`text-xs px-2 py-0.5 rounded font-medium ${maSignal.cls}`}>{maSignal.text}</span>
        </div>
        {[
          { label: "MA 20", val: tech.ma20 },
          { label: "MA 50", val: tech.ma50 },
          { label: "MA 200", val: tech.ma200 },
        ].map(({ label, val }) => (
          <div key={label} className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground w-12">{label}</span>
            <span className="font-mono text-foreground">${val.toFixed(2)}</span>
            <span className={`font-mono text-xs ${price > val ? "text-gain" : "text-loss"}`}>
              {price > val ? "▲" : "▼"} {Math.abs(((price - val) / val) * 100).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>

      {/* Bollinger */}
      <div className="space-y-2">
        <p className="text-muted-foreground text-xs">Bollinger Bands (20, 2)</p>
        <div className="space-y-1 text-xs">
          {[
            { label: "Upper", val: tech.bbUpper, cls: "text-loss" },
            { label: "Mid",   val: tech.bbMid,   cls: "text-primary" },
            { label: "Lower", val: tech.bbLower,  cls: "text-gain" },
          ].map(({ label, val, cls }) => (
            <div key={label} className="flex justify-between">
              <span className="text-muted-foreground">{label}</span>
              <span className={`font-mono ${cls}`}>${val.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="relative h-2 rounded-full bg-secondary overflow-hidden">
          <div className="absolute inset-0 signal-bar opacity-20" />
          <div
            className="absolute top-0 h-2 w-1.5 rounded-full bg-foreground"
            style={{
              left: `${Math.min(98, Math.max(2, ((price - tech.bbLower) / (tech.bbUpper - tech.bbLower)) * 100))}%`,
            }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Price is {price > tech.bbUpper ? <span className="text-loss">above upper band (overbought)</span>
                   : price < tech.bbLower ? <span className="text-gain">below lower band (oversold)</span>
                   : <span className="text-neutral">within bands</span>}
        </p>
      </div>

      {/* ATR */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">ATR (14) — Volatility</span>
        <span className="font-mono text-foreground">${tech.atr.toFixed(2)}</span>
      </div>
    </div>
  );
}
