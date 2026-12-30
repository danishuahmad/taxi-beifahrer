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
