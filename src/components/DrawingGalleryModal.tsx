import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { getDrawingsByOperator } from '../data/drawingsIndex';
import type { Operator } from '../game/mathEngine';

interface DrawingGalleryModalProps {
  currentOperator: Operator;
  currentDrawingId: string;
  completedDrawings: string[];
  onSelectDrawing: (drawingId: string, operator: Operator) => void;
  onClose: () => void;
}

const OP_TABS: Array<{ op: Operator; label: string }> = [
  { op: '+', label: 'Addition (+)' },
  { op: '-', label: 'Soustraction (−)' },
  { op: '×', label: 'Multiplication (×)' },
];

export function DrawingGalleryModal({
  currentOperator,
  currentDrawingId,
  completedDrawings,
  onSelectDrawing,
  onClose,
}: DrawingGalleryModalProps) {
  const [tabOp, setTabOp] = useState<Operator>(currentOperator);
  const drawings = getDrawingsByOperator(tabOp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 md:p-8 shadow-2xl border-4 border-sky-200">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="gallery-title" className="text-2xl md:text-3xl font-bold text-slate-900">
              Choisis ton Dessin Magique
            </h2>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              10 dessins par table · 30 dessins au total ({completedDrawings.length}/30 terminés)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la galerie de dessins"
            className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Operator Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {OP_TABS.map((item) => (
            <button
              key={item.op}
              type="button"
              onClick={() => setTabOp(item.op)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tabOp === item.op
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* 10 Drawings Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {drawings.map((drawing, index) => {
            const isDone = completedDrawings.includes(drawing.id);
            const isCurrent = drawing.id === currentDrawingId;

            return (
              <button
                key={drawing.id}
                type="button"
                onClick={() => onSelectDrawing(drawing.id, tabOp)}
                className={`group relative flex flex-col items-center p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                  isCurrent
                    ? 'border-sky-500 bg-sky-50 shadow-md'
                    : 'border-slate-200 bg-white hover:border-sky-300 hover:shadow-sm'
                }`}
              >
                <div
                  className="w-full aspect-[400/340] rounded-xl overflow-hidden border border-slate-200 mb-2"
                  style={{ backgroundColor: drawing.bgTint }}
                >
                  <svg viewBox="0 0 400 340" className="w-full h-full">
                    {drawing.zones.map((z) => (
                      <path
                        key={z.id}
                        d={z.d}
                        fill={isDone ? z.targetColor : '#FFFFFF'}
                        stroke="#1E293B"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                    ))}
                    {drawing.details.map((det, i) => (
                      <path
                        key={i}
                        d={det.d}
                        fill={det.fill ?? 'none'}
                        stroke={det.stroke ?? 'none'}
                        strokeWidth={det.strokeWidth ?? 2}
                      />
                    ))}
                  </svg>
                </div>

                <span className="text-xs font-bold text-slate-800 leading-snug">
                  {index + 1}. {drawing.title}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">{drawing.theme}</span>

                {isDone && (
                  <span
                    aria-label="Terminé"
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
