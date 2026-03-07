import { NextRequest, NextResponse } from 'next/server';
import { fetchAllNews } from '@/lib/fetchers/news';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Verify CRON_SECRET if set
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const news = await fetchAllNews();

    return NextResponse.json({
      success: true,
      syncedAt: new Date().toISOString(),
      count: news.length,
      items: news,
      note: 'Demo mode - data not persisted to Supabase',
    });
  } catch (error) {
    console.error('[SyncNews] Failed:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
