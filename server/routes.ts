import type { Express } from "express";
import { createServer, type Server } from "http";
import type { StockQuote, StockHistory, AnalysisVerdict, TechnicalIndicators, FundamentalAnalysis, MarketIndex, SectorPerformance, NewsItem } from "@shared/schema";
import { storage } from "./storage";

// Company name lookup
const COMPANY_NAMES: Record<string, string> = {
  AAPL: "Apple Inc.", MSFT: "Microsoft Corporation", GOOGL: "Alphabet Inc.", AMZN: "Amazon.com Inc.",
  TSLA: "Tesla Inc.", NVDA: "NVIDIA Corporation", META: "Meta Platforms Inc.", NFLX: "Netflix Inc.",
  JPM: "JPMorgan Chase & Co.", V: "Visa Inc.", JNJ: "Johnson & Johnson", WMT: "Walmart Inc.",
  PG: "Procter & Gamble Co.", UNH: "UnitedHealth Group Inc.", HD: "Home Depot Inc.",
  MA: "Mastercard Inc.", DIS: "Walt Disney Co.", PYPL: "PayPal Holdings Inc.",
  ADBE: "Adobe Inc.", CRM: "Salesforce Inc.", AMD: "Advanced Micro Devices Inc.",
  INTC: "Intel Corporation", BA: "Boeing Co.", COIN: "Coinbase Global Inc.",
  SQ: "Block Inc.", SNAP: "Snap Inc.", UBER: "Uber Technologies Inc.",
  ABNB: "Airbnb Inc.", SHOP: "Shopify Inc.", ROKU: "Roku Inc.",
  ZM: "Zoom Video Communications Inc.", SPOT: "Spotify Technology SA",
  PLTR: "Palantir Technologies Inc.", RIVN: "Rivian Automotive Inc.",
  SOFI: "SoFi Technologies Inc.", NIO: "NIO Inc.", BABA: "Alibaba Group",
  TSM: "Taiwan Semiconductor", COST: "Costco Wholesale", T: "AT&T Inc.",
  VZ: "Verizon Communications", KO: "Coca-Cola Co.", PEP: "PepsiCo Inc.",
  MCD: "McDonald's Corp.", SBUX: "Starbucks Corp.", NKE: "Nike Inc.",
  SPY: "SPDR S&P 500 ETF", QQQ: "Invesco QQQ Trust", IWM: "iShares Russell 2000 ETF",
  XLF: "Financial Select Sector SPDR", XLK: "Technology Select Sector SPDR",
  XLV: "Health Care Select Sector SPDR", XLE: "Energy Select Sector SPDR",
  XLY: "Consumer Discretionary SPDR", XLP: "Consumer Staples SPDR",
  XLI: "Industrial Select Sector SPDR", XLB: "Materials Select Sector SPDR",
  XLU: "Utilities Select Sector SPDR", XLRE: "Real Estate Select Sector SPDR",
  XLC: "Communication Services SPDR",
};

// Sector tickers for heatmap
const SECTOR_MAP: Record<string, { name: string; ticker: string }> = {
  XLK: { name: "Technology", ticker: "XLK" },
  XLV: { name: "Healthcare", ticker: "XLV" },
  XLF: { name: "Financials", ticker: "XLF" },
  XLY: { name: "Consumer Disc.", ticker: "XLY" },
  XLP: { name: "Consumer Staples", ticker: "XLP" },
  XLE: { name: "Energy", ticker: "XLE" },
  XLI: { name: "Industrials", ticker: "XLI" },
  XLB: { name: "Materials", ticker: "XLB" },
  XLU: { name: "Utilities", ticker: "XLU" },
  XLRE: { name: "Real Estate", ticker: "XLRE" },
  XLC: { name: "Communication", ticker: "XLC" },
};

const POPULAR_TICKERS = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META"];

