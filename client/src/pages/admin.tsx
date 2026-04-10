import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { AnalyticsSummary } from "@shared/schema";
import { StockVerdiktLogo } from "@/components/logo";
import { BarChart3, Users, Search, TrendingUp, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from "recharts";
import { Link } from "wouter";

export default function AdminDashboard() {
  const { data: summary, isLoading } = useQuery<AnalyticsSummary>({
    queryKey: ["/api/analytics/summary"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/analytics/summary");
      return res.json();
    },
    staleTime: 30000,
  });

  return (
    <div className="min-h-screen bg-background p-4 md:p-8" data-testid="admin-dashboard">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/">
            <div className="p-2 rounded-lg hover:bg-muted/40 text-muted-foreground cursor-pointer">
              <ArrowLeft className="w-4 h-4" />
            </div>
          </Link>
          <StockVerdiktLogo size={28} />
          <div>
            <h1 className="font-display text-base font-bold text-foreground">StockVerdikt Analytics</h1>
            <p className="text-[11px] text-muted-foreground">Admin Dashboard</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : summary ? (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3" data-testid="analytics-kpis">
              <KPICard
                icon={<Users className="w-4 h-4" />}
                label="Total Visitors"
                value={summary.totalVisitors.toLocaleString()}
                color="text-primary"
              />
              <KPICard
                icon={<Users className="w-4 h-4" />}
                label="Today"
                value={summary.todayVisitors.toLocaleString()}
                color="text-gain"
              />
              <KPICard
                icon={<Users className="w-4 h-4" />}
                label="This Week"
                value={summary.weekVisitors.toLocaleString()}
                color="text-cyan"
              />
              <KPICard
                icon={<Search className="w-4 h-4" />}
                label="Total Searches"
                value={summary.totalSearches.toLocaleString()}
                color="text-chart-4"
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Daily Visitors */}
              <div className="rounded-xl bg-card border border-border/30 p-4" data-testid="visitors-chart">
                <h3 className="text-sm font-semibold text-foreground mb-3">Daily Visitors</h3>
                {summary.visitorsByDay.length > 0 ? (
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={summary.visitorsByDay}>
                        <CartesianGrid stroke="hsl(240, 15%, 14%)" strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 10, fontFamily: "var(--font-mono)" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 10, fontFamily: "var(--font-mono)" }}
                          axisLine={false}
                          tickLine={false}
                          width={30}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(240, 20%, 8%)",
                            border: "1px solid hsl(240, 15%, 14%)",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                          labelFormatter={(d) => new Date(d).toLocaleDateString()}
                        />
                        <Line type="monotone" dataKey="count" stroke="#00d4ff" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">
                    No visitor data yet
                  </div>
                )}
              </div>

              {/* Searches Over Time */}
              <div className="rounded-xl bg-card border border-border/30 p-4" data-testid="searches-chart">
                <h3 className="text-sm font-semibold text-foreground mb-3">Searches Over Time</h3>
                {summary.searchesByDay.length > 0 ? (
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={summary.searchesByDay}>
                        <CartesianGrid stroke="hsl(240, 15%, 14%)" strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 10, fontFamily: "var(--font-mono)" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 10, fontFamily: "var(--font-mono)" }}
                          axisLine={false}
                          tickLine={false}
                          width={30}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(240, 20%, 8%)",
                            border: "1px solid hsl(240, 15%, 14%)",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                          labelFormatter={(d) => new Date(d).toLocaleDateString()}
                        />
                        <Line type="monotone" dataKey="count" stroke="#22c55e" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">
                    No search data yet
                  </div>
                )}
              </div>
            </div>

            {/* Top Tickers */}
            <div className="rounded-xl bg-card border border-border/30 p-4" data-testid="top-tickers">
              <h3 className="text-sm font-semibold text-foreground mb-3">Most Searched Tickers</h3>
              {summary.topTickers.length > 0 ? (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.topTickers}>
                      <CartesianGrid stroke="hsl(240, 15%, 14%)" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="ticker"
                        tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 11, fontFamily: "var(--font-mono)" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "hsl(220, 8%, 55%)", fontSize: 10, fontFamily: "var(--font-mono)" }}
                        axisLine={false}
                        tickLine={false}
                        width={30}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "hsl(240, 20%, 8%)",
                          border: "1px solid hsl(240, 15%, 14%)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="count" fill="#00d4ff" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">
                  No search data yet. Search for stocks to see analytics.
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function KPICard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl bg-card border border-border/30 p-4 card-hover">
      <div className={`mb-2 ${color}`}>{icon}</div>
      <div className="font-mono text-xl font-bold text-foreground tabular-nums">{value}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}
