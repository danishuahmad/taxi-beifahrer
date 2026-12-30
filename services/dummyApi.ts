export type Demand = 'low' | 'medium' | 'high';

export type Area = {
  id: string;
  name: string;
  city: string;
  /** Profit score from 0 to 100. */
  profitScore: number;
  demand: Demand;
};

export const FAKE_DELAY_MS = 300;

const AREAS: readonly Area[] = [
  {
    id: 'berlin-mitte',
    name: 'Mitte',
    city: 'Berlin',
    profitScore: 88,
    demand: 'high',
  },
  {
    id: 'berlin-kreuzberg',
    name: 'Kreuzberg',
    city: 'Berlin',
    profitScore: 74,
    demand: 'medium',
  },
  {
    id: 'hamburg-altona',
    name: 'Altona',
    city: 'Hamburg',
    profitScore: 69,
    demand: 'medium',
  },
  {
    id: 'hamburg-st-pauli',
    name: 'St. Pauli',
    city: 'Hamburg',
    profitScore: 91,
    demand: 'high',
  },
  {
    id: 'munich-schwabing',
    name: 'Schwabing',
    city: 'Munich',
    profitScore: 77,
    demand: 'high',
  },
  {
    id: 'munich-giesing',
    name: 'Giesing',
    city: 'Munich',
    profitScore: 42,
    demand: 'low',
  },
  {
    id: 'cologne-ehrenfeld',
    name: 'Ehrenfeld',
    city: 'Cologne',
    profitScore: 55,
    demand: 'medium',
  },
];

export function getAreas(query?: string): Promise<Area[]> {
  const term = (query ?? '').trim().toLowerCase();
  return new Promise((resolve) => {
    setTimeout(() => {
      const matches = AREAS.filter(
        (area) =>
          term === '' ||
          area.name.toLowerCase().includes(term) ||
          area.city.toLowerCase().includes(term),
      );
      resolve(matches.map((area) => ({ ...area })));
    }, FAKE_DELAY_MS);
  });
}

export type Busyness = 'quiet' | 'busy' | 'veryBusy';

export type BerlinRow = {
  /** Start hour of the one-hour slot, 0 to 23. */
  slot: number;
  area: string;
  city: string;
  zip: string;
  events: number;
  busyness: Busyness;
};

const BERLIN_AREAS: readonly { area: string; zip: string; base: number }[] = [
  { area: 'Berlin Hauptbahnhof', zip: '10557', base: 3 },
  { area: 'Mitte', zip: '10117', base: 5 },
  { area: 'Prenzlauer Berg', zip: '10405', base: 1 },
  { area: 'Friedrichshain', zip: '10243', base: 4 },
  { area: 'Kreuzberg', zip: '10961', base: 2 },
  { area: 'Charlottenburg', zip: '10585', base: 0 },
  { area: 'Schöneberg', zip: '10827', base: 6 },
  { area: 'Neukölln', zip: '12043', base: 2 },
];

function busynessFor(events: number): Busyness {
  if (events >= 5) return 'veryBusy';
  if (events >= 3) return 'busy';
  return 'quiet';
}

const BERLIN_ROWS: readonly BerlinRow[] = Array.from(
  { length: 24 },
  (_, slot) =>
    BERLIN_AREAS.map(({ area, zip, base }) => {
      const events = (base + slot * 3) % 8;
      return {
        slot,
        area,
        city: 'Berlin',
        zip,
        events,
        busyness: busynessFor(events),
      };
    }),
).flat();

/** Berlin sample rows for every one-hour slot, filtered like getAreas. */
export function getBerlinRows(query?: string): Promise<BerlinRow[]> {
  const term = (query ?? '').trim().toLowerCase();
  return new Promise((resolve) => {
    setTimeout(() => {
      const matches = BERLIN_ROWS.filter(
        (row) =>
          term === '' ||
          row.area.toLowerCase().includes(term) ||
          row.city.toLowerCase().includes(term),
      );
      resolve(matches.map((row) => ({ ...row })));
    }, FAKE_DELAY_MS);
  });
}
