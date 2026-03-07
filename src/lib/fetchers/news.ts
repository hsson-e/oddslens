import Parser from 'rss-parser';

// ---------- Types ----------

export interface NewsItem {
  title: string;
  link: string;
  source: string;
  publishedAt: string | null;
  snippet: string | null;
}

// ---------- Google News (RSS) ----------

const rssParser = new Parser();

export async function fetchGoogleNews(
  keyword: string
): Promise<NewsItem[]> {
  try {
    const encodedKeyword = encodeURIComponent(keyword);
    const url = `https://news.google.com/rss/search?q=${encodedKeyword}&hl=en`;

    const feed = await rssParser.parseURL(url);

    return (feed.items ?? []).map((item) => ({
      title: item.title ?? '',
      link: item.link ?? '',
      source: 'google-news',
      publishedAt: item.pubDate ?? null,
      snippet: item.contentSnippet ?? null,
    }));
  } catch (error) {
    console.error(
      `[GoogleNews] Failed to fetch news for keyword "${keyword}":`,
      error
    );
    return [];
  }
}

// ---------- Reddit ----------

export async function fetchRedditPosts(
  subreddit: string
): Promise<NewsItem[]> {
  try {
    const url = `https://www.reddit.com/r/${subreddit}/new.json?limit=25`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'OddsLens/1.0 (prediction-market-dashboard)',
      },
    });

    if (!response.ok) {
      throw new Error(
        `Reddit API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    const posts = data?.data?.children ?? [];

    return posts.map(
      (child: { data: { title: string; permalink: string; created_utc: number; selftext: string } }) => {
        const post = child.data;
        return {
          title: post.title,
          link: `https://www.reddit.com${post.permalink}`,
          source: `reddit:r/${subreddit}`,
          publishedAt: post.created_utc
            ? new Date(post.created_utc * 1000).toISOString()
            : null,
          snippet: post.selftext?.slice(0, 300) || null,
        };
      }
    );
  } catch (error) {
    console.error(
      `[Reddit] Failed to fetch posts from r/${subreddit}:`,
      error
    );
    return [];
  }
}

// ---------- Aggregate ----------

const NEWS_KEYWORDS = ['prediction market', 'polymarket', 'kalshi'];
const SUBREDDITS = ['polymarket', 'PredictionMarkets'];

export async function fetchAllNews(): Promise<NewsItem[]> {
  try {
    const googlePromises = NEWS_KEYWORDS.map((kw) => fetchGoogleNews(kw));
    const redditPromises = SUBREDDITS.map((sub) => fetchRedditPosts(sub));

    const results = await Promise.allSettled([
      ...googlePromises,
      ...redditPromises,
    ]);

    const allItems: NewsItem[] = [];

    for (const result of results) {
      if (result.status === 'fulfilled') {
        allItems.push(...result.value);
      }
    }

    // Deduplicate by link
    const seen = new Set<string>();
    return allItems.filter((item) => {
      if (seen.has(item.link)) return false;
      seen.add(item.link);
      return true;
    });
  } catch (error) {
    console.error('[News] Failed to fetch all news:', error);
    return [];
  }
}
