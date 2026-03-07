'use client';

import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from 'recharts';
import type { PriceHistory } from '@/types/market';
import { PLATFORMS } from '@/types/market';

interface ProbabilityChartProps {
  histories: PriceHistory[];
}

type Period = '24h' | '7d' | '30d';

const PERIOD_MS: Record<Period, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

export default function ProbabilityChart({
  histories,
}: ProbabilityChartProps) {
  const [period, setPeriod] = useState<Period>('7d');

  const { chartData, platforms } = useMemo(() => {
    const cutoff = Date.now() - PERIOD_MS[period];
    const platformIds = histories.map((h) => h.platformId);

    // Collect all timestamps across all platforms within the period
    const timestampSet = new Set<string>();
    for (const h of histories) {
      for (const p of h.points) {
        if (new Date(p.timestamp).getTime() >= cutoff) {
          timestampSet.add(p.timestamp);
        }
      }
    }

    const sortedTimestamps = Array.from(timestampSet).sort();

    // Build chart data: each row has a timestamp and one key per platform
    const data = sortedTimestamps.map((ts) => {
      const row: Record<string, number | string> = { timestamp: ts };
      for (const h of histories) {
        const point = h.points.find((p) => p.timestamp === ts);
        if (point) {
          row[h.platformId] = +(point.probability * 100).toFixed(2);
        }
      }

      // Compute spread (max - min) for the area fill
      const vals = platformIds
        .map((pid) => row[pid] as number | undefined)
        .filter((v): v is number => v !== undefined);
      if (vals.length >= 2) {
        row._spreadMin = Math.min(...vals);
        row._spreadMax = Math.max(...vals);
      }

      return row;
    });

    return { chartData: data, platforms: platformIds };
  }, [histories, period]);

  const formatXAxis = (ts: string) => {
    const d = new Date(ts);
    if (period === '24h') {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Period selector */}
      <div className="flex gap-1">
        {(['24h', '7d', '30d'] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              period === p
                ? 'bg-foreground text-background'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-[300px] w-full sm:h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
          >
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatXAxis}
              tick={{ fontSize: 11 }}
              stroke="currentColor"
              opacity={0.3}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fontSize: 11 }}
              stroke="currentColor"
              opacity={0.3}
              width={45}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-card, #fff)',
                border: '1px solid var(--color-border, #e5e7eb)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelFormatter={(ts) =>
                new Date(String(ts)).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              }
              formatter={(value, name) => [
                `${Number(value).toFixed(1)}%`,
                PLATFORMS[String(name) as keyof typeof PLATFORMS]?.name ?? String(name),
              ]}
            />

            {/* Spread area */}
            {chartData.some((d) => d._spreadMin !== undefined) && (
              <Area
                dataKey="_spreadMax"
                stroke="none"
                fill="#6366F1"
                fillOpacity={0.06}
                baseValue="dataMin"
                type="monotone"
                isAnimationActive={false}
              />
            )}

            {/* Platform lines */}
            {platforms.map((pid) => (
              <Line
                key={pid}
                type="monotone"
                dataKey={pid}
                stroke={PLATFORMS[pid].color}
                strokeWidth={2}
                dot={false}
                connectNulls
                name={pid}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4">
        {platforms.map((pid) => (
          <div key={pid} className="flex items-center gap-1.5">
            <div
              className="size-2.5 rounded-full"
              style={{ backgroundColor: PLATFORMS[pid].color }}
            />
            <span className="text-xs text-muted-foreground">
              {PLATFORMS[pid].name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
