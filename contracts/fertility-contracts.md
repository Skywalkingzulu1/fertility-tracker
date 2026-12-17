# Fertility Tracker — Schema & UI Interface Contract (FT-018)

**Owner:** Mbongiseni (Lane A lead)  
**Status:** Frozen for integration (Belinda FT-021+, Kelsey FT-041+)  
**Branch:** `feat/fertility-tracker-core`

This contract is the integration boundary. Lanes B/C integrate against fixed schemas and UI interfaces; no two lanes edit the same file.

---

## 1. Data schemas (`src/schemas/fertility.ts`)

All timestamps are ISO-8601 UTC strings. IDs are `crypto.randomUUID()` strings.

### Cycle
| Field | Type | Notes |
|---|---|---|
| id | string | |
| userId | string | |
| startDate | string | YYYY-MM-DD, first day of period |
| endDate? | string | YYYY-MM-DD |
| averageLength? | number | days, derived |
| lutealPhaseLength? | number | days, derived |
| createdAt, updatedAt | string | |

### PeriodDay
| Field | Type | Notes |
|---|---|---|
| id | string | |
| cycleId | string | |
| date | string | YYYY-MM-DD |
| flowIntensity | 'none'\|'light'\|'medium'\|'heavy' | |
| spotting, cramps | boolean | |
| createdAt | string | |

### FertileWindow
| Field | Type | Notes |
|---|---|---|
| id | string | |
| cycleId | string | |
| startDate, endDate | string | YYYY-MM-DD |
| peakDay? | string | estimated ovulation day |
| confidence | 'low'\|'medium'\|'high' | |
| method | 'calendar'\|'symptothermal'\|'bbt'\|'manual' | |

### OvulationMarker
| Field | Type |
|---|---|
| id, cycleId, date | string |
| type | 'predicted'\|'observed'\|'confirmed' |
| source | 'bbt-shift'\|'lh-kit'\|'cervical-mucus'\|'calendar-estimate'\|'user-declared' |

### BBTEntry
| Field | Type |
|---|---|
| id, cycleId, date | string |
| temperatureCelsius | number |
| unit | 'C'\|'F' |
| timeTaken? | string | HH:MM |
| notes? | string |

### CervicalMucusEntry
| Field | Type |
|---|---|
| id, cycleId, date | string |
| type | 'dry'\|'sticky'\|'creamy'\|'watery'\|'eggwhite' |
| sensation? | 'dry'\|'moist'\|'wet'\|'slippery' |

### SymptomEntry / MoodEntry
| Field | Type |
|---|---|
| id, cycleId, date | string |
| symptom/mood | string |
| severity/intensity | 'mild'\|'moderate'\|'severe' / number 1-5 |

### AIInsightCard
| Field | Type |
|---|---|
| id, cycleId?, userId, date | string |
| title, body | string |
| type | 'pattern'\|'nudge'\|'prediction'\|'disclaimer' |
| confidence | 'low'\|'medium'\|'high' |
| dataSnapshot? | Record | privacy-safe aggregate only |
| dismissed | boolean |
| createdAt | string |

---

## 2. Storage adapter interface (`src/state/manager.ts`)

`StorageAdapter` — swappable backend:
- `list<T>(entity): Promise<T[]>`
- `get<T>(entity, id): Promise<T \| null>`
- `put<T>(entity, record): Promise<void>`
- `del(entity, id): Promise<void>`
- `batchPut<T>(entity, records): Promise<void>`
- `sync(): Promise<{ pushed, pulled }>`
- `isAvailable(): Promise<boolean>`

Entity kinds: `cycle`, `period-day`, `fertile-window`, `ovulation-marker`, `bbt`, `cervical-mucus`, `symptom`, `mood`, `ai-insight`.

Default: `MemoryStorageAdapter`.

`FertilityStateManager` wraps the adapter, exposes `getState()`, `subscribe(fn)`, `load()`, `put()`, `del()`, `batchPut()`, `sync()`.

---

## 3. Cycle math (`src/lib/cycle-math.ts`) — pure, unit-testable

- `cycleLengths(starts): number[]`
- `averageCycleLength(starts): number \| null`
- `lastCycleLength(starts): number \| null`
- `estimateOvulation(startDate, cycleLength=28, lutealPhase=14): string \| null`
- `fertileWindow(startDate, cycleLength=28, lutealPhase=14): {start,end,peak} \| null`
- `cycleDayAndPhase(today, startDate, cycleLength=28): {cycleDay, phase, fertile}`
- `isIrregular(starts, threshold=6): boolean`

---

## 4. UI interface contract

### Views (templates in `index.html`, routed by `src/ui/app.js`)
| View | Route anchor | Purpose |
|---|---|---|
| Dashboard | `#dashboard` | Today/cycle-day summary, quick actions, AI insights slot |
| Calendar | `#calendar` | Cycle calendar grid (period days, fertile window, ovulation) |
| Check-in | `#checkin` | Daily flow/mood/symptom logger |
| BBT | `#bbt` | BBT & biomarker entry with C/F toggle |
| History | `#history` | Cycle history + trend chart |
| AI | `#ai` | AI insights list |

### Navigation shell
- Header with brand, hamburger nav-toggle (mobile), horizontal nav (desktop).
- Skip-to-content link; ARIA labels on nav/menu/toggle.
- Views toggled via `.active` class; mobile menu opens/closes via `nav-toggle`.

### Components (fixed markup/classes)
- `.today-card` — cycle day badge, phase status, quick-action buttons (`data-action`).
- `.flow-btn.selected` — flow intensity selection (none/light/medium/heavy).
- `#checkin-form`, `#bbt-form` — form submissions log entries (console for now; wired to state manager next).
- `.ai-slot` — AI Insights panel placeholder with loading/empty/disclaimer states.
- `.toast` — non-blocking notifications (`#checkin-toast`).

### Responsive breakpoints
- Mobile-first single column; at `min-width: 640px`, nav becomes horizontal row and padding increases.

---

## 5. Integration notes for Lanes B & C

- **Belinda (Lane B):** do not touch Lane A UI files under `src/`, `index.html`, or `src/ui/app.js`. Integrate auth/session onto protected routes; persist via `StorageAdapter`.
- **Kelsey (Lane C):** build AI prompts/evals in `ai/` and `evals/fertility/`. Expose clean AI service functions matching `AIInsightCard` shape; wire into the `.ai-slot` / `#ai` view.
- Both lanes add to `tests/` without editing Lane A's `tests/unit/cycle-math.test.js`.

---

## 6. File ownership (no-collision protocol)
- Lane A owns: `index.html`, `src/**`, `tests/unit/cycle-math.test.js`, `contracts/fertility-contracts.md`, `docs/`.
- Do not commit directly to `main`; work on feature branches and open PRs for review.
