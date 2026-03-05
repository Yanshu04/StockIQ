import { useState, useRef } from "react";
import { Search, TrendingUp, Upload, X, ChevronDown } from "lucide-react";
import { DEFAULT_TICKERS } from "@/hooks/useStockData";

interface Props {
  onLoadTicker: (ticker: string) => void;
  onLoadCSV: (text: string, filename: string) => void;
  currentTicker?: string;
  loading: boolean;
}

export default function DashboardHeader({ onLoadTicker, onLoadCSV, currentTicker, loading }: Props) {
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = DEFAULT_TICKERS.filter((t) =>
    t.startsWith(input.toUpperCase()) && t !== input.toUpperCase()
  ).slice(0, 6);

  const handleSearch = (ticker: string) => {
    const t = ticker.trim().toUpperCase();
    if (!t) return;
    setInput(t);
    setShowSuggestions(false);
    onLoadTicker(t);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".csv")) { setCsvError("Please upload a .csv file"); return; }
    setCsvError(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      onLoadCSV(text, file.name);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <header className="border-b border-border bg-card px-6 py-4 flex flex-wrap items-center gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-4">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-bold text-foreground text-lg tracking-tight">
          Stock<span className="text-primary">IQ</span>
        </span>
      </div>

      {/* Ticker Search */}
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-2 border border-border focus-within:border-primary transition-colors">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground text-sm outline-none font-mono uppercase tracking-widest"
            placeholder="Ticker symbol..."
            value={input}
            onChange={(e) => { setInput(e.target.value.toUpperCase()); setShowSuggestions(true); }}
            onKeyDown={(e) => { if (e.key === "Enter") handleSearch(input); if (e.key === "Escape") setShowSuggestions(false); }}
            onFocus={() => setShowSuggestions(true)}
          />
          {input && (
            <button onClick={() => setInput("")} className="text-muted-foreground hover:text-foreground">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Dropdown suggestions */}
        {showSuggestions && (input === "" ? DEFAULT_TICKERS.slice(0, 6) : filtered).length > 0 && (
          <div className="absolute top-full mt-1 left-0 right-0 panel z-50 py-1 shadow-xl">
            {(input === "" ? DEFAULT_TICKERS.slice(0, 6) : filtered).map((t) => (
              <button
                key={t}
                className="w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors font-mono text-foreground flex items-center gap-2"
                onMouseDown={() => handleSearch(t)}
              >
                <span className="ticker-badge text-primary">{t}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search button */}
      <button
        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
        onClick={() => handleSearch(input)}
        disabled={loading || !input}
        onMouseDown={() => setShowSuggestions(false)}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
        ) : (
          <Search className="w-4 h-4" />
        )}
        Analyze
      </button>

      {/* CSV Upload */}
      <div className="flex items-center gap-2">
        <button
          className="px-4 py-2 bg-secondary text-secondary-foreground border border-border rounded-lg text-sm font-medium hover:border-primary hover:text-primary transition-all flex items-center gap-2"
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="w-4 h-4" />
          Upload CSV
        </button>
        <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
        {csvError && <span className="text-loss text-xs">{csvError}</span>}
      </div>

      {/* Current ticker badge */}
      {currentTicker && (
        <div className="ml-auto flex items-center gap-2">
          <div className="live-dot" />
          <span className="text-muted-foreground text-xs">Analyzing:</span>
          <span className="ticker-badge text-primary text-sm">{currentTicker}</span>
        </div>
      )}
    </header>
  );
}
