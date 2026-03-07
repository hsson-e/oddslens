import type { PlatformId } from '@/types/market';
import { PLATFORMS } from '@/types/market';

interface PlatformBadgeProps {
  platformId: PlatformId;
}

export default function PlatformBadge({ platformId }: PlatformBadgeProps) {
  const platform = PLATFORMS[platformId];

  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none text-white"
      style={{ backgroundColor: platform.color }}
    >
      {platform.name}
    </span>
  );
}
