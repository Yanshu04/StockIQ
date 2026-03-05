import { useRef, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useStockData } from "@/hooks/useStockData";
import DashboardHeader from "@/componets/dashboard/DashboardHeader";
import WelcomeScreen from "@/componets/dashboard/WelcomeScreen";
import MetricsCards from "@/componets/dashboard/MetricsCards";
import StockChart from "@/componets/dashboard/StockChart";
import RSIChart from "@/componets/dashboard/RSIChart";
import MACDChart from "@/componets/dashboard/MACDChart";
import TechnicalIndicators from "@/componets/dashboard/TechnicalIndicators";
import FundamentalMetrics from "@/componets/dashboard/FundamentalMetrics";
import PredictiveSignals from "@/componets/dashboard/PredictiveSignals";

export default function Index() {
  const { data, loading, error, loadTicker, loadCSV, reset } = useStockData();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleCSVTrigger = () => fileRef.current?.click();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => loadCSV(ev.target?.result as string, file.name);
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hidden file input for welcome screen trigger */}
      <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />

      {/* Top nav */}
      <DashboardHeader
        onLoadTicker={loadTicker}
        onLoadCSV={loadCSV}
        currentTicker={data?.ticker}
        loading={loading}
      />

      {/* Loading overlay */}
      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full border-4 border-border border-t-primary animate-spin mx-auto" />
            <p className="text-muted-foreground text-sm">Fetching & computing signals…</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="panel p-6 max-w-md w-full text-center space-y-4 animate-fade-in">
            <AlertCircle className="w-10 h-10 text-loss mx-auto" />
            <h2 className="text-foreground font-semibold text-lg">Analysis Failed</h2>
            <p className="text-muted-foreground text-sm">{error}</p>
            <p className="text-muted-foreground text-xs">
              For CSVs: ensure columns include Date, Close (and optionally Open, High, Low, Volume).
            </p>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-4 py-2 bg-secondary rounded-lg text-sm hover:bg-muted transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Try Again
            </button>
          </div>
        </div>
      )}

      {/* Welcome */}
      {!loading && !error && !data && (
        <WelcomeScreen onLoadTicker={loadTicker} onLoadCSV={handleCSVTrigger} loading={loading} />
      )}

      {/* Dashboard */}
      {!loading && !error && data && (
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] xl:grid-cols-[300px_1fr_300px] gap-4 lg:gap-6 items-start">

            {/* LEFT — metrics + fundamentals */}
            <div className="space-y-4">
              <MetricsCards data={data} />
              <FundamentalMetrics fundamental={data.fundamental} currency={data.currency || "$"} />
            </div>

            {/* CENTER — chart + indicator charts + predictions */}
            <div className="space-y-4">
              <StockChart bars={data.bars} ticker={data.ticker} price={data.price} currency={data.currency || "$"} />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <RSIChart bars={data.bars} range="3M" />
                <MACDChart bars={data.bars} range="3M" />
              </div>
              <PredictiveSignals signals={data.predictions} />
            </div>

            {/* RIGHT — technical indicators */}
            <div className="space-y-4">
              <TechnicalIndicators tech={data.technical} price={data.price} />
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
