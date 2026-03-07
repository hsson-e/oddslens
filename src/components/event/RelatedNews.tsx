import { ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { NewsItem } from '@/types/market';

interface RelatedNewsProps {
  news: NewsItem[];
}

export default function RelatedNews({ news }: RelatedNewsProps) {
  if (news.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No related news yet
      </p>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-border/40">
      {news.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-3 py-3 transition-colors first:pt-0 last:pb-0 hover:bg-muted/30"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground group-hover:underline">
              {item.title}
            </p>
            {item.summary && (
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {item.summary}
              </p>
            )}
            <div className="mt-1.5 flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  item.source === 'reddit'
                    ? 'bg-orange-500/10 text-orange-500'
                    : 'bg-blue-500/10 text-blue-500'
                }`}
              >
                {item.source === 'reddit' ? 'Reddit' : 'Google News'}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {formatDistanceToNow(new Date(item.publishedAt), {
                  addSuffix: true,
                })}
              </span>
              {item.subreddit && (
                <span className="text-[11px] text-muted-foreground">
                  r/{item.subreddit}
                </span>
              )}
              {item.score != null && (
                <span className="text-[11px] text-muted-foreground">
                  {item.score} pts
                </span>
              )}
            </div>
          </div>
          <ExternalLink className="mt-1 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </a>
      ))}
    </div>
  );
}