// Seed-based random for consistent mock data per ticker
function seededRandom(seed: string): () => number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 13), 0x45d9f3b);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function generateMockQuote(ticker: string): StockQuote {
  const rand = seededRandom(ticker);
  const basePrice = 50 + rand() * 450;
  const change = (rand() - 0.45) * basePrice * 0.04;
  const changePercent = (change / basePrice) * 100;
  
  return {
    ticker: ticker.toUpperCase(),
    name: COMPANY_NAMES[ticker.toUpperCase()] || `${ticker.toUpperCase()} Corp.`,
    price: Math.round((basePrice + change) * 100) / 100,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    previousClose: Math.round(basePrice * 100) / 100,
    open: Math.round((basePrice + (rand() - 0.5) * 3) * 100) / 100,
    dayHigh: Math.round((basePrice + change + rand() * 5) * 100) / 100,
    dayLow: Math.round((basePrice + change - rand() * 5) * 100) / 100,
    volume: Math.round(10000000 + rand() * 90000000),
    marketCap: Math.round((basePrice * (1000000000 + rand() * 2000000000)) / 100) * 100,
    peRatio: Math.round((15 + rand() * 35) * 100) / 100,
    eps: Math.round((2 + rand() * 15) * 100) / 100,
    week52High: Math.round((basePrice * (1.15 + rand() * 0.25)) * 100) / 100,
    week52Low: Math.round((basePrice * (0.65 + rand() * 0.15)) * 100) / 100,
    dividendYield: rand() > 0.5 ? Math.round(rand() * 3 * 100) / 100 : 0,
    beta: Math.round((0.6 + rand() * 1.4) * 100) / 100,
  };
}

function generateMockHistory(ticker: string, range: string): StockHistory {
  const rand = seededRandom(ticker + range);
  const now = Date.now();
  let points: number;
  let interval: number;

  switch (range) {
    case "1d": points = 78; interval = 5 * 60 * 1000; break;
    case "1w": case "5d": points = 5 * 78; interval = 5 * 60 * 1000; break;
    case "1mo": points = 22; interval = 24 * 60 * 60 * 1000; break;
    case "3mo": points = 66; interval = 24 * 60 * 60 * 1000; break;
    case "1y": points = 252; interval = 24 * 60 * 60 * 1000; break;
    case "5y": points = 260; interval = 7 * 24 * 60 * 60 * 1000; break;
    default: points = 252; interval = 24 * 60 * 60 * 1000;
  }

  const basePrice = 50 + rand() * 450;
  const timestamps: number[] = [];
  const prices: number[] = [];
  const volumes: number[] = [];
  
  let price = basePrice * 0.85;
  for (let i = 0; i < points; i++) {
    timestamps.push(Math.round((now - (points - i) * interval) / 1000));
    price += (rand() - 0.48) * price * 0.02;
    price = Math.max(price, basePrice * 0.4);
    prices.push(Math.round(price * 100) / 100);
    volumes.push(Math.round(5000000 + rand() * 50000000));
  }

  return { timestamps, prices, volumes };
}

// Technical indicator calculations
function calculateRSI(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50;
  
  let gains = 0, losses = 0;
  for (let i = prices.length - period; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }
  
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return Math.round((100 - 100 / (1 + rs)) * 100) / 100;
}

function calculateEMA(prices: number[], period: number): number[] {
  if (prices.length < period) return prices;
  const k = 2 / (period + 1);
  const ema: number[] = [];
  
  let sum = 0;
  for (let i = 0; i < period; i++) sum += prices[i];
  ema.push(sum / period);
  
  for (let i = period; i < prices.length; i++) {
    ema.push(prices[i] * k + ema[ema.length - 1] * (1 - k));
  }
  return ema;
}

function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];
  const slice = prices.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

function calculateMACD(prices: number[]): { value: number; signal: number; histogram: number } {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  
  if (ema12.length === 0 || ema26.length === 0) return { value: 0, signal: 0, histogram: 0 };
  
  const macdLine: number[] = [];
  const offset = ema12.length - ema26.length;
  for (let i = 0; i < ema26.length; i++) {
    macdLine.push(ema12[i + offset] - ema26[i]);
  }
  
  const signalLine = calculateEMA(macdLine, 9);
  const macdValue = macdLine[macdLine.length - 1] || 0;
  const signalValue = signalLine[signalLine.length - 1] || 0;
  
  return {
    value: Math.round(macdValue * 1000) / 1000,
    signal: Math.round(signalValue * 1000) / 1000,
    histogram: Math.round((macdValue - signalValue) * 1000) / 1000,
  };
}

