import { TrendingUp, TrendingDown, Minus, Zap, Brain, Target, Activity } from "lucide-react";
import type { PredictiveSignal } from "@/hooks/useStockData";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "ML Ensemble":    Brain,
  "Mean Reversion": Activity,
  "Trend Follow":   Zap,
  "Breakout":       Target,
};

function DirectionIcon({ d }: { d: "BUY" | "SELL" | "HOLD" }) {
  if (d === "BUY")  return <TrendingUp  className="w-4 h-4 text-gain" />;
  if (d === "SELL") return <TrendingDown className="w-4 h-4 text-loss" />;
  return <Minus className="w-4 h-4 text-neutral" />;
}

function directionStyle(d: "BUY" | "SELL" | "HOLD") {
  if (d === "BUY")  return "text-gain bg-gain-muted border-gain/30";
  if (d === "SELL") return "text-loss bg-loss-muted border-loss/30";
  return "text-neutral bg-neutral-muted border-neutral/30";
}

function ConfidenceBar({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  const color = pct >= 70 ? "bg-gain" : pct >= 50 ? "bg-neutral" : "bg-loss";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">Confidence</span>
        <span className={`font-mono font-semibold ${pct >= 70 ? "text-gain" : pct >= 50 ? "text-neutral" : "text-loss"}`}>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Aggregate consensus signal
function ConsensusSignal({ signals }: { signals: PredictiveSignal[] }) {
  const votes = { BUY: 0, SELL: 0, HOLD: 0 };
  signals.forEach((s) => { votes[s.direction] += s.confidence; });
  const top = (Object.entries(votes).reduce((a, b) => (b[1] > a[1] ? b : a)) as [string, number]);
  const direction = top[0] as "BUY" | "SELL" | "HOLD";
  const totalConf = Object.values(votes).reduce((a, b) => a + b, 0);
  const pct = Math.round((top[1] / totalConf) * 100);

  return (
    <div className={`rounded-xl border p-4 flex items-center justify-between ${directionStyle(direction)}`}>
      <div>
        <p className="text-xs text-muted-foreground mb-1">Consensus Signal</p>
        <div className="flex items-center gap-2">
          <DirectionIcon d={direction} />
          <span className="text-2xl font-bold font-mono">{direction}</span>
        </div>
        <p className="text-xs mt-1 text-muted-foreground">Weighted across {signals.length} models</p>
      </div>
      <div className="text-right">
        <div className="text-3xl font-bold font-mono">{pct}%</div>
        <div className="text-xs text-muted-foreground">agreement</div>
      </div>
    </div>
  );
}

interface Props { signals: PredictiveSignal[] }

export default function PredictiveSignals({ signals }: Props) {
  return (
    <div className="panel p-4 space-y-4 animate-fade-in">
      <h3 className="text-foreground font-semibold">Predictive Models</h3>

      <ConsensusSignal signals={signals} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {signals.map((s) => {
          const Icon = ICONS[s.label] ?? Brain;
          return (
            <div key={s.label} className="panel p-3 space-y-2 border border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 text-primary" />
                  <span className="text-foreground text-xs font-semibold">{s.label}</span>
                </div>
                <span className={`text-xs px-1.5 py-0.5 rounded border font-mono font-bold ${directionStyle(s.direction)}`}>
                  {s.direction}
                </span>
              </div>
              <ConfidenceBar confidence={s.confidence} />
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p>⏱ {s.horizon}</p>
                <p className="leading-relaxed">{s.basis}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg bg-secondary/50 border border-border px-3 py-2 text-xs text-muted-foreground">
        ⚠️ These signals are <strong className="text-foreground">algorithmic estimates</strong> for educational use only and do not constitute financial advice. Always conduct your own research.
      </div>
    </div>
  );
}
