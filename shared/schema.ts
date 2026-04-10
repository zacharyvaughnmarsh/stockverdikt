import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Keep the users table from template (required by storage interface)
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Analytics events table
export const analyticsEvents = sqliteTable("analytics_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  eventType: text("event_type").notNull(), // 'page_view' | 'stock_search'
  ticker: text("ticker"),
  sessionId: text("session_id").notNull(),
  timestamp: integer("timestamp").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD for easy grouping
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({ id: true });
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;

// Watchlist table
export const watchlistItems = sqliteTable("watchlist_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ticker: text("ticker").notNull(),
  addedAt: integer("added_at").notNull(),
});

export const insertWatchlistItemSchema = createInsertSchema(watchlistItems).omit({ id: true });
export type InsertWatchlistItem = z.infer<typeof insertWatchlistItemSchema>;
export type WatchlistItem = typeof watchlistItems.$inferSelect;

// Stock-related types (not DB tables, just shared types)
export interface StockQuote {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  marketCap: number;
  peRatio: number;
  eps: number;
  week52High: number;
  week52Low: number;
  dividendYield: number;
  beta: number;
}

export interface StockHistory {
  timestamps: number[];
  prices: number[];
  volumes: number[];
}

export interface TechnicalIndicators {
  rsi: { value: number; signal: string; description: string };
  macd: { value: number; signal: number; histogram: number; crossover: string; description: string };
  sma: { sma50: number; sma200: number; crossover: string; description: string };
  bollingerBands: { upper: number; middle: number; lower: number; position: string; description: string };
}

export interface FundamentalAnalysis {
  peRatio: { value: number; industryAvg: number; signal: string };
  debtToEquity: { value: number; signal: string };
  roe: { value: number; signal: string };
  priceToBook: { value: number; signal: string };
  epsTrend: { current: number; previous: number; signal: string };
}

export interface AnalysisVerdict {
  score: number;
  recommendation: string;
  signals: { name: string; signal: string; weight: number; description: string }[];
  technical: TechnicalIndicators;
  fundamental: FundamentalAnalysis;
}

export interface MarketIndex {
  name: string;
  symbol: string;
  value: number;
  change: number;
  changePercent: number;
}

export interface SectorPerformance {
  name: string;
  changePercent: number;
  marketCap: number; // relative weight
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  url: string;
  category: string;
}

export interface AnalyticsSummary {
  totalVisitors: number;
  todayVisitors: number;
  weekVisitors: number;
  totalSearches: number;
  topTickers: { ticker: string; count: number }[];
  searchesByDay: { date: string; count: number }[];
  visitorsByDay: { date: string; count: number }[];
}
