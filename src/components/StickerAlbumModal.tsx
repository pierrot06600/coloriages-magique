import { useState } from 'react';
import { Sparkles, Trash2, X } from 'lucide-react';
import { STICKERS, type StickerDef } from '../data/stickers';
import { soundEngine } from '../game/soundEffects';
import type { PlacedSticker } from '../game/storage';
import { StickerBadge } from './StickerBadge';

interface StickerAlbumModalProps {
  unlockedStickers: string[];
  placedStickers: PlacedSticker[];
  onPlaceSticker: (stickerId: string) => void;
  onClearBoard: () => void;
  onClose: () => void;
}

type CollectionTab = 'Tous' | StickerDef['collection'];

export function StickerAlbumModal({
  unlockedStickers,
  placedStickers,
  onPlaceSticker,
  onClearBoard,
  onClose,
}: StickerAlbumModalProps) {
  const [tab, setTab] = useState<CollectionTab>('Tous');
  const [selectedInfo, setSelectedInfo] = useState<StickerDef | null>(null);

  const tabs: CollectionTab[] = ['Tous', 'Ciel & Magie', 'Animaux Rigolos', 'Aventures & Fête'];
  const visibleStickers =
    tab === 'Tous' ? STICKERS : STICKERS.filter((s) => s.collection === tab);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-title"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 md:p-8 shadow-2xl border-4 border-amber-200">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="album-title" className="text-2xl md:text-3xl font-bold text-slate-900">
              Mon Album d&apos;Autocollants
            </h2>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              {unlockedStickers.length} / {STICKERS.length} autocollants collectionnés · Clique sur un autocollant débloqué pour le coller sur ton tableau !
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'album d'autocollants"
            className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Interactive Reward Board */}
        <div className="mb-6 rounded-2xl bg-gradient-to-br from-sky-50 via-amber-50 to-rose-50 border-2 border-dashed border-amber-300 p-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Mon Tableau d&apos;Autocollants ({placedStickers.length})</span>
            </div>
            {placedStickers.length > 0 && (
              <button
                type="button"
                onClick={onClearBoard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold border border-rose-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Vider le tableau
              </button>
            )}
          </div>
          <div className="relative h-36 md:h-44 rounded-xl bg-white/80 border border-amber-200/70 overflow-hidden">
            {placedStickers.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500 text-center px-4">
                Touche n&apos;importe quel autocollant brillant ci-dessous pour le coller ici !
              </div>
            ) : (
              placedStickers.map((item) => {
                const def = STICKERS.find((s) => s.id === item.stickerId);
                if (!def) return null;
                return (
                  <div
                    key={item.instanceId}
                    style={{
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute animate-pop-bloom"
                  >
                    <StickerBadge sticker={def} unlocked size="sm" />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Collection Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t
                  ? 'bg-amber-400 text-slate-900 shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {selectedInfo && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950 font-semibold">
            {unlockedStickers.includes(selectedInfo.id)
              ? `${selectedInfo.title} ajouté sur ton tableau !`
              : `${selectedInfo.title} — ${selectedInfo.unlockHint}`}
          </div>
        )}

        {/* Sticker Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
          {visibleStickers.map((sticker) => {
            const isUnlocked = unlockedStickers.includes(sticker.id);
            return (
              <div
                key={sticker.id}
                className="flex flex-col items-center text-center gap-1.5 p-2 rounded-2xl bg-slate-50 border border-slate-100"
              >
                <StickerBadge
                  sticker={sticker}
                  unlocked={isUnlocked}
                  size="md"
                  onClick={() => {
                    setSelectedInfo(sticker);
                    if (isUnlocked) {
                      soundEngine.playStickerTap();
                      onPlaceSticker(sticker.id);
                    } else {
                      soundEngine.playWrongAnswer();
                    }
                  }}
                />
                <span className="text-xs font-bold text-slate-800 leading-tight line-clamp-2">
                  {isUnlocked ? sticker.title : '???'}
                </span>
                <span className="text-[11px] text-slate-500 leading-tight">
                  {isUnlocked ? sticker.collection : sticker.unlockHint}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
