import type { FundamentalMetrics } from "@/hooks/useStockData";

function fmt(v: number | null, suffix = "", prefix = ""): string {
  if (v == null) return "—";
  return `${prefix}${v}${suffix}`;
}

function RatingBar({ value, max, good = "high" }: { value: number | null; max: number; good?: "high" | "low" }) {
  if (value == null) return <div className="h-1.5 rounded-full bg-secondary w-full" />;
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const isGood = good === "high" ? pct > 60 : pct < 40;
  const color = isGood ? "bg-gain" : pct > 40 && pct < 70 ? "bg-neutral" : "bg-loss";
  return (
    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function MetricRow({ label, value, bar, barMax = 100, good, note }: {
  label: string; value: string; bar?: boolean; barMax?: number; good?: "high" | "low"; note?: string
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground font-medium">{value}</span>
      </div>
      {bar && <RatingBar value={parseFloat(value.replace(/[^0-9.-]/g, ""))} max={barMax} good={good} />}
      {note && <p className="text-muted-foreground/60 text-xs">{note}</p>}
    </div>
  );
}

interface Props { fundamental: FundamentalMetrics, currency?: string }

export default function FundamentalMetrics({ fundamental: f, currency = "$" }: Props) {
  const sections = [
    {
      title: "Valuation",
      items: [
        { label: "P/E Ratio",       value: fmt(f.pe, "x"),            bar: true, barMax: 80, good: "low" as const, note: "< 20 often considered value" },
        { label: "P/B Ratio",       value: fmt(f.pb, "x"),            bar: true, barMax: 30, good: "low" as const },
        { label: "P/S Ratio",       value: fmt(f.ps, "x"),            bar: true, barMax: 15, good: "low" as const },
        { label: "EPS (TTM)",       value: fmt(f.eps, "", currency),        bar: false },
      ],
    },
    {
      title: "Profitability",
      items: [
        { label: "ROE",             value: fmt(f.roe, "%"),            bar: true, barMax: 50, good: "high" as const, note: "> 15% is generally strong" },
        { label: "Net Margin",      value: fmt(f.netMargin, "%"),      bar: true, barMax: 40, good: "high" as const },
        { label: "Revenue Growth",  value: fmt(f.revenueGrowth, "%"),  bar: true, barMax: 40, good: "high" as const },
      ],
    },
    {
      title: "Financial Health",
      items: [
        { label: "Debt / Equity",   value: fmt(f.debtToEquity, "x"),  bar: true, barMax: 3, good: "low" as const, note: "< 1.0 is conservative" },
        { label: "Dividend Yield",  value: fmt(f.dividendYield, "%"),  bar: false },
      ],
    },
  ];

  // Overall score
  const scoreItems = [
    f.pe != null && f.pe < 20 ? 1 : 0,
    f.roe != null && f.roe > 15 ? 1 : 0,
    f.debtToEquity != null && f.debtToEquity < 1 ? 1 : 0,
    f.netMargin != null && f.netMargin > 10 ? 1 : 0,
    f.revenueGrowth != null && f.revenueGrowth > 10 ? 1 : 0,
  ];
  const score = scoreItems.reduce((a, b) => a + b, 0);
  const scoreLabel = score >= 4 ? { text: "Strong", cls: "text-gain bg-gain-muted" }
                   : score >= 2 ? { text: "Average", cls: "text-neutral bg-neutral-muted" }
                   : { text: "Weak", cls: "text-loss bg-loss-muted" };

  return (
    <div className="panel p-4 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-foreground font-semibold">Fundamentals</h3>
        <span className={`text-xs px-2 py-0.5 rounded font-medium ${scoreLabel.cls}`}>
          {scoreLabel.text} ({score}/5)
        </span>
      </div>

      {sections.map((sec) => (
        <div key={sec.title} className="space-y-3">
          <p className="text-xs uppercase tracking-widest text-muted-foreground/70 font-semibold">{sec.title}</p>
          {sec.items.map((item) => (
            <MetricRow key={item.label} {...item} />
          ))}
        </div>
      ))}

      <p className="text-muted-foreground/50 text-xs pt-1 border-t border-border">
        * Metrics are estimated / simulated for demonstration.
      </p>
    </div>
  );
}
