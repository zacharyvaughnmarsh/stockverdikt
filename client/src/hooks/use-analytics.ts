import { useEffect, useRef } from "react";
import { apiRequest } from "@/lib/queryClient";

function getSessionId(): string {
  // Generate a random session ID in memory (no localStorage)
  if (!(window as any).__stockverdikt_session) {
    (window as any).__stockverdikt_session = Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
  return (window as any).__stockverdikt_session;
}

export function usePageView() {
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    try {
      apiRequest("POST", "/api/analytics/track", {
        eventType: "page_view",
        sessionId: getSessionId(),
      }).catch(() => {});
    } catch {}
  }, []);
}

export function trackStockSearch(ticker: string) {
  try {
    apiRequest("POST", "/api/analytics/track", {
      eventType: "stock_search",
      ticker: ticker.toUpperCase(),
      sessionId: getSessionId(),
    }).catch(() => {});
  } catch {}
}
