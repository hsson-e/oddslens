'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { PLATFORMS } from '@/types/market';
import type { PriceHistory } from '@/types/market';

interface Props {
  priceHistories: PriceHistory[];
}

export function ProbabilityChartClient({ priceHistories }: Props) {
  if (priceHistories.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No price history available.
      </p>
    );
  }

  // Merge all platform timelines into unified data points
  // Use the first platform's timestamps as the reference
  const reference = priceHistories[0].points;

  const chartData = reference.map((point, idx) => {
    const row: Record<string, string | number> = {
      time: new Date(point.timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
      }),
    };

    for (const ph of priceHistories) {
      const p = ph.points[idx];
      if (p) {
        row[ph.platformId] = Math.round(p.probability * 1000) / 10; // as percent
      }
    }

    return row;
  });

  // Only show every 24th point (daily) for readability
  const sampled = chartData.filter((_, i) => i % 24 === 0 || i === chartData.length - 1);

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={sampled} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 11 }}
          stroke="hsl(var(--muted-foreground))"
        />
        <YAxis
          domain={[0, 100]}
          tickFormatter={(v: number) => `${v}%`}
          tick={{ fontSize: 11 }}
          stroke="hsl(var(--muted-foreground))"
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            borderColor: 'hsl(var(--border))',
            borderRadius: 8,
            fontSize: 12,
          }}
          formatter={(value) => [`${Number(value).toFixed(1)}%`]}
        />
        <Legend />
        {priceHistories.map((ph) => (
          <Line
            key={ph.platformId}
            type="monotone"
            dataKey={ph.platformId}
            name={PLATFORMS[ph.platformId].name}
            stroke={PLATFORMS[ph.platformId].color}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
