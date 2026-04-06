import type { AnalysisVerdict } from "@shared/schema";
import { AlertTriangle, TrendingUp, TrendingDown, Minus, Shield } from "lucide-react";

export function SignalVerdict({ analysis }: { analysis: AnalysisVerdict }) {
  const { score, recommendation, signals } = analysis;

  return (
    <div className="rounded-xl bg-card border border-border/40 p-4 md:p-5" data-testid="signal-verdict">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">AI Analysis Verdict</h3>
      </div>

      {/* Signal Meter */}
      <div className="mb-5">
        <SignalMeter score={score} recommendation={recommendation} />
      </div>

      {/* Signals List */}
      <div className="space-y-2.5">
        {signals.map((sig) => (
          <div
            key={sig.name}
            className="flex items-start gap-3 text-sm"
            data-testid={`signal-${sig.name.toLowerCase().replace(/\s/g, '-')}`}
          >
            <div className="mt-0.5">
              <SignalBadge signal={sig.signal} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">{sig.name}</span>
                <span className="text-xs text-muted-foreground">({sig.weight}%)</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{sig.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="mt-4 pt-3 border-t border-border/30 flex items-start gap-2">
        <AlertTriangle className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          This analysis is for educational purposes only. Not financial advice. 
          Always conduct your own research before making investment decisions.
        </p>
      </div>
    </div>
  );
}

function SignalMeter({ score, recommendation }: { score: number; recommendation: string }) {
  // Map -100..100 to 0..100 for meter position
  const position = ((score + 100) / 200) * 100;

  const colorForRec = (rec: string) => {
    switch (rec) {
      case "Strong Buy": return "text-gain";
      case "Buy": return "text-gain";
      case "Strong Sell": return "text-loss";
      case "Sell": return "text-loss";
      default: return "text-muted-foreground";
    }
  };

  return (
    <div data-testid="signal-meter">
      {/* Recommendation label */}
      <div className="flex items-center justify-between mb-3">
        <span className={`font-display text-lg font-bold ${colorForRec(recommendation)}`} data-testid="recommendation">
          {recommendation}
        </span>
        <span className="font-mono text-sm tabular-nums text-muted-foreground" data-testid="signal-score">
          Score: {score}
        </span>
      </div>

      {/* Gauge bar */}
      <div className="relative h-2.5 rounded-full overflow-hidden bg-muted/40">
        {/* Gradient background */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "linear-gradient(to right, #ef4444 0%, #ef4444 20%, #f97316 30%, #6b7280 45%, #6b7280 55%, #22c55e 70%, #22c55e 100%)",
          }}
        />
        {/* Position indicator */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-foreground border-2 border-background shadow-md transition-all duration-500 ease-out"
          style={{ left: `calc(${Math.max(2, Math.min(98, position))}% - 8px)` }}
        />
      </div>

      {/* Scale labels */}
      <div className="flex justify-between mt-1.5">
        <span className="text-[10px] text-loss font-medium">Strong Sell</span>
        <span className="text-[10px] text-muted-foreground">Neutral</span>
        <span className="text-[10px] text-gain font-medium">Strong Buy</span>
      </div>
    </div>
  );
}

function SignalBadge({ signal }: { signal: string }) {
  switch (signal) {
    case "bullish":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gain/10 text-gain text-xs font-medium">
          <TrendingUp className="w-3 h-3" /> Bullish
        </span>
      );
    case "bearish":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-loss/10 text-loss text-xs font-medium">
          <TrendingDown className="w-3 h-3" /> Bearish
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted/40 text-muted-foreground text-xs font-medium">
          <Minus className="w-3 h-3" /> Neutral
        </span>
      );
  }
}
