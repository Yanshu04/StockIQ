import { Upload, BarChart2, TrendingUp, FileText, Zap } from "lucide-react";

interface Props {
  onLoadTicker: (ticker: string) => void;
  onLoadCSV: () => void;
  loading: boolean;
}

const QUICK_TICKERS = ["AAPL", "MSFT", "NVDA", "TSLA", "GOOGL", "META"];

export default function WelcomeScreen({ onLoadTicker, onLoadCSV, loading }: Props) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8 animate-fade-in">
        {/* Hero */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-foreground text-4xl font-bold tracking-tight">
            Stock<span className="gradient-text">IQ</span> Dashboard
          </h1>
          <p className="text-muted-foreground text-lg max-w-lg mx-auto leading-relaxed">
            Advanced technical & fundamental analysis with predictive signals. 
            Search a ticker or upload your own CSV data.
          </p>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: BarChart2, label: "Price Charts", sub: "MA, Bollinger" },
            { icon: Zap,       label: "Technicals",  sub: "RSI, MACD, ADX" },
            { icon: FileText,  label: "Fundamentals", sub: "P/E, ROE, EPS" },
            { icon: TrendingUp, label: "AI Signals",  sub: "4 Model Ensemble" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="panel p-3 text-center space-y-1">
              <Icon className="w-5 h-5 text-primary mx-auto" />
              <p className="text-foreground text-xs font-semibold">{label}</p>
              <p className="text-muted-foreground text-xs">{sub}</p>
            </div>
          ))}
        </div>

        {/* Quick pick */}
        <div className="space-y-3">
          <p className="text-muted-foreground text-sm text-center">Quick pick a ticker</p>
          <div className="flex flex-wrap justify-center gap-2">
            {QUICK_TICKERS.map((t) => (
              <button
                key={t}
                onClick={() => onLoadTicker(t)}
                disabled={loading}
                className="px-5 py-2 panel border border-border hover:border-primary hover:text-primary transition-all text-foreground font-mono font-bold text-sm rounded-lg disabled:opacity-50"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Upload CTA */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
            <div className="h-px w-16 bg-border" />
            or
            <div className="h-px w-16 bg-border" />
          </div>
          <div className="mt-3">
            <button
              onClick={onLoadCSV}
              className="inline-flex items-center gap-2 px-6 py-3 border border-dashed border-border hover:border-primary rounded-xl text-muted-foreground hover:text-primary transition-all text-sm"
            >
              <Upload className="w-4 h-4" />
              Upload a CSV file (Date, Open, High, Low, Close, Volume)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
