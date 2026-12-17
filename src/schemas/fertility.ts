// Core domain schemas — Fertility Tracker (Lane A, FT-003)
// All timestamps are ISO-8601 UTC strings. All measurements carry units.

export interface Cycle {
  id: string;
  userId: string;
  startDate: string;        // YYYY-MM-DD (first day of period)
  endDate?: string;         // YYYY-MM-DD (last day of period)
  averageLength?: number;   // days, derived from history
  lutealPhaseLength?: number; // days, derived
  createdAt: string;
  updatedAt: string;
}

export interface PeriodDay {
  id: string;
  cycleId: string;
  date: string;             // YYYY-MM-DD
  flowIntensity: 'none' | 'light' | 'medium' | 'heavy';
  spotting: boolean;
  cramps: boolean;
  createdAt: string;
}

export interface FertileWindow {
  id: string;
  cycleId: string;
  startDate: string;        // YYYY-MM-DD
  endDate: string;          // YYYY-MM-DD
  peakDay?: string;         // YYYY-MM-DD (estimated ovulation day)
  confidence: 'low' | 'medium' | 'high';
  method: 'calendar' | 'symptothermal' | 'bbt' | 'manual';
  createdAt: string;
}

export interface OvulationMarker {
  id: string;
  cycleId: string;
  date: string;             // YYYY-MM-DD
  type: 'predicted' | 'observed' | 'confirmed';
  source: 'bbt-shift' | 'lh-kit' | 'cervical-mucus' | 'calendar-estimate' | 'user-declared';
  createdAt: string;
}

export interface BBTEntry {
  id: string;
  cycleId: string;
  date: string;             // YYYY-MM-DD
  temperatureCelsius: number;
  unit: 'C' | 'F';
  timeTaken?: string;       // HH:MM
  notes?: string;
  createdAt: string;
}

export interface CervicalMucusEntry {
  id: string;
  cycleId: string;
  date: string;             // YYYY-MM-DD
  type: 'dry' | 'sticky' | 'creamy' | 'watery' | 'eggwhite';
  sensation?: 'dry' | 'moist' | 'wet' | 'slippery';
  createdAt: string;
}

export interface SymptomEntry {
  id: string;
  cycleId: string;
  date: string;             // YYYY-MM-DD
  symptom: string;          // free text or controlled vocabulary
  severity: 'mild' | 'moderate' | 'severe';
  notes?: string;
  createdAt: string;
}

export interface MoodEntry {
  id: string;
  cycleId: string;
  date: string;             // YYYY-MM-DD
  mood: string;             // free text or controlled vocabulary
  intensity: number;        // 1-5
  notes?: string;
  createdAt: string;
}

export interface AIInsightCard {
  id: string;
  cycleId?: string;
  userId: string;
  date: string;             // YYYY-MM-DD
  title: string;
  body: string;
  type: 'pattern' | 'nudge' | 'prediction' | 'disclaimer';
  confidence: 'low' | 'medium' | 'high';
  dataSnapshot?: Record<string, unknown>; // privacy-safe aggregate only
  dismissed: boolean;
  createdAt: string;
}

// Legacy/sync envelope for persistence adapter swappability
export interface PersistedRecord<T> {
  type: string;
  id: string;
  data: T;
  version: number;
  updatedAt: string;
}
