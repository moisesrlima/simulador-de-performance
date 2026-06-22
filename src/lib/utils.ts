import { OperatorRole } from '../types';

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

let idCounter = 1;
export function generateId() {
  return `req-${idCounter++}`;
}

export const formatHours = (ticks: number) => {
  if (isNaN(ticks) || ticks === 0) return '0h';
  return `${ticks}h`;
};
