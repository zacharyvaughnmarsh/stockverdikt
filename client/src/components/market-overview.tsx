import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { MarketIndex, SectorPerformance } from "@shared/schema";
import { TrendingUp, TrendingDown, BarChart3, Flame, Snowflake } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function MarketOverview({ onSelect }: { onSelect: (ticker: string) => void }) {
  return (
    <div className="space-y-5" data-testid="market-overview">
      <IndicesBar />
      <SectorHeatmap />
      <Movers onSelect={onSelect} />
    </div>
  );
}

function IndicesBar() {
  const { data: indices, isLoading } = useQuery<MarketIndex[]>({
    queryKey: ["/api/market/indices"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/market/indices");
      return res.json();
    },
    staleTime: 120000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" data-testid="indices-bar">
      {indices?.map((idx) => {
        const isPositive = idx.change >= 0;
        return (
          <div
            key={idx.symbol}
            className="rounded-xl bg-card border border-border/30 p-4 hover:border-primary/20 transition-all duration-200 group card-hover"
            data-testid={`index-${idx.symbol}`}
          >
            <div className="text-xs text-muted-foreground mb-1">{idx.name}</div>
            <div className="font-mono text-lg font-bold text-foreground tabular-nums">
              {idx.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={`flex items-center gap-1 mt-1 ${isPositive ? "text-gain" : "text-loss"}`}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span className="font-mono text-xs font-medium tabular-nums">
                {isPositive ? "+" : ""}{idx.change.toFixed(2)} ({isPositive ? "+" : ""}{idx.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SectorHeatmap() {
  const { data: sectors, isLoading } = useQuery<SectorPerformance[]>({
    queryKey: ["/api/market/sectors"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/market/sectors");
      return res.json();
    },
    staleTime: 120000,
  });

  if (isLoading) {
    return <Skeleton className="h-40 rounded-xl" />;
  }

  if (!sectors?.length) return null;

  // Sort by market cap for visual layout
  const sorted = [...sectors].sort((a, b) => b.marketCap - a.marketCap);
  const totalWeight = sorted.reduce((s, sec) => s + sec.marketCap, 0);

  return (
    <div className="rounded-xl bg-card border border-border/30 p-4" data-testid="sector-heatmap">
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Sector Performance</h3>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {sorted.map((sector) => {
          const weight = (sector.marketCap / totalWeight) * 100;
          const isPositive = sector.changePercent >= 0;
          const intensity = Math.min(1, Math.abs(sector.changePercent) / 2.5);
          const bg = isPositive
            ? `rgba(34, 197, 94, ${0.1 + intensity * 0.35})`
            : `rgba(239, 68, 68, ${0.1 + intensity * 0.35})`;
          const border = isPositive
            ? `rgba(34, 197, 94, ${0.15 + intensity * 0.25})`
            : `rgba(239, 68, 68, ${0.15 + intensity * 0.25})`;

          return (
            <div
              key={sector.name}
              className="rounded-lg px-3 py-2 text-center transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: bg,
                border: `1px solid ${border}`,
                flexBasis: `${Math.max(weight * 2.2, 18)}%`,
                flexGrow: 1,
                minWidth: "80px",
              }}
              data-testid={`sector-${sector.name.toLowerCase().replace(/[\s.]/g, '-')}`}
            >
              <div className="text-[10px] text-foreground/70 truncate">{sector.name}</div>
              <div className={`font-mono text-xs font-bold tabular-nums ${isPositive ? "text-gain" : "text-loss"}`}>
                {isPositive ? "+" : ""}{sector.changePercent.toFixed(2)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Movers({ onSelect }: { onSelect: (ticker: string) => void }) {
  const { data: movers, isLoading } = useQuery<{
    gainers: { ticker: string; name: string; price: number; changePercent: number }[];
    losers: { ticker: string; name: string; price: number; changePercent: number }[];
  }>({
    queryKey: ["/api/market/movers"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/market/movers");
      return res.json();
    },
    staleTime: 120000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="market-movers">
      {/* Top Gainers */}
      <div className="rounded-xl bg-card border border-border/30 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Flame className="w-4 h-4 text-gain" />
          <h3 className="text-sm font-semibold text-foreground">Top Gainers</h3>
        </div>
        <div className="space-y-1.5">
          {movers?.gainers.map((stock) => (
            <button
              key={stock.ticker}
              onClick={() => onSelect(stock.ticker)}
              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-surface-hover transition-colors text-left"
              data-testid={`gainer-${stock.ticker}`}
            >
              <div>
                <span className="font-mono text-xs font-semibold text-foreground">{stock.ticker}</span>
                <span className="text-[10px] text-muted-foreground ml-2 hidden sm:inline">{stock.name}</span>
              </div>
              <span className="font-mono text-xs font-bold text-gain tabular-nums">
                +{stock.changePercent.toFixed(2)}%
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Top Losers */}
      <div className="rounded-xl bg-card border border-border/30 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Snowflake className="w-4 h-4 text-loss" />
          <h3 className="text-sm font-semibold text-foreground">Top Losers</h3>
        </div>
        <div className="space-y-1.5">
          {movers?.losers.map((stock) => (
            <button
              key={stock.ticker}
              onClick={() => onSelect(stock.ticker)}
              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-surface-hover transition-colors text-left"
              data-testid={`loser-${stock.ticker}`}
            >
              <div>
                <span className="font-mono text-xs font-semibold text-foreground">{stock.ticker}</span>
                <span className="text-[10px] text-muted-foreground ml-2 hidden sm:inline">{stock.name}</span>
              </div>
              <span className="font-mono text-xs font-bold text-loss tabular-nums">
                {stock.changePercent.toFixed(2)}%
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
