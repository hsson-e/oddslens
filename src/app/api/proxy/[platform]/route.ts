import { NextRequest, NextResponse } from 'next/server';

const PLATFORM_BASE_URLS: Record<string, string> = {
  polymarket: 'https://gamma-api.polymarket.com',
  metaculus: 'https://www.metaculus.com/api2',
  kalshi: 'https://trading-api.kalshi.com/trade-api/v2',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform } = await params;

  const baseUrl = PLATFORM_BASE_URLS[platform];
  if (!baseUrl) {
    return NextResponse.json(
      { error: `Unknown platform: ${platform}` },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path') ?? '';

  // Build the upstream URL with remaining query params
  const upstreamUrl = new URL(`${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`);

  searchParams.forEach((value, key) => {
    if (key !== 'path') {
      upstreamUrl.searchParams.append(key, value);
    }
  });

  try {
    const upstream = await fetch(upstreamUrl.toString(), {
      headers: {
        Accept: 'application/json',
      },
    });

    const data = await upstream.json();

    return NextResponse.json(data, {
      status: upstream.status,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  } catch (error) {
    console.error(`[Proxy] Error fetching from ${platform}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch from upstream API' },
      { status: 502 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
