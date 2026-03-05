import { TrendingUp, TrendingDown, BarChart2, Activity, DollarSign, ArrowUpRight, ArrowDownRight } from "lucide-react";
import type { StockSnapshot } from "@/hooks/useStockData";

interface Props { data: StockSnapshot }

function formatLargeNum(n: number | null, currency: string): string {
  if (n == null) return "—";
  if (n >= 1e12) return `${currency}${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `${currency}${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `${currency}${(n / 1e6).toFixed(2)}M`;
  return `${currency}${n.toFixed(2)}`;
}

function formatVol(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}K`;
  return n.toString();
}

export default function MetricsCards({ data }: Props) {
  const isUp = data.changePct >= 0;
  const range52 = data.high52w - data.low52w;
  const rangePos = range52 > 0 ? ((data.price - data.low52w) / range52) * 100 : 50;
  const currency = "₹";

  const cards = [
    {
      label: "Current Price",
      value: `${currency}${data.price.toFixed(2)}`,
      sub: `${isUp ? "+" : ""}${data.change.toFixed(2)} (${isUp ? "+" : ""}${data.changePct.toFixed(2)}%)`,
      subColor: isUp ? "text-gain" : "text-loss",
      icon: isUp ? TrendingUp : TrendingDown,
      iconColor: isUp ? "text-gain" : "text-loss",
      glow: isUp ? "glow-gain" : "glow-loss",
      accent: isUp,
    },
    {
      label: "Volume",
      value: formatVol(data.volume),
      sub: `Avg ${formatVol(data.avgVolume)}`,
      subColor: "text-muted-foreground",
      icon: BarChart2,
      iconColor: "text-primary",
      glow: "",
      accent: false,
    },
    {
      label: "Market Cap",
      value: formatLargeNum(data.fundamental.marketCap, currency),
      sub: data.exchange,
      subColor: "text-muted-foreground",
      icon: DollarSign,
      iconColor: "text-accent",
      glow: "",
      accent: false,
    },
    {
      label: "P/E Ratio",
      value: data.fundamental.pe != null ? data.fundamental.pe.toFixed(1) : "—",
      sub: `EPS: ${currency}${data.fundamental.eps?.toFixed(2) ?? "—"}`,
      subColor: "text-muted-foreground",
      icon: Activity,
      iconColor: "text-neutral",
      glow: "",
      accent: false,
    },
  ];


  return (
    <div className="space-y-3">
      {/* Price + change hero */}
      <div className="panel p-4 animate-fade-in">
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest">{data.exchange}</p>
            <h2 className="text-foreground font-bold text-lg leading-tight">{data.name}</h2>
            <p className="ticker-badge text-primary text-2xl font-bold">{data.ticker}</p>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-md text-sm font-semibold ${isUp ? "bg-gain-muted text-gain" : "bg-loss-muted text-loss"}`}>
            {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {isUp ? "+" : ""}{data.changePct.toFixed(2)}%
          </div>
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-foreground text-3xl font-bold font-mono">{currency}{data.price.toFixed(2)}</span>
          <span className={`text-sm font-mono ${isUp ? "text-gain" : "text-loss"}`}>
            {isUp ? "+" : ""}{data.change.toFixed(2)}
          </span>
        </div>
        {/* 52w range */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="font-mono">{currency}{data.low52w.toFixed(2)}</span>
            <span>52-Week Range</span>
            <span className="font-mono">{currency}{data.high52w.toFixed(2)}</span>
          </div>
          <div className="relative h-2 rounded-full bg-secondary overflow-hidden">
            <div className="absolute inset-0 signal-bar opacity-40" />
            <div
              className="absolute top-0 bottom-0 w-2 h-2 rounded-full bg-foreground border-2 border-background shadow"
              style={{ left: `calc(${Math.min(100, Math.max(0, rangePos))}% - 4px)` }}
            />
          </div>
        </div>
        {/* Source badge */}
        <div className="mt-2 flex items-center gap-2">
          <div className="live-dot" />
          <span className="text-muted-foreground text-xs">{data.source === "csv" ? "Uploaded CSV" : "Simulated Live"}</span>
          <span className="text-muted-foreground text-xs ml-auto">{data.lastUpdated.toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-2">
        {cards.map((c) => (
          <div key={c.label} className={`panel p-3 ${c.glow} animate-fade-in`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-muted-foreground text-xs">{c.label}</span>
              <c.icon className={`w-3.5 h-3.5 ${c.iconColor}`} />
            </div>
            <p className="font-mono font-bold text-foreground text-sm">{c.value}</p>
            <p className={`text-xs mt-0.5 ${c.subColor}`}>{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Volume vs avg */}
      <div className="panel p-3 animate-fade-in">
        <p className="text-muted-foreground text-xs mb-2">Volume vs. Average</p>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-foreground">Today</span>
            <span className="font-mono text-primary">{formatVol(data.volume)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (data.volume / data.avgVolume) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-foreground">Average</span>
            <span className="font-mono text-muted-foreground">{formatVol(data.avgVolume)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
            <div className="h-full bg-muted-foreground/40 rounded-full w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

