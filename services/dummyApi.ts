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

export type ZipCode = {
  /** Five-digit Berlin postal code. */
  zip: string;
  /** Viertel name. */
  area: string;
  city: string;
};

// Each Viertel with the zip codes it covers, separated by spaces.
const ZIP_GROUPS: readonly (readonly [string, string])[] = [
  ['Mitte', '10115 10117 10119 10178 10179'],
  ['Friedrichshain', '10243 10245 10247 10249'],
  ['Prenzlauer Berg', '10405 10407 10409 10435 10437 10439'],
  ['Moabit', '10551 10553 10555 10557 10559'],
  ['Charlottenburg', '10585 10587 10589 10623 10625 10627 10629'],
  ['Wilmersdorf', '10707 10709 10711 10713 10715 10717 10719'],
  ['Tiergarten', '10777 10779 10781 10783 10785 10787 10789'],
  ['Schöneberg', '10823 10825 10827 10829'],
  ['Kreuzberg', '10961 10963 10965 10967 10969 10997 10999'],
  ['Neukölln', '12043 12045 12047 12049 12051 12053 12055 12057 12059'],
  ['Tempelhof', '12099 12101 12103 12105 12107 12109'],
  ['Steglitz', '12157 12159 12161 12163 12165 12167 12169'],
  ['Lichterfelde', '12203 12205 12207 12209'],
  ['Lankwitz', '12247 12249'],
  ['Marienfelde', '12277 12279'],
  ['Lichtenrade', '12305 12307 12309'],
  ['Britz', '12347 12349 12351 12353 12355 12357 12359'],
  ['Treptow', '12435 12437 12439'],
  ['Oberschöneweide', '12459'],
  ['Adlershof', '12487 12489'],
  ['Altglienicke', '12524 12526 12529'],
  ['Schönefeld', '12527'],
  ['Köpenick', '12555 12557 12559'],
  ['Friedrichshagen', '12587'],
  ['Rahnsdorf', '12589'],
  ['Mahlsdorf', '12619 12621 12623 12627 12629'],
  ['Marzahn', '12679 12681 12683 12685 12687 12689'],
  ['Hohenschönhausen', '13051 13053 13055 13057 13059'],
  ['Weißensee', '13086 13088 13089'],
  ['Buch', '13125 13127 13129'],
  ['Pankow', '13156 13158 13159 13187 13189'],
  ['Wedding', '13347 13349 13351 13353 13355 13357 13359'],
  ['Reinickendorf', '13403 13405 13407 13409'],
  ['Wittenau', '13435 13437 13439'],
  ['Frohnau', '13465 13467 13469'],
  ['Tegel', '13503 13505 13507 13509'],
  ['Spandau', '13581 13583 13585 13587 13589 13591 13593 13595 13597 13599'],
  ['Siemensstadt', '13629'],
  ['Westend', '14050 14052 14053 14055 14057 14059'],
  ['Kladow', '14089'],
  ['Wannsee', '14109'],
  ['Nikolassee', '14129'],
  ['Zehlendorf', '14163 14165 14167 14169'],
  ['Dahlem', '14193 14195 14197 14199'],
];

const ZIP_CODES: readonly ZipCode[] = ZIP_GROUPS.flatMap(([area, zips]) =>
  zips.split(' ').map((zip) => ({ zip, area, city: 'Berlin' })),
).sort((a, b) => a.zip.localeCompare(b.zip));

/** Every Berlin zip code with its Viertel name. */
export function getBerlinZipCodes(): Promise<ZipCode[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(ZIP_CODES.map((entry) => ({ ...entry })));
    }, FAKE_DELAY_MS);
  });
}

/** Berlin sample rows for every one-hour slot, filtered like getAreas. */
export function getBerlinRows(query?: string): Promise<BerlinRow[]> {
  const term = (query ?? '').trim().toLowerCase();
  return new Promise((resolve) => {
    setTimeout(() => {
      const matches = BERLIN_ROWS.filter(
        (row) =>
          term === '' ||
          row.area.toLowerCase().includes(term) ||
          row.city.toLowerCase().includes(term) ||
          row.zip.includes(term),
      );
      resolve(matches.map((row) => ({ ...row })));
    }, FAKE_DELAY_MS);
  });
}
