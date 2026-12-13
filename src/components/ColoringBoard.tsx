import type { PointerEvent } from 'react';
import { useRef } from 'react';
import type { ColoringDrawing } from '../data/drawingTypes';
import { soundEngine } from '../game/soundEffects';
import type { SparkleCanvasHandle } from './SparkleCanvas';
import { SparkleCanvas } from './SparkleCanvas';

interface ColoringBoardProps {
  drawing: ColoringDrawing;
  zoneAnswers: Record<string, number>;
  coloredZones: Record<string, string>;
  wrongZoneId: string | null;
  sparkleBrushActive: boolean;
  brushColor: string;
  onClickZone: (zoneId: string) => void;
  sparkleRef: React.RefObject<SparkleCanvasHandle | null>;
}

export function ColoringBoard({
  drawing,
  zoneAnswers,
  coloredZones,
  wrongZoneId,
  sparkleBrushActive,
  brushColor,
  onClickZone,
  sparkleRef,
}: ColoringBoardProps) {
  const lastSparkleSoundRef = useRef(0);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!sparkleBrushActive && e.buttons === 0) return;
    sparkleRef.current?.trailAtClient(e.clientX, e.clientY, brushColor);
    const now = performance.now();
    if (now - lastSparkleSoundRef.current > 180) {
      lastSparkleSoundRef.current = now;
      soundEngine.playBrushSparkle();
    }
  };

  return (
    <div
      data-testid="coloring-board"
      onPointerMove={handlePointerMove}
      onPointerDown={(e) => {
        sparkleRef.current?.trailAtClient(e.clientX, e.clientY, brushColor);
      }}
      className="relative w-full aspect-[400/340] max-h-[580px] rounded-3xl border-[5px] border-slate-900 bg-white shadow-xl overflow-hidden select-none touch-manipulation"
    >
      <SparkleCanvas ref={sparkleRef} />

      <svg
        viewBox="0 0 400 340"
        className="w-full h-full block"
        role="img"
        aria-label={`Dessin à colorier : ${drawing.title}`}
      >
        {/* Clean white drawing paper */}
        <rect x="0" y="0" width="400" height="340" fill="#FFFFFF" />

        {/* Colorable zone shapes */}
        {drawing.zones.map((zone) => {
          const fillHex = coloredZones[zone.id];
          const isColored = Boolean(fillHex);
          const isWrong = wrongZoneId === zone.id;
          const answerNum = zoneAnswers[zone.id];

          return (
            <path
              key={zone.id}
              d={zone.d}
              fill={isColored ? fillHex : isWrong ? '#FEE2E2' : '#FFFFFF'}
              stroke={isWrong ? '#DC2626' : '#0F172A'}
              strokeWidth={isWrong ? 4.5 : 3.2}
              strokeLinejoin="round"
              strokeLinecap="round"
              role="button"
              tabIndex={0}
              data-zone-answer={answerNum}
              aria-label={`Réponse ${answerNum} (${zone.label})${isColored ? ', déjà coloriée' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (isColored) {
                  sparkleRef.current?.burstAtRatio(
                    zone.center.x / 400,
                    zone.center.y / 340,
                    fillHex,
                    16
                  );
                  soundEngine.playBrushSparkle();
                  return;
                }
                onClickZone(zone.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (!isColored) onClickZone(zone.id);
                }
              }}
              className={`cursor-pointer transition-colors duration-150 focus:outline-none ${
                isColored ? '' : 'hover:fill-amber-50'
              }`}
            />
          );
        })}

        {/* Non-interactive decorative line-art details (eyes, smiles, stars, outlines) */}
        <g className="pointer-events-none">
          {drawing.details.map((detail, idx) => (
            <path
              key={idx}
              d={detail.d}
              fill={detail.fill ?? 'none'}
              stroke={detail.stroke ?? 'none'}
              strokeWidth={detail.strokeWidth ?? 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Answer numbers rendered ABOVE details with white halo so they are always 100% legible */}
        <g className="pointer-events-none">
          {drawing.zones.map((zone) => {
            if (coloredZones[zone.id]) return null;
            const isWrong = wrongZoneId === zone.id;
            const answerNum = zoneAnswers[zone.id];

            return (
              <text
                key={`label-${zone.id}`}
                x={zone.center.x}
                y={zone.center.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={String(answerNum).length >= 3 ? '15' : '18'}
                fontWeight="800"
                fontFamily="ui-rounded, 'SF Pro Rounded', system-ui, sans-serif"
                fill={isWrong ? '#B91C1C' : '#0F172A'}
                stroke="#FFFFFF"
                strokeWidth="4"
                style={{ paintOrder: 'stroke fill' }}
                className="tabular-nums"
              >
                {answerNum}
              </text>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
