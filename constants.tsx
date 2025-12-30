
import { ProductionStep, Priority } from './types';

export const PRODUCTION_STEPS: ProductionStep[] = [
  { id: 1, name: "Corte CNC", hasInspection: true, estimatedTime: 8 },
  { id: 2, name: "Montagem", hasInspection: true, estimatedTime: 10 },
  { id: 3, name: "Soldagem", hasInspection: true, estimatedTime: 12 },
  { id: 4, name: "Pintura e Jateamento", hasInspection: true, estimatedTime: 6 },
  { id: 5, name: "Estoque", hasInspection: true, estimatedTime: 4 },
  { id: 6, name: "Expedição", hasInspection: true, estimatedTime: 4 },
];

export const PRIORITY_COLORS = {
  [Priority.LOW]: 'bg-slate-100 text-slate-700',
  [Priority.MEDIUM]: 'bg-blue-100 text-blue-700',
  [Priority.HIGH]: 'bg-orange-100 text-orange-700',
  [Priority.URGENT]: 'bg-red-100 text-red-700 font-bold',
};
