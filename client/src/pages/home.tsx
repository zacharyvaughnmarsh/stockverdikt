import { useState } from "react";
import { StockSearch } from "@/components/stock-search";
import { StockDashboard } from "@/components/stock-dashboard";
import { Watchlist } from "@/components/watchlist";
import { MarketOverview } from "@/components/market-overview";
import { StockVerdiktLogo } from "@/components/logo";
import { usePageView, trackStockSearch } from "@/hooks/use-analytics";
import { Link } from "wouter";
import { BarChart3 } from "lucide-react";

export default function Home() {
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  usePageView();

  function handleSelect(ticker: string) {
    setSelectedTicker(ticker);
    trackStockSearch(ticker);
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden grid-bg" data-testid="home-page">
      {/* Header */}
      <header className="border-b border-border/50 px-4 md:px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <StockVerdiktLogo />
          <div>
            <h1 className="font-display text-base font-bold tracking-tight text-foreground leading-none">
              StockVerdikt
            </h1>
            <p className="text-[11px] text-muted-foreground tracking-widest uppercase">
              Your Stock Verdict, Backed by Data
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <div className="p-2 rounded-lg hover:bg-muted/40 text-muted-foreground hover:text-primary transition-colors cursor-pointer" data-testid="admin-link">
              <BarChart3 className="w-4 h-4" />
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-1.5 h-1.5 rounded-full bg-gain animate-pulse-glow" />
            <span className="tabular-nums">Market Open</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left: Main Area */}
        <main className="flex-1 overflow-y-auto overscroll-contain p-4 md:p-6" data-testid="main-content">
          {/* Search */}
          <div className="max-w-2xl mx-auto mb-6 lg:mb-8">
            <StockSearch onSelect={handleSelect} />
          </div>

          {/* Dashboard or Market Overview */}
          {selectedTicker ? (
            <StockDashboard ticker={selectedTicker} />
          ) : (
            <div className="max-w-4xl mx-auto">
              <WelcomeHero onSelect={handleSelect} />
              <MarketOverview onSelect={handleSelect} />
            </div>
          )}
        </main>

        {/* Right: Watchlist Sidebar */}
        <aside className="w-full lg:w-72 xl:w-80 border-t lg:border-t-0 lg:border-l border-border/50 overflow-y-auto overscroll-contain shrink-0 bg-card/30" data-testid="sidebar">
          <Watchlist onSelect={handleSelect} />
        </aside>
      </div>
    </div>
  );
}

function WelcomeHero({ onSelect }: { onSelect: (ticker: string) => void }) {
  const quickTickers = [
    { ticker: "AAPL", label: "Apple" },
    { ticker: "TSLA", label: "Tesla" },
    { ticker: "NVDA", label: "NVIDIA" },
    { ticker: "MSFT", label: "Microsoft" },
    { ticker: "GOOGL", label: "Alphabet" },
  ];

  return (
    <div className="text-center mb-8" data-testid="welcome-hero">
      <div className="w-16 h-16 mb-4 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center pulse-glow-box">
        <svg width="32" height="32" viewBox="0 0 40 40" fill="none" className="text-primary">
          <path d="M4 30L14 18L20 23L30 10L36 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 10L36 10L36 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="font-display text-xl font-bold text-foreground mb-2">
        Search for a stock
      </h2>
      <p className="text-sm text-muted-foreground max-w-md mx-auto mb-5">
        Enter a ticker to view real-time prices, technical indicators, fundamental analysis, and our Verdikt Score.
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {quickTickers.map(({ ticker, label }) => (
          <button
            key={ticker}
            onClick={() => onSelect(ticker)}
            className="group px-4 py-2 rounded-lg bg-surface-elevated border border-border/50 text-sm font-mono font-medium text-foreground hover:bg-surface-hover hover:border-primary/30 transition-all duration-200 card-hover"
            data-testid={`quick-ticker-${ticker}`}
          >
            <span className="group-hover:text-primary transition-colors">{ticker}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
