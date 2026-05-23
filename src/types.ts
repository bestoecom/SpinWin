export interface Participant {
  id: string;
  name: string;
}

export type SpinState = 'idle' | 'spinning' | 'celebrating';

export const DEFAULT_NAMES = [
  'Aman',
  'Siya',
  'Ravi',
  'Karan',
  'Pooja',
  'Anjali',
  'Deepak',
  'Rahul'
];

export const VIBRANT_COLORS = [
  '#ff0055', // Neon Pink
  '#00ffcc', // Neon Cyan
  '#9900ff', // Neon Purple
  '#3366ff', // Neon Blue
  '#ff9900', // Neon Orange
  '#ff00aa', // Neon Magenta
  '#00ff66', // Neon Green
  '#ffff00', // Neon Yellow
  '#0022ff', // Electric Blue
  '#ff3300'  // Intense Red
];
