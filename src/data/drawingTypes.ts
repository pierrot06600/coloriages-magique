import type { Operator } from '../game/mathEngine';

export interface DrawingZone {
  id: string;
  label: string;
  d: string;
  center: { x: number; y: number };
  targetColor: string;
  colorName: string;
}

export interface ColoringDrawing {
  id: string;
  title: string;
  operator: Operator;
  theme: string;
  bgTint: string;
  zones: DrawingZone[];
  /** Non-interactive decorative line art (eyes, smiles, stars, details) */
  details: Array<{
    d: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
  }>;
}

export const PALETTE_SWATCHES = [
  { hex: '#FF595E', name: 'Rouge Fraise' },
  { hex: '#FF924C', name: 'Orange Mandarine' },
  { hex: '#FFCA3A', name: 'Jaune Soleil' },
  { hex: '#8AC926', name: 'Vert Pomme' },
  { hex: '#2EC4B6', name: 'Turquoise Lagon' },
  { hex: '#1982C4', name: 'Bleu Ciel' },
  { hex: '#6A4C93', name: 'Violet Magique' },
  { hex: '#FF70A6', name: 'Rose Bonbon' },
  { hex: '#F4A261', name: 'Caramel Doux' },
  { hex: '#A78BFA', name: 'Lavande' },
];