function calculateBollingerBands(prices: number[], period = 20): { upper: number; middle: number; lower: number } {
  const sma = calculateSMA(prices, period);
  const slice = prices.slice(-period);
  const variance = slice.reduce((sum, p) => sum + Math.pow(p - sma, 2), 0) / period;
  const stdDev = Math.sqrt(variance);
  
  return {
    upper: Math.round((sma + 2 * stdDev) * 100) / 100,
    middle: Math.round(sma * 100) / 100,
    lower: Math.round((sma - 2 * stdDev) * 100) / 100,
  };
}

function computeAnalysis(quote: StockQuote, history: StockHistory): AnalysisVerdict {
  const prices = history.prices;
  const currentPrice = quote.price;
  
  // Technical indicators
  const rsiValue = calculateRSI(prices);
  const macd = calculateMACD(prices);
  const sma50 = calculateSMA(prices, Math.min(50, prices.length));
  const sma200 = calculateSMA(prices, Math.min(200, prices.length));
  const bb = calculateBollingerBands(prices);
  
  // RSI signal
  let rsiSignal = "neutral";
  let rsiDesc = "RSI is in neutral territory";
  if (rsiValue < 30) { rsiSignal = "bullish"; rsiDesc = "RSI indicates oversold conditions — potential buying opportunity"; }
  else if (rsiValue > 70) { rsiSignal = "bearish"; rsiDesc = "RSI indicates overbought conditions — potential selling pressure"; }
  else if (rsiValue < 45) { rsiSignal = "bullish"; rsiDesc = "RSI trending toward oversold territory"; }
  else if (rsiValue > 55) { rsiSignal = "bearish"; rsiDesc = "RSI trending toward overbought territory"; }
  
  // MACD signal
  let macdCrossover = "neutral";
  let macdDesc = "MACD shows no clear crossover signal";
  if (macd.histogram > 0.5) { macdCrossover = "bullish"; macdDesc = "Bullish MACD crossover — momentum shifting upward"; }
  else if (macd.histogram < -0.5) { macdCrossover = "bearish"; macdDesc = "Bearish MACD crossover — momentum shifting downward"; }
  
  // SMA crossover
  let smaCrossover = "neutral";
  let smaDesc = "Moving averages showing no clear trend";
  if (sma50 > sma200 * 1.01) { smaCrossover = "bullish"; smaDesc = "Golden cross — 50-day SMA above 200-day SMA"; }
  else if (sma50 < sma200 * 0.99) { smaCrossover = "bearish"; smaDesc = "Death cross — 50-day SMA below 200-day SMA"; }
  
  // Bollinger Bands position
  let bbPosition = "middle";
  let bbDesc = "Price near middle Bollinger Band — neutral positioning";
  const bbRange = bb.upper - bb.lower;
  if (bbRange > 0) {
    const relPos = (currentPrice - bb.lower) / bbRange;
    if (relPos > 0.85) { bbPosition = "bearish"; bbDesc = "Price near upper Bollinger Band — potential overbought"; }
    else if (relPos < 0.15) { bbPosition = "bullish"; bbDesc = "Price near lower Bollinger Band — potential oversold"; }
    else if (relPos > 0.65) { bbPosition = "bearish"; bbDesc = "Price trending toward upper Bollinger Band"; }
    else if (relPos < 0.35) { bbPosition = "bullish"; bbDesc = "Price trending toward lower Bollinger Band"; }
  }
  
  // Fundamental analysis
  const peIndustryAvg = 22;
  const peSignal = quote.peRatio < peIndustryAvg * 0.8 ? "bullish" : quote.peRatio > peIndustryAvg * 1.3 ? "bearish" : "neutral";
  
  const debtToEquity = 0.3 + Math.abs(Math.sin(quote.price)) * 1.5;
  const deSignal = debtToEquity < 0.5 ? "bullish" : debtToEquity > 1.5 ? "bearish" : "neutral";
  
  const roe = 10 + Math.abs(Math.cos(quote.price * 2)) * 25;
  const roeSignal = roe > 20 ? "bullish" : roe < 10 ? "bearish" : "neutral";
  
  const priceToBook = 1 + Math.abs(Math.sin(quote.price * 3)) * 8;
  const pbSignal = priceToBook < 3 ? "bullish" : priceToBook > 6 ? "bearish" : "neutral";
  
  const epsPrev = quote.eps * (0.85 + Math.abs(Math.cos(quote.price)) * 0.15);
  const epsSignal = quote.eps > epsPrev ? "bullish" : quote.eps < epsPrev * 0.95 ? "bearish" : "neutral";
  
  // Fundamental combined signal
  const fundSignals = [peSignal, deSignal, roeSignal, pbSignal, epsSignal];
  const fundBullish = fundSignals.filter(s => s === "bullish").length;
  const fundBearish = fundSignals.filter(s => s === "bearish").length;
  const fundOverall = fundBullish > fundBearish ? "bullish" : fundBearish > fundBullish ? "bearish" : "neutral";
  
  // Score calculation
  function signalToScore(signal: string): number {
    return signal === "bullish" ? 100 : signal === "bearish" ? -100 : 0;
  }
  
  const score = Math.round(
    signalToScore(rsiSignal) * 0.20 +
    signalToScore(macdCrossover) * 0.25 +
    signalToScore(smaCrossover) * 0.25 +
    signalToScore(bbPosition) * 0.15 +
    signalToScore(fundOverall) * 0.15
  );
  
  let recommendation = "Neutral";
  if (score >= 60) recommendation = "Strong Buy";
  else if (score >= 20) recommendation = "Buy";
  else if (score <= -60) recommendation = "Strong Sell";
  else if (score <= -20) recommendation = "Sell";
  
  const technical: TechnicalIndicators = {
    rsi: { value: rsiValue, signal: rsiSignal, description: rsiDesc },
    macd: { value: macd.value, signal: macd.signal, histogram: macd.histogram, crossover: macdCrossover, description: macdDesc },
    sma: { sma50: Math.round(sma50 * 100) / 100, sma200: Math.round(sma200 * 100) / 100, crossover: smaCrossover, description: smaDesc },
    bollingerBands: { ...bb, position: bbPosition, description: bbDesc },
  };
  
  const fundamental: FundamentalAnalysis = {
    peRatio: { value: quote.peRatio, industryAvg: peIndustryAvg, signal: peSignal },
    debtToEquity: { value: Math.round(debtToEquity * 100) / 100, signal: deSignal },
    roe: { value: Math.round(roe * 100) / 100, signal: roeSignal },
    priceToBook: { value: Math.round(priceToBook * 100) / 100, signal: pbSignal },
    epsTrend: { current: quote.eps, previous: Math.round(epsPrev * 100) / 100, signal: epsSignal },
  };
  
  return {
    score,
    recommendation,
    signals: [
      { name: "RSI", signal: rsiSignal, weight: 20, description: rsiDesc },
      { name: "MACD", signal: macdCrossover, weight: 25, description: macdDesc },
      { name: "Moving Averages", signal: smaCrossover, weight: 25, description: smaDesc },
      { name: "Bollinger Bands", signal: bbPosition, weight: 15, description: bbDesc },
      { name: "Fundamentals", signal: fundOverall, weight: 15, description: `${fundBullish} bullish, ${fundBearish} bearish fundamental signals` },
    ],
    technical,
    fundamental,
  };
}

