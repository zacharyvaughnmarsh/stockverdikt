import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { StockQuote } from "@shared/schema";
import { TrendingUp, TrendingDown, Flame } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function PopularStocks({ onSelect }: { onSelect: (ticker: string) => void }) {
  const { data: stocks, isLoading } = useQuery<StockQuote[]>({
    queryKey: ["/api/popular"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/popular");
      return res.json();
    },
    staleTime: 120000,
  });

  return (
    <div className="p-4" data-testid="popular-stocks">
      <div className="flex items-center gap-2 mb-4">
        <Flame className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Popular Stocks</h3>
      </div>

      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))
        ) : (
          stocks?.map((stock) => (
            <StockMiniCard key={stock.ticker} stock={stock} onClick={() => onSelect(stock.ticker)} />
          ))
        )}
      </div>
    </div>
  );
}

function StockMiniCard({ stock, onClick }: { stock: StockQuote; onClick: () => void }) {
  const isPositive = stock.change >= 0;

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-3 rounded-lg bg-background/40 border border-border/20 hover:bg-surface-hover hover:border-primary/20 transition-all duration-200 text-left group"
      data-testid={`popular-stock-${stock.ticker}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            {stock.ticker}
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground truncate block max-w-[120px]">
          {stock.name}
        </span>
      </div>
      <div className="text-right shrink-0 ml-2">
        <div className="font-mono text-sm font-semibold text-foreground tabular-nums">
          ${stock.price.toFixed(2)}
        </div>
        <div className={`flex items-center justify-end gap-0.5 ${isPositive ? "text-gain" : "text-loss"}`}>
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span className="font-mono text-[11px] font-medium tabular-nums">
            {isPositive ? "+" : ""}{stock.changePercent.toFixed(2)}%
          </span>
        </div>
      </div>
    </button>
  );
}
