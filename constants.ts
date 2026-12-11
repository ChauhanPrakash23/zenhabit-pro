
import { Habit } from './types';

export const COLORS = [
  '#FCA5A5', // red-300
  '#FCD34D', // amber-300
  '#86EFAC', // green-300
  '#93C5FD', // blue-300
  '#C4B5FD', // violet-300
  '#F9A8D4', // pink-300
  '#A5F3FC', // cyan-300
];

export const DEFAULT_HABITS: Habit[] = [
  { id: '1', name: 'Morning Exercise', color: '#FCA5A5', type: 'daily' },
  { id: '2', name: 'Meditate 10m', color: '#FCD34D', type: 'daily' },
  { id: '3', name: 'Reading', color: '#86EFAC', type: 'daily' },
  { id: '4', name: 'Plan Week Ahead', color: '#93C5FD', type: 'weekly' },
];
