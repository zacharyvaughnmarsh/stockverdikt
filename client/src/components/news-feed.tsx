import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { NewsItem } from "@shared/schema";
import { Newspaper, ExternalLink, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function NewsFeed() {
  const { data: news, isLoading } = useQuery<NewsItem[]>({
    queryKey: ["/api/news"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/news");
      return res.json();
    },
    staleTime: 300000,
  });

  return (
    <div className="rounded-xl bg-card border border-border/40 p-4 md:p-5" data-testid="news-feed">
      <div className="flex items-center gap-2 mb-4">
        <Newspaper className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Latest News</h3>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-lg" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {news?.map((item) => (
            <div
              key={item.id}
              className="group flex items-start gap-3 p-3 rounded-lg bg-background/40 border border-border/20 hover:border-primary/20 hover:bg-surface-hover transition-all duration-200 card-hover"
              data-testid={`news-item-${item.id}`}
            >
              {/* Category badge */}
              <div className="shrink-0 mt-0.5">
                <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-medium bg-primary/10 text-primary uppercase tracking-wider">
                  {item.category}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                  {item.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] text-muted-foreground">{item.source}</span>
                  <span className="text-[10px] text-muted-foreground/50">·</span>
                  <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                    <Clock className="w-2.5 h-2.5" />
                    {item.timeAgo}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
