// Pure, unit-testable cycle math utilities (Lane A, FT-010 / FT-011)

export type CycleDay = { date: string; length: number };

/** Compute cycle lengths between consecutive period start dates (in days). */
export function cycleLengths(starts: string[]): number[] {
  const sorted = [...starts].sort();
  const out: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const a = new Date(sorted[i - 1]).getTime();
    const b = new Date(sorted[i]).getTime();
    out.push(Math.round((b - a) / 86400000));
  }
  return out;
}

/** Average cycle length; null if fewer than 2 starts. */
export function averageCycleLength(starts: string[]): number | null {
  const lens = cycleLengths(starts);
  if (!lens.length) return null;
  return lens.reduce((s, n) => s + n, 0) / lens.length;
}

/** Most recent cycle length (last interval). */
export function lastCycleLength(starts: string[]): number | null {
  const lens = cycleLengths(starts);
  return lens.length ? lens[lens.length - 1] : null;
}

/** Estimate ovulation day from a cycle start + length (luteal phase default 14 days). */
export function estimateOvulation(startDate: string, cycleLength = 28, lutealPhase = 14): string | null {
  const start = new Date(startDate);
  if (isNaN(start.getTime())) return null;
  const ovulationMs = start.getTime() + (cycleLength - lutealPhase) * 86400000;
  return formatDate(ovulationMs);
}

/** Fertile window: 5 days before ovulation through ovulation day. */
export function fertileWindow(startDate: string, cycleLength = 28, lutealPhase = 14): { start: string; end: string; peak: string | null } | null {
  const ovulation = estimateOvulation(startDate, cycleLength, lutealPhase);
  if (!ovulation) return null;
  const ovMs = new Date(ovulation).getTime();
  const startMs = ovMs - 5 * 86400000;
  return { start: formatDate(startMs), end: ovulation, peak: ovulation };
}

/** Given today and cycle start/length, compute current cycle day and phase. */
export function cycleDayAndPhase(today: string, startDate: string, cycleLength = 28): { cycleDay: number | null; phase: string; fertile: boolean } {
  const todayMs = new Date(today).getTime();
  const startMs = new Date(startDate).getTime();
  if (isNaN(todayMs) || isNaN(startMs)) return { cycleDay: null, phase: 'unknown', fertile: false };
  const day = Math.floor((todayMs - startMs) / 86400000) + 1;
  const fw = fertileWindow(startDate, cycleLength);
  const fertile = fw ? todayMs >= new Date(fw.start).getTime() && todayMs <= new Date(fw.end).getTime() : false;
  let phase: string;
  if (day <= 0) phase = 'pre-cycle';
  else if (day <= 5) phase = 'menstruation';
  else if (day <= (fw ? 12 : 14)) phase = 'follicular';
  else if (fw && day >= (fw.peak ? Math.floor((new Date(fw.peak).getTime() - startMs) / 86400000) + 1 : day)) phase = 'ovulation';
  else phase = 'luteal';
  return { cycleDay: day, phase, fertile };
}

/** Edge-case: irregular-cycle flag (std dev of cycle lengths > threshold). */
export function isIrregular(starts: string[], threshold = 6): boolean {
  const lens = cycleLengths(starts);
  if (lens.length < 2) return false;
  const mean = lens.reduce((s, n) => s + n, 0) / lens.length;
  const variance = lens.reduce((s, n) => s + Math.pow(n - mean, 2), 0) / lens.length;
  return Math.sqrt(variance) > threshold;
}

function formatDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}
