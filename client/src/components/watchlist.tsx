import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { StockQuote, WatchlistItem } from "@shared/schema";
import { TrendingUp, TrendingDown, Flame, Plus, X, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const DEFAULT_TICKERS = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META"];

function MiniSparkline({ ticker }: { ticker: string }) {
  const { data } = useQuery<{ prices: number[] }>({
    queryKey: ["/api/sparkline", ticker],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/sparkline/${ticker}`);
      return res.json();
    },
    staleTime: 300000,
  });

  if (!data?.prices?.length) return <div className="w-12 h-6" />;

  const prices = data.prices;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const isUp = prices[prices.length - 1] >= prices[0];

  const width = 48;
  const height = 24;
  const points = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * width;
    const y = height - ((p - min) / range) * height;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="shrink-0">
      <polyline
        points={points}
        fill="none"
        stroke={isUp ? "#22c55e" : "#ef4444"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Watchlist({ onSelect }: { onSelect: (ticker: string) => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [addTicker, setAddTicker] = useState("");

  const { data: watchlistItems } = useQuery<WatchlistItem[]>({
    queryKey: ["/api/watchlist"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/watchlist");
      return res.json();
    },
    staleTime: 60000,
  });

  // Use popular stocks data for prices
  const { data: popularStocks, isLoading: popularLoading } = useQuery<StockQuote[]>({
    queryKey: ["/api/popular"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/popular");
      return res.json();
    },
    staleTime: 120000,
  });

  const addMutation = useMutation({
    mutationFn: async (ticker: string) => {
      await apiRequest("POST", "/api/watchlist", { ticker });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/watchlist/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
    },
  });

  function handleAdd() {
    const ticker = addTicker.trim().toUpperCase();
    if (ticker) {
      addMutation.mutate(ticker);
      setAddTicker("");
      setShowAdd(false);
    }
  }

  // Combine watchlist items with defaults, use popular quotes for price display
  const customTickers = watchlistItems?.map(w => w.ticker) || [];
  const displayTickers = customTickers.length > 0
    ? [...new Set([...customTickers, ...DEFAULT_TICKERS])]
    : DEFAULT_TICKERS;

  // Map of popular stock data by ticker
  const stockMap = new Map<string, StockQuote>();
  popularStocks?.forEach(s => stockMap.set(s.ticker, s));

  return (
    <div className="p-4" data-testid="watchlist">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Watchlist</h3>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="p-1.5 rounded-lg hover:bg-muted/40 text-muted-foreground hover:text-primary transition-colors"
          data-testid="watchlist-add-button"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Add stock input */}
      {showAdd && (
        <div className="flex gap-1.5 mb-3" data-testid="watchlist-add-form">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
            <input
              type="text"
              value={addTicker}
              onChange={(e) => setAddTicker(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="Ticker..."
              className="w-full h-8 pl-7 pr-2 rounded-lg bg-background border border-border/50 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40"
              autoFocus
              data-testid="watchlist-ticker-input"
            />
          </div>
          <button
            onClick={handleAdd}
            className="px-3 h-8 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
            data-testid="watchlist-add-submit"
          >
            Add
          </button>
        </div>
      )}

      <div className="space-y-1.5">
        {popularLoading ? (
          Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))
        ) : (
          displayTickers.slice(0, 12).map((ticker) => {
            const stock = stockMap.get(ticker);
            const watchItem = watchlistItems?.find(w => w.ticker === ticker);
            const isCustom = !!watchItem;

            return (
              <div key={ticker} className="group relative">
                <button
                  onClick={() => onSelect(ticker)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg bg-background/40 border border-border/20 hover:bg-surface-hover hover:border-primary/20 transition-all duration-200 text-left"
                  data-testid={`watchlist-stock-${ticker}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                        {ticker}
                      </span>
                    </div>
                    {stock && (
                      <span className="text-[10px] text-muted-foreground truncate block max-w-[100px]">
                        {stock.name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <MiniSparkline ticker={ticker} />
                    <div className="text-right shrink-0">
                      {stock ? (
                        <>
                          <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
                            ${stock.price.toFixed(2)}
                          </div>
                          <div className={`flex items-center justify-end gap-0.5 ${stock.change >= 0 ? "text-gain" : "text-loss"}`}>
                            {stock.change >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                            <span className="font-mono text-[10px] font-medium tabular-nums">
                              {stock.change >= 0 ? "+" : ""}{stock.changePercent.toFixed(2)}%
                            </span>
                          </div>
                        </>
                      ) : (
                        <span className="font-mono text-xs text-muted-foreground">—</span>
                      )}
                    </div>
                  </div>
                </button>
                {/* Remove button for custom items */}
                {isCustom && (
                  <button
                    onClick={(e) => { e.stopPropagation(); removeMutation.mutate(watchItem.id); }}
                    className="absolute top-1 right-1 p-1 rounded-md bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                    data-testid={`watchlist-remove-${ticker}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
