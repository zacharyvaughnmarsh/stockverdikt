import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { StockQuote } from "@shared/schema";
import { StockSearch } from "@/components/stock-search";
import { StockDashboard } from "@/components/stock-dashboard";
import { PopularStocks } from "@/components/popular-stocks";
import { StockPulseLogo } from "@/components/logo";

export default function Home() {
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden" data-testid="home-page">
      {/* Header */}
      <header className="border-b border-border/50 px-4 md:px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <StockPulseLogo />
          <div>
            <h1 className="font-display text-base font-bold tracking-tight text-foreground leading-none">
              StockPulse
            </h1>
            <p className="text-[11px] text-muted-foreground tracking-widest uppercase">
              Intelligent Market Analysis
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
          <div className="w-1.5 h-1.5 rounded-full bg-gain animate-pulse-glow" />
          <span className="tabular-nums">Market Open</span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left: Main Area */}
        <main className="flex-1 overflow-y-auto overscroll-contain p-4 md:p-6" data-testid="main-content">
          {/* Search */}
          <div className="max-w-2xl mx-auto mb-6 lg:mb-8">
            <StockSearch onSelect={setSelectedTicker} />
          </div>

          {/* Dashboard or Welcome */}
          {selectedTicker ? (
            <StockDashboard ticker={selectedTicker} />
          ) : (
            <WelcomeView onSelect={setSelectedTicker} />
          )}
        </main>

        {/* Right: Popular Stocks Sidebar */}
        <aside className="w-full lg:w-72 xl:w-80 border-t lg:border-t-0 lg:border-l border-border/50 overflow-y-auto overscroll-contain shrink-0 bg-card/30" data-testid="sidebar">
          <PopularStocks onSelect={setSelectedTicker} />
        </aside>
      </div>
    </div>
  );
}

function WelcomeView({ onSelect }: { onSelect: (ticker: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 lg:py-20 text-center px-4">
      <div className="w-20 h-20 mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-primary">
          <path d="M4 30L14 18L20 23L30 10L36 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 10L36 10L36 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="font-display text-xl font-bold text-foreground mb-2">
        Search for a stock
      </h2>
      <p className="text-sm text-muted-foreground max-w-md mb-8">
        Enter a ticker symbol to view real-time price data, technical indicators, 
        fundamental analysis, and an AI-powered trading signal.
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {["AAPL", "TSLA", "NVDA", "MSFT", "GOOGL"].map((t) => (
          <button
            key={t}
            onClick={() => onSelect(t)}
            className="px-4 py-2 rounded-lg bg-surface-elevated border border-border/50 text-sm font-mono font-medium text-foreground hover:bg-surface-hover hover:border-primary/30 transition-all duration-200"
            data-testid={`quick-ticker-${t}`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
