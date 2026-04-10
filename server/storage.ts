import { type User, type InsertUser, users, analyticsEvents, watchlistItems, type InsertAnalyticsEvent, type InsertWatchlistItem, type WatchlistItem, type AnalyticsSummary } from "@shared/schema";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, desc, sql } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite);

// Create tables if they don't exist
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS analytics_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    ticker TEXT,
    session_id TEXT NOT NULL,
    timestamp INTEGER NOT NULL,
    date TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS watchlist_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker TEXT NOT NULL,
    added_at INTEGER NOT NULL
  );
`);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  // Analytics
  trackEvent(event: InsertAnalyticsEvent): void;
  getAnalyticsSummary(): AnalyticsSummary;
  // Watchlist
  getWatchlist(): WatchlistItem[];
  addToWatchlist(ticker: string): WatchlistItem;
  removeFromWatchlist(id: number): void;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.id, id)).get();
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.username, username)).get();
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    return db.insert(users).values(insertUser).returning().get();
  }

  trackEvent(event: InsertAnalyticsEvent): void {
    db.insert(analyticsEvents).values(event).run();
  }

  getAnalyticsSummary(): AnalyticsSummary {
    const now = Date.now();
    const todayDate = new Date().toISOString().split("T")[0];
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    // Total unique visitors
    const totalVisitorsResult = sqlite.prepare(
      `SELECT COUNT(DISTINCT session_id) as count FROM analytics_events WHERE event_type = 'page_view'`
    ).get() as any;
    const totalVisitors = totalVisitorsResult?.count ?? 0;

    // Today visitors
    const todayVisitorsResult = sqlite.prepare(
      `SELECT COUNT(DISTINCT session_id) as count FROM analytics_events WHERE event_type = 'page_view' AND date = ?`
    ).get(todayDate) as any;
    const todayVisitors = todayVisitorsResult?.count ?? 0;

    // Week visitors
    const weekVisitorsResult = sqlite.prepare(
      `SELECT COUNT(DISTINCT session_id) as count FROM analytics_events WHERE event_type = 'page_view' AND date >= ?`
    ).get(weekAgo) as any;
    const weekVisitors = weekVisitorsResult?.count ?? 0;

    // Total searches
    const totalSearchesResult = sqlite.prepare(
      `SELECT COUNT(*) as count FROM analytics_events WHERE event_type = 'stock_search'`
    ).get() as any;
    const totalSearches = totalSearchesResult?.count ?? 0;

    // Top tickers
    const topTickers = sqlite.prepare(
      `SELECT ticker, COUNT(*) as count FROM analytics_events WHERE event_type = 'stock_search' AND ticker IS NOT NULL GROUP BY ticker ORDER BY count DESC LIMIT 10`
    ).all() as { ticker: string; count: number }[];

    // Searches by day (last 30 days)
    const searchesByDay = sqlite.prepare(
      `SELECT date, COUNT(*) as count FROM analytics_events WHERE event_type = 'stock_search' GROUP BY date ORDER BY date DESC LIMIT 30`
    ).all() as { date: string; count: number }[];

    // Visitors by day (last 30 days)
    const visitorsByDay = sqlite.prepare(
      `SELECT date, COUNT(DISTINCT session_id) as count FROM analytics_events WHERE event_type = 'page_view' GROUP BY date ORDER BY date DESC LIMIT 30`
    ).all() as { date: string; count: number }[];

    return {
      totalVisitors,
      todayVisitors,
      weekVisitors,
      totalSearches,
      topTickers,
      searchesByDay: searchesByDay.reverse(),
      visitorsByDay: visitorsByDay.reverse(),
    };
  }

  getWatchlist(): WatchlistItem[] {
    return db.select().from(watchlistItems).orderBy(desc(watchlistItems.addedAt)).all();
  }

  addToWatchlist(ticker: string): WatchlistItem {
    // Check if already exists
    const existing = sqlite.prepare(
      `SELECT * FROM watchlist_items WHERE ticker = ?`
    ).get(ticker.toUpperCase()) as WatchlistItem | undefined;
    if (existing) return existing;

    return db.insert(watchlistItems).values({
      ticker: ticker.toUpperCase(),
      addedAt: Date.now(),
    }).returning().get();
  }

  removeFromWatchlist(id: number): void {
    db.delete(watchlistItems).where(eq(watchlistItems.id, id)).run();
  }
}

export const storage = new DatabaseStorage();
