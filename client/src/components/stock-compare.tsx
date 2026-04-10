import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Search, X, ArrowLeftRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface CompareResult {
  ticker: string;
  name: string;
  price: number;
  marketCap: number;
  peRatio: number;
  eps: number;
  dividendYield: number;
  beta: number;
  rsi: number;
  macdSignal: string;
  score: number;
}

interface Props {
  currentTicker: string;
}

export function StockCompare({ currentTicker }: Props) {
  const [compareTicker, setCompareTicker] = useState("");
  const [activeCompare, setActiveCompare] = useState<string | null>(null);
  const [showInput, setShowInput] = useState(false);

  const { data: results, isLoading } = useQuery<CompareResult[]>({
    queryKey: ["/api/compare", currentTicker, activeCompare],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/compare?tickers=${currentTicker},${activeCompare}`);
      return res.json();
    },
    enabled: !!activeCompare,
    staleTime: 60000,
  });

  function handleCompare() {
    const ticker = compareTicker.trim().toUpperCase();
    if (ticker && ticker !== currentTicker) {
      setActiveCompare(ticker);
      setShowInput(false);
    }
  }

  if (!showInput && !activeCompare) {
    return (
      <button
        onClick={() => setShowInput(true)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border/40 hover:border-primary/30 transition-all duration-200 text-sm text-muted-foreground hover:text-foreground group card-hover"
        data-testid="compare-button"
      >
        <ArrowLeftRight className="w-4 h-4 group-hover:text-primary transition-colors" />
        <span>Compare with another stock</span>
      </button>
    );
  }

  if (showInput && !activeCompare) {
    return (
      <div className="rounded-xl bg-card border border-border/40 p-4" data-testid="compare-input-container">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              value={compareTicker}
              onChange={(e) => setCompareTicker(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleCompare()}
              placeholder="Enter ticker (e.g., MSFT)"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-background border border-border/50 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40"
              autoFocus
              data-testid="compare-ticker-input"
            />
          </div>
          <button
            onClick={handleCompare}
            className="px-4 h-9 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            data-testid="compare-submit"
          >
            Compare
          </button>
          <button
            onClick={() => { setShowInput(false); setCompareTicker(""); }}
            className="p-2 rounded-lg hover:bg-muted/40 text-muted-foreground"
            data-testid="compare-cancel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <Skeleton className="h-64 rounded-xl" />;
  }

  if (!results || results.length < 2) return null;

  const [stockA, stockB] = results;

  const metrics: { label: string; key: keyof CompareResult; format: (v: any) => string; higherIsBetter: boolean }[] = [
    { label: "Price", key: "price", format: (v: number) => `$${v.toFixed(2)}`, higherIsBetter: true },
    { label: "Market Cap", key: "marketCap", format: (v: number) => formatMarketCap(v), higherIsBetter: true },
    { label: "P/E Ratio", key: "peRatio", format: (v: number) => v.toFixed(2), higherIsBetter: false },
    { label: "EPS", key: "eps", format: (v: number) => `$${v.toFixed(2)}`, higherIsBetter: true },
    { label: "Div. Yield", key: "dividendYield", format: (v: number) => v > 0 ? `${v.toFixed(2)}%` : "—", higherIsBetter: true },
    { label: "Beta", key: "beta", format: (v: number) => v.toFixed(2), higherIsBetter: false },
    { label: "RSI", key: "rsi", format: (v: number) => v.toFixed(1), higherIsBetter: true },
    { label: "MACD Signal", key: "macdSignal", format: (v: string) => v.charAt(0).toUpperCase() + v.slice(1), higherIsBetter: true },
    { label: "Verdikt Score", key: "score", format: (v: number) => `${v}/10`, higherIsBetter: true },
  ];

  return (
    <div className="rounded-xl bg-card border border-border/40 p-4 md:p-5" data-testid="stock-compare">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Stock Comparison</h3>
        </div>
        <button
          onClick={() => { setActiveCompare(null); setCompareTicker(""); setShowInput(false); }}
          className="p-1.5 rounded-lg hover:bg-muted/40 text-muted-foreground"
          data-testid="compare-close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full" data-testid="compare-table">
          <thead>
            <tr className="border-b border-border/30">
              <th className="text-left text-xs text-muted-foreground py-2 pr-4">Metric</th>
              <th className="text-right text-xs font-mono font-semibold text-primary py-2 px-2">{stockA.ticker}</th>
              <th className="text-right text-xs font-mono font-semibold text-primary py-2 pl-2">{stockB.ticker}</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric) => {
              const valA = stockA[metric.key];
              const valB = stockB[metric.key];

              let aWins = false;
              let bWins = false;

              if (metric.key === "macdSignal") {
                const signalRank = { bullish: 3, neutral: 2, bearish: 1 };
                const rankA = (signalRank as any)[valA as string] || 2;
                const rankB = (signalRank as any)[valB as string] || 2;
                aWins = rankA > rankB;
                bWins = rankB > rankA;
              } else {
                const numA = valA as number;
                const numB = valB as number;
                if (metric.higherIsBetter) {
                  aWins = numA > numB;
                  bWins = numB > numA;
                } else {
                  aWins = numA < numB && numA > 0;
                  bWins = numB < numA && numB > 0;
                }
              }

              return (
                <tr key={metric.key} className="border-b border-border/10">
                  <td className="text-xs text-muted-foreground py-2.5 pr-4">{metric.label}</td>
                  <td className={`text-right font-mono text-xs tabular-nums py-2.5 px-2 ${aWins ? "text-gain font-semibold" : "text-foreground"}`}>
                    {metric.format(valA)}
                  </td>
                  <td className={`text-right font-mono text-xs tabular-nums py-2.5 pl-2 ${bWins ? "text-gain font-semibold" : "text-foreground"}`}>
                    {metric.format(valB)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatMarketCap(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${value.toLocaleString()}`;
}
