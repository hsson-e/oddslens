import { Activity, BarChart3, ArrowLeftRight, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface HeroSummaryCardsProps {
  stats: {
    activeMarkets: number;
    volume24h: number;
    maxSpread: number;
    platformCount: number;
  };
}

function formatVolume(v: number): string {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
  return `$${v.toFixed(0)}`;
}

const cards = [
  {
    key: 'activeMarkets' as const,
    label: 'Active Markets',
    icon: Activity,
    format: (v: number) => v.toLocaleString(),
    color: 'text-[#6366F1]',
    bg: 'bg-[#6366F1]/10',
  },
  {
    key: 'volume24h' as const,
    label: '24h Volume',
    icon: BarChart3,
    format: formatVolume,
    color: 'text-[#8B5CF6]',
    bg: 'bg-[#8B5CF6]/10',
  },
  {
    key: 'maxSpread' as const,
    label: 'Max Spread',
    icon: ArrowLeftRight,
    format: (v: number) => `${(v * 100).toFixed(1)}%p`,
    color: 'text-[#06B6D4]',
    bg: 'bg-[#06B6D4]/10',
  },
  {
    key: 'platformCount' as const,
    label: 'Platforms',
    icon: Globe,
    format: (v: number) => String(v),
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
  },
];

export default function HeroSummaryCards({ stats }: HeroSummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, format, color, bg }) => (
        <Card key={key}>
          <CardContent className="flex items-center gap-3">
            <div className={`rounded-lg p-2.5 ${bg}`}>
              <Icon className={`size-5 ${color}`} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-lg font-bold text-foreground">
                {format(stats[key])}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
