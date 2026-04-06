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
