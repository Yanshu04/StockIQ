import {
  ComposedChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Area,
} from "recharts";
import { useState } from "react";
import type { OHLCVBar } from "@/hooks/useStockData";

type Range = "1M" | "3M" | "6M" | "1Y";

function sliceBars(bars: OHLCVBar[], range: Range): OHLCVBar[] {
  const days: Record<Range, number> = { "1M": 21, "3M": 63, "6M": 126, "1Y": 252 };
  return bars.slice(-days[range]);
}

const RANGES: Range[] = ["1M", "3M", "6M", "1Y"];

interface Props { bars: OHLCVBar[]; range: Range }

export default function RSIChart({ bars, range }: Props) {
  const visible = sliceBars(bars, range).filter((b) => b.rsi !== undefined);

  return (
    <div className="panel p-4 space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-foreground font-semibold text-sm">RSI (14)</h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-primary inline-block" /> RSI</span>
          <span className="text-loss">70 Overbought</span>
          <span className="text-gain">30 Oversold</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={120}>
        <ComposedChart data={visible} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="rsiGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 20% 16%)" vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "hsl(215 15% 50%)", fontSize: 9, fontFamily: "JetBrains Mono" }}
            tickFormatter={(d) => d.slice(5)}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[0, 100]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "hsl(215 15% 50%)", fontSize: 9, fontFamily: "JetBrains Mono" }}
            width={30}
            orientation="right"
            ticks={[0, 30, 50, 70, 100]}
          />
          <Tooltip
            contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 11 }}
            itemStyle={{ color: "hsl(var(--foreground))" }}
            formatter={(v: number) => [v.toFixed(1), "RSI"]}
            labelFormatter={(l) => l}
          />
          <ReferenceLine y={70} stroke="hsl(var(--loss))" strokeDasharray="4 4" strokeWidth={1} strokeOpacity={0.6} />
          <ReferenceLine y={30} stroke="hsl(var(--gain))" strokeDasharray="4 4" strokeWidth={1} strokeOpacity={0.6} />
          <ReferenceLine y={50} stroke="hsl(215 15% 30%)" strokeDasharray="2 2" strokeWidth={1} />
          <Area
            dataKey="rsi"
            stroke="hsl(var(--primary))"
            strokeWidth={1.5}
            fill="url(#rsiGrad)"
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
