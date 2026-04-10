import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { StockQuote, StockHistory, AnalysisVerdict } from "@shared/schema";
import { PriceChart } from "@/components/price-chart";
import { TechnicalAnalysis } from "@/components/technical-analysis";
import { FundamentalAnalysis } from "@/components/fundamental-analysis";
import { SignalVerdict } from "@/components/signal-verdict";
import { PulseScore } from "@/components/pulse-score";
import { NewsFeed } from "@/components/news-feed";
import { StockCompare } from "@/components/stock-compare";
import { TrendingUp, TrendingDown, BarChart3, Activity, DollarSign, Hash } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const TIME_RANGES = [
  { label: "1D", value: "1d" },
  { label: "1W", value: "5d" },
  { label: "1M", value: "1mo" },
  { label: "3M", value: "3mo" },
  { label: "1Y", value: "1y" },
  { label: "5Y", value: "5y" },
];

export function StockDashboard({ ticker }: { ticker: string }) {
  const [range, setRange] = useState("1y");

  const { data: quote, isLoading: quoteLoading, error: quoteError } = useQuery<StockQuote>({
    queryKey: ["/api/stock", ticker],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/stock/${ticker}`);
      return res.json();
    },
    staleTime: 60000,
  });

  const { data: history, isLoading: historyLoading } = useQuery<StockHistory>({
    queryKey: ["/api/stock", ticker, "history", range],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/stock/${ticker}/history?range=${range}`);
      return res.json();
    },
    staleTime: 60000,
  });

  const { data: analysis, isLoading: analysisLoading } = useQuery<AnalysisVerdict>({
    queryKey: ["/api/stock", ticker, "analysis"],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/stock/${ticker}/analysis`);
      return res.json();
    },
    staleTime: 60000,
  });

  if (quoteError) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">Failed to load stock data for {ticker}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          data-testid="retry-button"
        >
          Retry
        </button>
      </div>
    );
  }

  const isPositive = (quote?.change ?? 0) >= 0;

  return (
    <div className="space-y-5 max-w-4xl mx-auto" data-testid="stock-dashboard">
      {/* Price Header */}
      {quoteLoading ? (
        <PriceHeaderSkeleton />
      ) : quote ? (
        <div className="flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-4 animate-fade-in" data-testid="price-header">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-sm font-semibold text-primary" data-testid="ticker-symbol">
                {quote.ticker}
              </span>
              <span className="text-sm text-muted-foreground truncate" data-testid="company-name">
                {quote.name}
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-3xl font-bold text-foreground tabular-nums" data-testid="current-price">
                ${quote.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <div className={`flex items-center gap-1 ${isPositive ? "text-gain" : "text-loss"}`}>
                {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span className="font-mono text-sm font-semibold tabular-nums" data-testid="price-change">
                  {isPositive ? "+" : ""}{quote.change.toFixed(2)} ({isPositive ? "+" : ""}{quote.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Verdikt Score */}
      {analysisLoading ? (
        <Skeleton className="h-40 w-full rounded-xl" />
      ) : analysis ? (
        <PulseScore analysis={analysis} />
      ) : null}

      {/* Price Chart */}
      <div className="rounded-xl bg-card border border-border/40 p-4 md:p-5 card-hover" data-testid="chart-container">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-semibold text-foreground">Price History</h3>
          <div className="flex gap-0.5 sm:gap-1 bg-muted/30 rounded-lg p-0.5">
            {TIME_RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => setRange(r.value)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  range === r.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`range-${r.value}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {historyLoading ? (
          <div className="h-[300px] flex items-center justify-center">
            <Skeleton className="w-full h-full rounded-lg" />
          </div>
        ) : history ? (
          <PriceChart history={history} isPositive={isPositive} />
        ) : null}
      </div>

      {/* Key Metrics */}
      {quoteLoading ? (
        <MetricsSkeleton />
      ) : quote ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3" data-testid="metrics-grid">
          <MetricCard icon={<DollarSign className="w-3.5 h-3.5" />} label="Market Cap" value={formatMarketCap(quote.marketCap)} />
          <MetricCard icon={<Hash className="w-3.5 h-3.5" />} label="P/E Ratio" value={quote.peRatio.toFixed(2)} />
          <MetricCard icon={<TrendingUp className="w-3.5 h-3.5" />} label="52W High" value={`$${quote.week52High.toFixed(2)}`} />
          <MetricCard icon={<TrendingDown className="w-3.5 h-3.5" />} label="52W Low" value={`$${quote.week52Low.toFixed(2)}`} />
          <MetricCard icon={<BarChart3 className="w-3.5 h-3.5" />} label="Volume" value={formatVolume(quote.volume)} />
          <MetricCard icon={<Activity className="w-3.5 h-3.5" />} label="EPS" value={`$${quote.eps.toFixed(2)}`} />
          <MetricCard icon={<DollarSign className="w-3.5 h-3.5" />} label="Div. Yield" value={quote.dividendYield > 0 ? `${quote.dividendYield.toFixed(2)}%` : "—"} />
          <MetricCard icon={<Activity className="w-3.5 h-3.5" />} label="Beta" value={quote.beta.toFixed(2)} />
        </div>
      ) : null}

      {/* Stock Comparison */}
      <StockCompare currentTicker={ticker} />

      {/* AI Analysis Verdict */}
      {analysisLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : analysis ? (
        <SignalVerdict analysis={analysis} />
      ) : null}

      {/* Technical Analysis */}
      {analysisLoading ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : analysis ? (
        <TechnicalAnalysis technical={analysis.technical} />
      ) : null}

      {/* Fundamental Analysis */}
      {analysisLoading ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : analysis ? (
        <FundamentalAnalysis fundamental={analysis.fundamental} />
      ) : null}

      {/* News Feed */}
      <NewsFeed />
    </div>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-card border border-border/30 p-3 card-hover" data-testid={`metric-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <span className="font-mono text-sm font-semibold text-foreground tabular-nums">{value}</span>
    </div>
  );
}

function PriceHeaderSkeleton() {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="h-9 w-40" />
    </div>
  );
}

function MetricsSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-16 rounded-lg" />
      ))}
    </div>
  );
}

function formatMarketCap(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${value.toLocaleString()}`;
}

function formatVolume(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toLocaleString();
}
