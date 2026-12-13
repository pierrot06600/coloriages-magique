import type { Operator } from '../game/mathEngine';
import type { ColoringDrawing } from './drawingTypes';
import { ADDITION_DRAWINGS } from './drawingsAddition';
import { SUBTRACTION_DRAWINGS } from './drawingsSubtraction';
import { MULTIPLICATION_DRAWINGS } from './drawingsMultiplication';

export const ALL_DRAWINGS: ColoringDrawing[] = [
  ...ADDITION_DRAWINGS,
  ...SUBTRACTION_DRAWINGS,
  ...MULTIPLICATION_DRAWINGS,
];

export function getDrawingsByOperator(operator: Operator): ColoringDrawing[] {
  if (operator === '+') return ADDITION_DRAWINGS;
  if (operator === '-') return SUBTRACTION_DRAWINGS;
  return MULTIPLICATION_DRAWINGS;
}

export function getDrawingById(id: string): ColoringDrawing {
  return ALL_DRAWINGS.find((d) => d.id === id) ?? ADDITION_DRAWINGS[0];
}
