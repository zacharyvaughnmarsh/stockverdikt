import { useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import type { StockHistory } from "@shared/schema";

interface Props {
  history: StockHistory;
  isPositive: boolean;
}

export function PriceChart({ history, isPositive }: Props) {
  const data = useMemo(() => {
    return history.timestamps.map((ts, i) => ({
      time: ts,
      price: history.prices[i],
      volume: history.volumes[i] || 0,
    })).filter(d => d.price > 0);
  }, [history]);

  const color = isPositive ? "#22c55e" : "#ef4444";
  const gradientId = `price-gradient-${isPositive ? "up" : "down"}`;

  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
        No data available
      </div>
    );
  }

  const prices = data.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const padding = (maxPrice - minPrice) * 0.05 || 1;

  return (
    <div className="h-[300px]" data-testid="price-chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="50%" stopColor={color} stopOpacity={0.1} />
              <stop offset="100%" stopColor={color} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            stroke="hsl(240, 15%, 14%)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="time"
            tickFormatter={(ts) => formatTime(ts)}
            tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 11, fontFamily: "var(--font-mono)" }}
            axisLine={false}
            tickLine={false}
            minTickGap={60}
          />
          <YAxis
            domain={[minPrice - padding, maxPrice + padding]}
            tickFormatter={(v) => `$${v.toFixed(0)}`}
            tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 11, fontFamily: "var(--font-mono)" }}
            axisLine={false}
            tickLine={false}
            width={55}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ stroke: "hsl(191, 100%, 50%)", strokeWidth: 1, strokeDasharray: "4 4" }}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: 5, fill: color, stroke: "hsl(240, 33%, 4%)", strokeWidth: 2 }}
            animationDuration={800}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.[0]) return null;
  const price = payload[0].value;
  const ts = label;

  return (
    <div className="rounded-lg bg-popover border border-border/60 px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground mb-1">{formatFullTime(ts)}</p>
      <p className="font-mono text-sm font-semibold text-foreground tabular-nums">
        ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  );
}

function formatTime(ts: number): string {
  const d = new Date(ts * 1000);
  const now = new Date();
  const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
  
  if (diffDays < 1) {
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  if (diffDays < 365) {
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

function formatFullTime(ts: number): string {
  const d = new Date(ts * 1000);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