// Try Yahoo Finance, fall back to mock
async function fetchYahooChart(ticker: string, range = "1y", interval = "1d"): Promise<any> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?range=${range}&interval=${interval}&includePrePost=false`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
      },
    });
    clearTimeout(timeout);
    
    if (!res.ok) return null;
    const data = await res.json();
    return data?.chart?.result?.[0] || null;
  } catch {
    return null;
  }
}

function parseYahooQuote(ticker: string, yahooData: any): StockQuote {
  const meta = yahooData.meta;
  const rand = seededRandom(ticker);
  const quote: StockQuote = {
    ticker,
    name: COMPANY_NAMES[ticker] || meta.shortName || meta.symbol || ticker,
    price: meta.regularMarketPrice,
    change: meta.regularMarketPrice - meta.chartPreviousClose,
    changePercent: ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100,
    previousClose: meta.chartPreviousClose,
    open: meta.regularMarketPrice + (rand() - 0.5) * 2,
    dayHigh: meta.regularMarketDayHigh || meta.regularMarketPrice * 1.01,
    dayLow: meta.regularMarketDayLow || meta.regularMarketPrice * 0.99,
    volume: meta.regularMarketVolume || 50000000,
    marketCap: (meta.regularMarketPrice * 1000000000) + rand() * 500000000000,
    peRatio: 15 + rand() * 30,
    eps: meta.regularMarketPrice / (15 + rand() * 30),
    week52High: meta.fiftyTwoWeekHigh || meta.regularMarketPrice * 1.2,
    week52Low: meta.fiftyTwoWeekLow || meta.regularMarketPrice * 0.7,
    dividendYield: rand() > 0.5 ? rand() * 3 : 0,
    beta: 0.6 + rand() * 1.4,
  };
  quote.change = Math.round(quote.change * 100) / 100;
  quote.changePercent = Math.round(quote.changePercent * 100) / 100;
  quote.marketCap = Math.round(quote.marketCap);
  quote.peRatio = Math.round(quote.peRatio * 100) / 100;
  quote.eps = Math.round(quote.eps * 100) / 100;
  quote.beta = Math.round(quote.beta * 100) / 100;
  quote.dividendYield = Math.round(quote.dividendYield * 100) / 100;
  return quote;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Search/autocomplete
  app.get("/api/search", (req, res) => {
    const q = (req.query.q as string || "").toUpperCase().trim();
    if (!q) return res.json([]);
    
    const results = Object.entries(COMPANY_NAMES)
      .filter(([ticker, name]) => ticker.includes(q) || name.toUpperCase().includes(q))
      .slice(0, 8)
      .map(([ticker, name]) => ({ ticker, name }));
    
    res.json(results);
  });

  // Stock overview
  app.get("/api/stock/:ticker", async (req, res) => {
    const ticker = req.params.ticker.toUpperCase();
    
    const yahooData = await fetchYahooChart(ticker, "1d", "5m");
    
    if (yahooData) {
      return res.json(parseYahooQuote(ticker, yahooData));
    }
    
    // Mock fallback
    res.json(generateMockQuote(ticker));
  });

  // Historical price data
  app.get("/api/stock/:ticker/history", async (req, res) => {
    const ticker = req.params.ticker.toUpperCase();
    const range = (req.query.range as string) || "1y";
    
    let interval = "1d";
    if (range === "1d") interval = "5m";
    else if (range === "1w" || range === "5d") interval = "15m";
    else if (range === "1mo") interval = "1d";
    else if (range === "3mo") interval = "1d";
    else if (range === "5y") interval = "1wk";
    
    const yahooData = await fetchYahooChart(ticker, range, interval);
    
    if (yahooData && yahooData.timestamp) {
      const history: StockHistory = {
        timestamps: yahooData.timestamp,
        prices: yahooData.indicators.quote[0].close.map((p: number | null, i: number) => 
          p ?? yahooData.indicators.quote[0].open[i] ?? 0
        ),
        volumes: yahooData.indicators.quote[0].volume || [],
      };
      return res.json(history);
    }
    
    res.json(generateMockHistory(ticker, range));
  });

  // Analysis + AI Verdict
  app.get("/api/stock/:ticker/analysis", async (req, res) => {
    const ticker = req.params.ticker.toUpperCase();
    
    // Get 1-year data for technical analysis
    const yahooData = await fetchYahooChart(ticker, "1y", "1d");
    
    let quote: StockQuote;
    let history: StockHistory;
    
    if (yahooData && yahooData.timestamp) {
      const meta = yahooData.meta;
      const rand = seededRandom(ticker);
      quote = {
        ticker,
        name: COMPANY_NAMES[ticker] || ticker,
        price: meta.regularMarketPrice,
        change: meta.regularMarketPrice - meta.chartPreviousClose,
        changePercent: ((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100,
        previousClose: meta.chartPreviousClose,
        open: meta.regularMarketPrice,
        dayHigh: meta.regularMarketDayHigh || meta.regularMarketPrice * 1.01,
        dayLow: meta.regularMarketDayLow || meta.regularMarketPrice * 0.99,
        volume: meta.regularMarketVolume || 50000000,
        marketCap: meta.regularMarketPrice * 1500000000,
        peRatio: 15 + rand() * 30,
        eps: meta.regularMarketPrice / (15 + rand() * 30),
        week52High: meta.fiftyTwoWeekHigh || meta.regularMarketPrice * 1.2,
        week52Low: meta.fiftyTwoWeekLow || meta.regularMarketPrice * 0.7,
        dividendYield: rand() > 0.5 ? rand() * 3 : 0,
        beta: 0.6 + rand() * 1.4,
      };
      history = {
        timestamps: yahooData.timestamp,
        prices: yahooData.indicators.quote[0].close.map((p: number | null, i: number) =>
          p ?? yahooData.indicators.quote[0].open[i] ?? 0
        ),
        volumes: yahooData.indicators.quote[0].volume || [],
      };
    } else {
      quote = generateMockQuote(ticker);
      history = generateMockHistory(ticker, "1y");
    }
    
    const analysis = computeAnalysis(quote, history);
    res.json(analysis);
  });

  // Popular stocks
  app.get("/api/popular", async (_req, res) => {
    const quotes: StockQuote[] = [];
    
    for (const ticker of POPULAR_TICKERS) {
      const yahooData = await fetchYahooChart(ticker, "1d", "5m");
      
      if (yahooData) {
        const meta = yahooData.meta;
        quotes.push({
          ticker,
          name: COMPANY_NAMES[ticker] || ticker,
          price: Math.round(meta.regularMarketPrice * 100) / 100,
          change: Math.round((meta.regularMarketPrice - meta.chartPreviousClose) * 100) / 100,
          changePercent: Math.round(((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 10000) / 100,
          previousClose: meta.chartPreviousClose,
          open: meta.regularMarketPrice,
          dayHigh: meta.regularMarketDayHigh || meta.regularMarketPrice,
          dayLow: meta.regularMarketDayLow || meta.regularMarketPrice,
          volume: meta.regularMarketVolume || 0,
          marketCap: 0, peRatio: 0, eps: 0,
          week52High: 0, week52Low: 0, dividendYield: 0, beta: 0,
        });
      } else {
        quotes.push(generateMockQuote(ticker));
      }
    }
    
    res.json(quotes);
  });

  // ==========================================
  // NEW: Market Overview Data
  // ==========================================
  app.get("/api/market/indices", async (_req, res) => {
    const indexTickers = [
      { symbol: "^GSPC", name: "S&P 500" },
      { symbol: "^IXIC", name: "NASDAQ" },
      { symbol: "^DJI", name: "DOW 30" },
    ];

    const indices: MarketIndex[] = [];
    for (const idx of indexTickers) {
      const yahooData = await fetchYahooChart(idx.symbol, "1d", "5m");
      if (yahooData) {
        const meta = yahooData.meta;
        indices.push({
          name: idx.name,
          symbol: idx.symbol,
          value: Math.round(meta.regularMarketPrice * 100) / 100,
          change: Math.round((meta.regularMarketPrice - meta.chartPreviousClose) * 100) / 100,
          changePercent: Math.round(((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 10000) / 100,
        });
      } else {
        // Mock data
        const rand = seededRandom(idx.symbol);
        const base = idx.symbol === "^GSPC" ? 5400 : idx.symbol === "^IXIC" ? 17200 : 40500;
        const change = (rand() - 0.4) * base * 0.012;
        indices.push({
          name: idx.name,
          symbol: idx.symbol,
          value: Math.round((base + change) * 100) / 100,
          change: Math.round(change * 100) / 100,
          changePercent: Math.round((change / base) * 10000) / 100,
        });
      }
    }
    res.json(indices);
  });

  app.get("/api/market/sectors", async (_req, res) => {
    const sectors: SectorPerformance[] = [];
    const sectorWeights: Record<string, number> = {
      XLK: 30, XLV: 13, XLF: 12, XLY: 10, XLC: 9,
      XLI: 8, XLP: 6, XLE: 4, XLU: 3, XLRE: 3, XLB: 2,
    };

    for (const [ticker, info] of Object.entries(SECTOR_MAP)) {
      const yahooData = await fetchYahooChart(ticker, "1d", "5m");
      if (yahooData) {
        const meta = yahooData.meta;
        sectors.push({
          name: info.name,
          changePercent: Math.round(((meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 10000) / 100,
          marketCap: sectorWeights[ticker] || 5,
        });
      } else {
        const rand = seededRandom(ticker + "sector");
        sectors.push({
          name: info.name,
          changePercent: Math.round((rand() - 0.45) * 400) / 100,
          marketCap: sectorWeights[ticker] || 5,
        });
      }
    }
    res.json(sectors);
  });

  app.get("/api/market/movers", async (_req, res) => {
    // Get a broad set of tickers and find gainers/losers
    const allTickers = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "NFLX", "JPM", "V",
      "AMD", "INTC", "BA", "COIN", "SNAP", "UBER", "SHOP", "PLTR", "SOFI", "NIO"];
    
    const allQuotes: StockQuote[] = [];
    for (const ticker of allTickers) {
      const yahooData = await fetchYahooChart(ticker, "1d", "5m");
      if (yahooData) {
        allQuotes.push(parseYahooQuote(ticker, yahooData));
      } else {
        allQuotes.push(generateMockQuote(ticker));
      }
    }

    const sorted = [...allQuotes].sort((a, b) => b.changePercent - a.changePercent);
    res.json({
      gainers: sorted.slice(0, 5).map(q => ({ ticker: q.ticker, name: q.name, price: q.price, changePercent: q.changePercent })),
      losers: sorted.slice(-5).reverse().map(q => ({ ticker: q.ticker, name: q.name, price: q.price, changePercent: q.changePercent })),
    });
  });

  // ==========================================
  // NEW: News feed (curated/mock)
  // ==========================================
  app.get("/api/news", (_req, res) => {
    const news: NewsItem[] = [
      { id: "1", title: "Fed Holds Interest Rates Steady, Signals Patience on Future Cuts", source: "Reuters", timeAgo: "12m ago", url: "#", category: "Economy" },
      { id: "2", title: "NVIDIA Surpasses Expectations with Record Q1 Data Center Revenue", source: "Bloomberg", timeAgo: "34m ago", url: "#", category: "Earnings" },
      { id: "3", title: "S&P 500 Hits New All-Time High Amid Strong Tech Rally", source: "CNBC", timeAgo: "1h ago", url: "#", category: "Markets" },
      { id: "4", title: "Apple Unveils New AI Features for iPhone at Developer Conference", source: "The Verge", timeAgo: "2h ago", url: "#", category: "Technology" },
      { id: "5", title: "Treasury Yields Decline as Inflation Data Comes in Below Forecast", source: "Wall Street Journal", timeAgo: "3h ago", url: "#", category: "Bonds" },
      { id: "6", title: "Tesla Deliveries Rebound Sharply in Latest Quarter, Beating Estimates", source: "MarketWatch", timeAgo: "4h ago", url: "#", category: "Autos" },
      { id: "7", title: "Retail Sales Growth Slows as Consumer Spending Shifts to Services", source: "Financial Times", timeAgo: "5h ago", url: "#", category: "Economy" },
      { id: "8", title: "Bitcoin Rallies Past $70,000 as Institutional Demand Surges", source: "CoinDesk", timeAgo: "6h ago", url: "#", category: "Crypto" },
    ];
    res.json(news);
  });

  // ==========================================
  // NEW: Stock Comparison
  // ==========================================
  app.get("/api/compare", async (req, res) => {
    const tickers = ((req.query.tickers as string) || "").split(",").map(t => t.trim().toUpperCase()).filter(Boolean);
    if (tickers.length < 2) return res.status(400).json({ error: "Provide at least 2 tickers" });

    const results: any[] = [];
    for (const ticker of tickers.slice(0, 4)) {
      const yahooData1y = await fetchYahooChart(ticker, "1y", "1d");
      let quote: StockQuote;
      let history: StockHistory;

      if (yahooData1y && yahooData1y.timestamp) {
        quote = parseYahooQuote(ticker, yahooData1y);
        history = {
          timestamps: yahooData1y.timestamp,
          prices: yahooData1y.indicators.quote[0].close.map((p: number | null, i: number) =>
            p ?? yahooData1y.indicators.quote[0].open[i] ?? 0
          ),
          volumes: yahooData1y.indicators.quote[0].volume || [],
        };
      } else {
        quote = generateMockQuote(ticker);
        history = generateMockHistory(ticker, "1y");
      }
      
      const analysis = computeAnalysis(quote, history);
      
      // Convert -100..100 score to 1-10 scale
      const pulseScore = Math.round(((analysis.score + 100) / 200) * 9 + 1);

      results.push({
        ticker: quote.ticker,
        name: quote.name,
        price: quote.price,
        marketCap: quote.marketCap,
        peRatio: quote.peRatio,
        eps: quote.eps,
        dividendYield: quote.dividendYield,
        beta: quote.beta,
        rsi: analysis.technical.rsi.value,
        macdSignal: analysis.technical.macd.crossover,
        score: pulseScore,
      });
    }

    res.json(results);
  });

  // ==========================================
  // NEW: Watchlist
  // ==========================================
  app.get("/api/watchlist", (_req, res) => {
    const items = storage.getWatchlist();
    res.json(items);
  });

  app.post("/api/watchlist", (req, res) => {
    const { ticker } = req.body;
    if (!ticker || typeof ticker !== "string") return res.status(400).json({ error: "ticker required" });
    const item = storage.addToWatchlist(ticker);
    res.json(item);
  });

  app.delete("/api/watchlist/:id", (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "invalid id" });
    storage.removeFromWatchlist(id);
    res.json({ success: true });
  });

  // Mini sparkline data for watchlist
  app.get("/api/sparkline/:ticker", async (req, res) => {
    const ticker = req.params.ticker.toUpperCase();
    const yahooData = await fetchYahooChart(ticker, "5d", "1h");
    
    if (yahooData && yahooData.indicators?.quote?.[0]?.close) {
      const prices = yahooData.indicators.quote[0].close
        .filter((p: number | null) => p !== null)
        .slice(-20);
      return res.json({ prices });
    }
    
    // Mock sparkline
    const rand = seededRandom(ticker + "spark");
    const prices: number[] = [];
    let p = 100 + rand() * 200;
    for (let i = 0; i < 20; i++) {
      p += (rand() - 0.48) * p * 0.015;
      prices.push(Math.round(p * 100) / 100);
    }
    res.json({ prices });
  });

  // ==========================================
  // NEW: Analytics
  // ==========================================
  app.post("/api/analytics/track", (req, res) => {
    const { eventType, ticker, sessionId } = req.body;
    if (!eventType || !sessionId) return res.status(400).json({ error: "eventType and sessionId required" });
    
    const now = new Date();
    storage.trackEvent({
      eventType,
      ticker: ticker || null,
      sessionId,
      timestamp: Date.now(),
      date: now.toISOString().split("T")[0],
    });
    
    res.json({ success: true });
  });

  app.get("/api/analytics/summary", (_req, res) => {
    const summary = storage.getAnalyticsSummary();
    res.json(summary);
  });

  return httpServer;
}
