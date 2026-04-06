import type { TechnicalIndicators } from "@shared/schema";
import { Activity, BarChart3, TrendingUp, Waves } from "lucide-react";

export function TechnicalAnalysis({ technical }: { technical: TechnicalIndicators }) {
  return (
    <div className="rounded-xl bg-card border border-border/40 p-4 md:p-5" data-testid="technical-analysis">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Technical Analysis</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* RSI */}
        <div className="rounded-lg bg-background/50 border border-border/20 p-3" data-testid="indicator-rsi">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-foreground">RSI (14)</span>
            </div>
            <SignalDot signal={technical.rsi.signal} />
          </div>
          <RSIGauge value={technical.rsi.value} />
          <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">{technical.rsi.description}</p>
        </div>

        {/* MACD */}
        <div className="rounded-lg bg-background/50 border border-border/20 p-3" data-testid="indicator-macd">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-foreground">MACD</span>
            </div>
            <SignalDot signal={technical.macd.crossover} />
          </div>
          <div className="grid grid-cols-3 gap-2 mb-2">
            <MiniMetric label="MACD" value={technical.macd.value.toFixed(3)} />
            <MiniMetric label="Signal" value={technical.macd.signal.toFixed(3)} />
            <MiniMetric label="Histogram" value={technical.macd.histogram.toFixed(3)} positive={technical.macd.histogram > 0} />
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{technical.macd.description}</p>
        </div>

        {/* Moving Averages */}
        <div className="rounded-lg bg-background/50 border border-border/20 p-3" data-testid="indicator-sma">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-foreground">Moving Averages</span>
            </div>
            <SignalDot signal={technical.sma.crossover} />
          </div>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <MiniMetric label="SMA 50" value={`$${technical.sma.sma50.toFixed(2)}`} />
            <MiniMetric label="SMA 200" value={`$${technical.sma.sma200.toFixed(2)}`} />
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{technical.sma.description}</p>
        </div>

        {/* Bollinger Bands */}
        <div className="rounded-lg bg-background/50 border border-border/20 p-3" data-testid="indicator-bb">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Waves className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-foreground">Bollinger Bands</span>
            </div>
            <SignalDot signal={technical.bollingerBands.position} />
          </div>
          <div className="grid grid-cols-3 gap-2 mb-2">
            <MiniMetric label="Upper" value={`$${technical.bollingerBands.upper.toFixed(2)}`} />
            <MiniMetric label="Middle" value={`$${technical.bollingerBands.middle.toFixed(2)}`} />
            <MiniMetric label="Lower" value={`$${technical.bollingerBands.lower.toFixed(2)}`} />
          </div>
          <BollingerVisual bb={technical.bollingerBands} />
          <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">{technical.bollingerBands.description}</p>
        </div>
      </div>
    </div>
  );
}

function RSIGauge({ value }: { value: number }) {
  const position = Math.max(0, Math.min(100, value));
  const color = value < 30 ? "#22c55e" : value > 70 ? "#ef4444" : "#00d4ff";

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="font-mono text-lg font-bold tabular-nums" style={{ color }}>
          {value.toFixed(1)}
        </span>
        <span className="text-[10px] text-muted-foreground">/ 100</span>
      </div>
      <div className="relative h-1.5 rounded-full bg-muted/30 overflow-hidden">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "linear-gradient(to right, #22c55e 0%, #22c55e 30%, #00d4ff 40%, #00d4ff 60%, #ef4444 70%, #ef4444 100%)",
            opacity: 0.3,
          }}
        />
        <div
          className="absolute top-0 h-full rounded-full transition-all duration-500"
          style={{ width: `${position}%`, background: color }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[9px] text-gain">Oversold</span>
        <span className="text-[9px] text-muted-foreground">30</span>
        <span className="text-[9px] text-muted-foreground">70</span>
        <span className="text-[9px] text-loss">Overbought</span>
      </div>
    </div>
  );
}

function BollingerVisual({ bb }: { bb: { upper: number; middle: number; lower: number; position: string } }) {
  const range = bb.upper - bb.lower;
  if (range <= 0) return null;

  const posLabel = bb.position === "bullish" ? "Near Lower" : bb.position === "bearish" ? "Near Upper" : "Middle";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 relative h-3 rounded-full overflow-hidden bg-muted/20">
        {/* Band visualization */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-gain/20 via-primary/10 to-loss/20" />
        <div
          className="absolute top-0 h-full w-1.5 rounded-full bg-primary"
          style={{
            left: `${bb.position === "bullish" ? 15 : bb.position === "bearish" ? 82 : 48}%`,
            transition: "left 500ms ease",
          }}
        />
      </div>
      <span className="text-[10px] text-muted-foreground shrink-0">{posLabel}</span>
    </div>
  );
}

function MiniMetric({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div>
      <span className="text-[10px] text-muted-foreground block">{label}</span>
      <span className={`font-mono text-xs font-medium tabular-nums ${
        positive === true ? "text-gain" : positive === false ? "text-loss" : "text-foreground"
      }`}>
        {value}
      </span>
    </div>
  );
}

function SignalDot({ signal }: { signal: string }) {
  const color = signal === "bullish" ? "bg-gain" : signal === "bearish" ? "bg-loss" : "bg-muted-foreground";
  const label = signal === "bullish" ? "Bullish" : signal === "bearish" ? "Bearish" : "Neutral";
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-1.5 h-1.5 rounded-full ${color}`} />
      <span className={`text-[10px] font-medium ${
        signal === "bullish" ? "text-gain" : signal === "bearish" ? "text-loss" : "text-muted-foreground"
      }`}>
        {label}
      </span>
    </div>
  );
}
