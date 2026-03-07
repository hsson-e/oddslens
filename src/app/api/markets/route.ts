import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const supabase = createServerSupabase();
  const { searchParams } = new URL(request.url);

  const platform = searchParams.get('platform');
  const status = searchParams.get('status') || 'open';
  const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 500);
  const offset = parseInt(searchParams.get('offset') || '0');

  let query = supabase
    .from('markets')
    .select('*', { count: 'exact' })
    .eq('status', status)
    .order('volume', { ascending: false, nullsFirst: false })
    .range(offset, offset + limit - 1);

  if (platform) {
    query = query.eq('platform_id', platform);
  }

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    markets: data || [],
    total: count || 0,
    offset,
    limit,
  });
}
