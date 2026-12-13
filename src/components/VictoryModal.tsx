import { ArrowRight, Home, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import type { StickerDef } from '../data/stickers';
import { StickerBadge } from './StickerBadge';

interface VictoryModalProps {
  drawingTitle: string;
  zonesCount: number;
  errorsCount: number;
  nextChallengeHint: string;
  isTableCompleted: boolean;
  unlockedSticker: StickerDef;
  isNewSticker: boolean;
  onNextDrawing: () => void;
  onReplay: () => void;
  onOpenAlbum: () => void;
}

export function VictoryModal({
  drawingTitle,
  zonesCount,
  errorsCount,
  nextChallengeHint,
  isTableCompleted,
  unlockedSticker,
  isNewSticker,
  onNextDrawing,
  onReplay,
  onOpenAlbum,
}: VictoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl border-4 border-amber-300 animate-pop-bloom">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 mb-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>{isTableCompleted ? 'Table terminée (4/4) !' : 'Dessin terminé !'}</span>
        </div>

        <h2 id="victory-title" className="text-3xl font-bold text-slate-900">
          Bravo l&apos;artiste !
        </h2>
        <p className="text-sm text-slate-600 mt-0.5">{drawingTitle}</p>

        {/* Sticker Reward Showcase */}
        <div className="my-4 flex flex-col items-center gap-2 rounded-2xl bg-amber-50 border border-amber-200 p-4">
          <span className="text-xs font-bold text-amber-800">
            {isNewSticker ? 'Nouvel autocollant débloqué !' : 'Autocollant gagné !'}
          </span>
          <StickerBadge sticker={unlockedSticker} unlocked size="lg" />
          <span className="text-base font-bold text-slate-900">{unlockedSticker.title}</span>
        </div>

        {/* Mastery Metrics */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
            <div className="text-xs text-slate-500 font-semibold">Zones coloriées</div>
            <div className="text-2xl font-bold text-emerald-600 tabular-nums">{zonesCount}</div>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
            <div className="text-xs text-slate-500 font-semibold">Erreurs</div>
            <div
              className={`text-2xl font-bold tabular-nums ${
                errorsCount === 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {errorsCount}
            </div>
          </div>
        </div>

        {/* Next Level or Return to Selection Preview */}
        <div
          className={`mb-4 px-3.5 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold ${
            isTableCompleted
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <TrendingUp
            className={`w-4 h-4 shrink-0 ${
              isTableCompleted ? 'text-emerald-600' : 'text-sky-600'
            }`}
          />
          <span>{isTableCompleted ? nextChallengeHint : `Suivant : ${nextChallengeHint}`}</span>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onNextDrawing}
            className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-base shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {isTableCompleted ? (
              <>
                <Home className="w-5 h-5" />
                <span>Choisir une autre table</span>
              </>
            ) : (
              <>
                <span>Niveau suivant</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Rejouer</span>
            </button>
            <button
              type="button"
              onClick={onOpenAlbum}
              className="py-2.5 px-4 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-sm transition-colors cursor-pointer"
            >
              Mon Album
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
