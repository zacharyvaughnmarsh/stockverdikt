import { useEffect, useState } from "react";
import type { AnalysisVerdict } from "@shared/schema";

interface Props {
  analysis: AnalysisVerdict;
}

function rawScoreTo10(rawScore: number): number {
  // Map -100..100 to 1..10
  return Math.max(1, Math.min(10, Math.round(((rawScore + 100) / 200) * 9 + 1)));
}

function getScoreConfig(score: number) {
  if (score <= 3) return { label: "Strong Sell", color: "#ef4444", glowColor: "rgba(239, 68, 68, 0.4)" };
  if (score <= 5) return { label: "Sell / Weak", color: "#f97316", glowColor: "rgba(249, 115, 22, 0.4)" };
  if (score === 6) return { label: "Neutral", color: "#eab308", glowColor: "rgba(234, 179, 8, 0.3)" };
  if (score <= 8) return { label: "Buy", color: "#22c55e", glowColor: "rgba(34, 197, 94, 0.4)" };
  return { label: "Strong Buy", color: "#00d4ff", glowColor: "rgba(0, 212, 255, 0.5)" };
}

export function PulseScore({ analysis }: Props) {
  const score = rawScoreTo10(analysis.score);
  const config = getScoreConfig(score);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [animatedArc, setAnimatedArc] = useState(0);

  // Animated counting effect
  useEffect(() => {
    setAnimatedScore(0);
    setAnimatedArc(0);
    const duration = 1200;
    const start = performance.now();

    function animate(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * score));
      setAnimatedArc(eased * (score / 10));
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, [score]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const arcLength = animatedArc * circumference * 0.75; // 270 degree arc
  const strokeDashoffset = circumference * 0.75 - arcLength;

  return (
    <div
      className="rounded-xl bg-card border border-border/40 p-5 flex flex-col sm:flex-row items-center gap-5"
      data-testid="pulse-score"
    >
      {/* Circular Gauge */}
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-[135deg]">
          {/* Background arc */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="hsl(240, 12%, 16%)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          />
          {/* Score arc */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={config.color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference - arcLength}`}
            style={{
              filter: `drop-shadow(0 0 8px ${config.glowColor})`,
              transition: "stroke 0.3s",
            }}
          />
        </svg>
        {/* Score number in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-mono text-4xl font-bold tabular-nums"
            style={{ color: config.color, textShadow: `0 0 20px ${config.glowColor}` }}
            data-testid="pulse-score-value"
          >
            {animatedScore}
          </span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">/ 10</span>
        </div>
      </div>

      {/* Score Details */}
      <div className="flex-1 text-center sm:text-left">
        <div className="text-[11px] text-muted-foreground uppercase tracking-widest mb-1">
          Verdikt Score
        </div>
        <div
          className="font-display text-lg font-bold mb-2"
          style={{ color: config.color }}
          data-testid="pulse-score-label"
        >
          {config.label}
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
          Combined analysis of {analysis.signals.length} technical &amp; fundamental signals.
          {score >= 7
            ? " Signals indicate positive momentum and strong fundamentals."
            : score <= 4
            ? " Signals suggest caution — multiple indicators show weakness."
            : " Signals are mixed — consider waiting for clearer direction."}
        </p>
        {/* Mini signal indicators */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {analysis.signals.map((sig) => (
            <span
              key={sig.name}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${
                sig.signal === "bullish"
                  ? "bg-gain/10 text-gain"
                  : sig.signal === "bearish"
                  ? "bg-loss/10 text-loss"
                  : "bg-muted/40 text-muted-foreground"
              }`}
              data-testid={`pulse-signal-${sig.name.toLowerCase().replace(/\s/g, '-')}`}
            >
              <span className={`w-1 h-1 rounded-full ${
                sig.signal === "bullish" ? "bg-gain" : sig.signal === "bearish" ? "bg-loss" : "bg-muted-foreground"
              }`} />
              {sig.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
