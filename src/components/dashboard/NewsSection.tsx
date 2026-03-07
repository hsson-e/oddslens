import { ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { NewsItem } from '@/types/market';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface NewsSectionProps {
  news: NewsItem[];
}

function sourceBadge(source: NewsItem['source']) {
  if (source === 'reddit') {
    return (
      <span className="inline-flex items-center rounded-full bg-orange-500/10 px-2 py-0.5 text-[10px] font-medium text-orange-500">
        Reddit
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-500">
      Google News
    </span>
  );
}

export default function NewsSection({ news }: NewsSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Latest News</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {news.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-muted/50"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground group-hover:underline">
                {item.title}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                {sourceBadge(item.source)}
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(item.publishedAt), {
                    addSuffix: true,
                  })}
                </span>
                {item.subreddit && (
                  <span className="text-xs text-muted-foreground">
                    r/{item.subreddit}
                  </span>
                )}
              </div>
            </div>
            <ExternalLink className="mt-0.5 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </a>
        ))}

        {news.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No recent news
          </p>
        )}
      </CardContent>
    </Card>
  );
}
