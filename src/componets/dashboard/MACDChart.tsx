import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from "recharts";
import type { OHLCVBar } from "@/hooks/useStockData";

type Range = "1M" | "3M" | "6M" | "1Y";

function sliceBars(bars: OHLCVBar[], range: Range): OHLCVBar[] {
  const days: Record<Range, number> = { "1M": 21, "3M": 63, "6M": 126, "1Y": 252 };
  return bars.slice(-days[range]);
}

interface Props { bars: OHLCVBar[]; range: Range }

export default function MACDChart({ bars, range }: Props) {
  const visible = sliceBars(bars, range).filter((b) => b.macd !== undefined);

  return (
    <div className="panel p-4 space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-foreground font-semibold text-sm">MACD (12, 26, 9)</h3>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-primary inline-block" /> MACD</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-chart-ma50 inline-block" /> Signal</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 bg-gain/50 inline-block rounded-sm" /> Histogram</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={140}>
        <ComposedChart data={visible} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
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
            domain={["auto", "auto"]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "hsl(215 15% 50%)", fontSize: 9, fontFamily: "JetBrains Mono" }}
            width={45}
            orientation="right"
            tickFormatter={(v) => v.toFixed(1)}
          />
          <Tooltip
            contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 11 }}
            itemStyle={{ color: "hsl(var(--foreground))" }}
            formatter={(v: number, name: string) => [v.toFixed(3), name === "macdHist" ? "Histogram" : name === "macdSignal" ? "Signal" : "MACD"]}
            labelFormatter={(l) => l}
          />
          <ReferenceLine y={0} stroke="hsl(215 15% 40%)" strokeWidth={1} />
          <Bar dataKey="macdHist" radius={[1, 1, 0, 0]}>
            {visible.map((entry, i) => (
              <Cell key={i} fill={(entry.macdHist ?? 0) >= 0 ? "hsl(var(--gain) / 0.5)" : "hsl(var(--loss) / 0.5)"} />
            ))}
          </Bar>
          <Line dataKey="macd" stroke="hsl(var(--primary))" strokeWidth={1.5} dot={false} connectNulls />
          <Line dataKey="macdSignal" stroke="hsl(280 70% 65%)" strokeWidth={1.5} dot={false} connectNulls />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
