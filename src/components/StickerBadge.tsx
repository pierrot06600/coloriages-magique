import type { StickerDef } from '../data/stickers';

interface StickerBadgeProps {
  sticker: StickerDef;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export function StickerBadge({ sticker, unlocked, size = 'md', onClick }: StickerBadgeProps) {
  const dims =
    size === 'sm'
      ? 'w-14 h-14'
      : size === 'lg'
        ? 'w-28 h-28'
        : 'w-20 h-20';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={unlocked ? `Autocollant : ${sticker.title}` : `Autocollant verrouillé : ${sticker.unlockHint}`}
      className={`group relative rounded-2xl border-4 border-white shadow-md flex items-center justify-center transition-transform duration-150 ${
        onClick ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default'
      } ${dims}`}
      style={{
        backgroundColor: unlocked ? sticker.bg : '#E2E8F0',
      }}
    >
      <svg viewBox="0 0 64 64" className={`w-4/5 h-4/5 ${unlocked ? '' : 'opacity-25 grayscale'}`}>
        {sticker.svgPaths.map((p, i) => (
          <path
            key={i}
            d={p.d}
            fill={p.fill}
            stroke={p.stroke ?? 'none'}
            strokeWidth={p.strokeWidth ?? 0}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      {unlocked && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-300 border-2 border-white shadow-xs"
        />
      )}
    </button>
  );
}
