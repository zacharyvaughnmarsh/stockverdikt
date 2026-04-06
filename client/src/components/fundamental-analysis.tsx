import type { FundamentalAnalysis as FundType } from "@shared/schema";
import { PieChart, BarChart3, TrendingUp, DollarSign, Percent } from "lucide-react";

export function FundamentalAnalysis({ fundamental }: { fundamental: FundType }) {
  return (
    <div className="rounded-xl bg-card border border-border/40 p-4 md:p-5" data-testid="fundamental-analysis">
      <div className="flex items-center gap-2 mb-4">
        <PieChart className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Fundamental Analysis</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* P/E Ratio */}
        <FundCard
          icon={<BarChart3 className="w-3.5 h-3.5" />}
          label="P/E Ratio"
          value={fundamental.peRatio.value.toFixed(2)}
          signal={fundamental.peRatio.signal}
          detail={`Industry avg: ${fundamental.peRatio.industryAvg.toFixed(1)}`}
        >
          <ComparisonBar
            value={fundamental.peRatio.value}
            benchmark={fundamental.peRatio.industryAvg}
            label="vs Industry"
            inverted
          />
        </FundCard>

        {/* Debt-to-Equity */}
        <FundCard
          icon={<Percent className="w-3.5 h-3.5" />}
          label="Debt/Equity"
          value={fundamental.debtToEquity.value.toFixed(2)}
          signal={fundamental.debtToEquity.signal}
          detail={fundamental.debtToEquity.value < 0.5 ? "Low leverage" : fundamental.debtToEquity.value > 1.5 ? "High leverage" : "Moderate leverage"}
        >
          <RatioBar value={fundamental.debtToEquity.value} max={3} thresholds={[0.5, 1.5]} />
        </FundCard>

        {/* ROE */}
        <FundCard
          icon={<TrendingUp className="w-3.5 h-3.5" />}
          label="Return on Equity"
          value={`${fundamental.roe.value.toFixed(1)}%`}
          signal={fundamental.roe.signal}
          detail={fundamental.roe.value > 20 ? "Strong profitability" : fundamental.roe.value < 10 ? "Weak profitability" : "Average profitability"}
        >
          <RatioBar value={fundamental.roe.value} max={40} thresholds={[10, 20]} inverted />
        </FundCard>

        {/* Price-to-Book */}
        <FundCard
          icon={<DollarSign className="w-3.5 h-3.5" />}
          label="Price/Book"
          value={fundamental.priceToBook.value.toFixed(2)}
          signal={fundamental.priceToBook.signal}
          detail={fundamental.priceToBook.value < 3 ? "Potentially undervalued" : fundamental.priceToBook.value > 6 ? "Potentially overvalued" : "Fair value range"}
        >
          <RatioBar value={fundamental.priceToBook.value} max={10} thresholds={[3, 6]} />
        </FundCard>

        {/* EPS Trend */}
        <FundCard
          icon={<BarChart3 className="w-3.5 h-3.5" />}
          label="EPS Trend"
          value={`$${fundamental.epsTrend.current.toFixed(2)}`}
          signal={fundamental.epsTrend.signal}
          detail={`Previous: $${fundamental.epsTrend.previous.toFixed(2)}`}
        >
          <EPSTrend current={fundamental.epsTrend.current} previous={fundamental.epsTrend.previous} />
        </FundCard>
      </div>
    </div>
  );
}

function FundCard({
  icon,
  label,
  value,
  signal,
  detail,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  signal: string;
  detail: string;
  children: React.ReactNode;
}) {
  const signalColor = signal === "bullish" ? "text-gain" : signal === "bearish" ? "text-loss" : "text-muted-foreground";

  return (
    <div className="rounded-lg bg-background/50 border border-border/20 p-3" data-testid={`fund-${label.toLowerCase().replace(/[\s/]/g, '-')}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">{icon}</span>
          <span className="text-xs font-medium text-foreground">{label}</span>
        </div>
        <span className={`text-[10px] font-medium capitalize ${signalColor}`}>
          {signal}
        </span>
      </div>
      <div className="flex items-baseline gap-2 mb-2">
        <span className="font-mono text-base font-bold text-foreground tabular-nums">{value}</span>
        <span className="text-[10px] text-muted-foreground">{detail}</span>
      </div>
      {children}
    </div>
  );
}

function ComparisonBar({ value, benchmark, label, inverted = false }: {
  value: number; benchmark: number; label: string; inverted?: boolean;
}) {
  const ratio = value / benchmark;
  const width = Math.min(100, (value / (benchmark * 2)) * 100);
  const benchWidth = 50;
  const isGood = inverted ? ratio < 1 : ratio > 1;

  return (
    <div>
      <div className="relative h-1.5 rounded-full bg-muted/20 overflow-hidden">
        <div
          className={`absolute h-full rounded-full transition-all duration-500 ${isGood ? "bg-gain/60" : "bg-loss/60"}`}
          style={{ width: `${width}%` }}
        />
        <div className="absolute h-full w-px bg-muted-foreground/30" style={{ left: `${benchWidth}%` }} />
      </div>
    </div>
  );
}

function RatioBar({ value, max, thresholds, inverted = false }: {
  value: number; max: number; thresholds: [number, number]; inverted?: boolean;
}) {
  const width = Math.min(100, (value / max) * 100);
  const isLow = value < thresholds[0];
  const isHigh = value > thresholds[1];
  const color = inverted
    ? isHigh ? "bg-gain/60" : isLow ? "bg-loss/60" : "bg-primary/40"
    : isLow ? "bg-gain/60" : isHigh ? "bg-loss/60" : "bg-primary/40";

  return (
    <div className="relative h-1.5 rounded-full bg-muted/20 overflow-hidden">
      <div
        className={`absolute h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

function EPSTrend({ current, previous }: { current: number; previous: number }) {
  const growth = previous > 0 ? ((current - previous) / previous) * 100 : 0;
  const isPositive = growth >= 0;

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 flex items-end gap-1 h-5">
        <div className="flex-1 bg-muted/30 rounded-sm" style={{ height: `${Math.min(100, (previous / Math.max(current, previous)) * 100)}%` }} />
        <div className={`flex-1 rounded-sm ${isPositive ? "bg-gain/50" : "bg-loss/50"}`} style={{ height: "100%" }} />
      </div>
      <span className={`font-mono text-[10px] tabular-nums font-medium ${isPositive ? "text-gain" : "text-loss"}`}>
        {isPositive ? "+" : ""}{growth.toFixed(1)}%
      </span>
    </div>
  );
}
