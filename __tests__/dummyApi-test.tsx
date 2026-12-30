import {
  type Area,
  type BerlinRow,
  FAKE_DELAY_MS,
  getAreas,
  getBerlinRows,
} from '../services/dummyApi';

async function load(query?: string): Promise<Area[]> {
  const promise = getAreas(query);
  await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS);
  return promise;
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('dummyApi', () => {
  it('AC1: exports an async getAreas function returning a promise', async () => {
    expect(typeof getAreas).toBe('function');
    const promise = getAreas();
    expect(promise).toBeInstanceOf(Promise);
    await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS);
    await promise;
  });

  it('AC1: the Area type has the five fields', async () => {
    const [first] = await load();
    const area: Area = first;
    expect(Object.keys(area).sort()).toEqual(
      ['city', 'demand', 'id', 'name', 'profitScore'].sort(),
    );
  });

  it('AC2: resolves with at least five areas with correctly typed fields', async () => {
    const areas = await load();
    expect(areas.length).toBeGreaterThanOrEqual(5);
    for (const area of areas) {
      expect(typeof area.id).toBe('string');
      expect(area.id).not.toBe('');
      expect(typeof area.name).toBe('string');
      expect(area.name).not.toBe('');
      expect(typeof area.city).toBe('string');
      expect(area.city).not.toBe('');
      expect(typeof area.profitScore).toBe('number');
      expect(area.profitScore).toBeGreaterThanOrEqual(0);
      expect(area.profitScore).toBeLessThanOrEqual(100);
      expect(['low', 'medium', 'high']).toContain(area.demand);
    }
  });

  it('AC2: ids are unique', async () => {
    const areas = await load();
    expect(new Set(areas.map((a) => a.id)).size).toBe(areas.length);
  });

  it('AC3: filters by name or city, ignoring case', async () => {
    const all = await load();
    const target = all[0];
    const byName = await load(target.name.slice(0, 3));
    expect(byName.length).toBeGreaterThan(0);
    expect(byName.some((a) => a.id === target.id)).toBe(true);
    for (const a of byName) {
      const hay = `${a.name}|${a.city}`.toLowerCase();
      expect(hay).toContain(target.name.slice(0, 3).toLowerCase());
    }

    const byCity = await load(target.city);
    expect(byCity.length).toBeGreaterThan(0);
    for (const a of byCity) {
      expect(a.city.toLowerCase()).toContain(target.city.toLowerCase());
    }
    expect(byCity).toHaveLength(
      all.filter((a) => a.city === target.city).length,
    );
    expect(byCity.length).toBeLessThan(all.length);
  });

  it('AC3: upper case and lower case give the same result', async () => {
    const all = await load();
    const text = all[0].city;
    const lower = await load(text.toLowerCase());
    const upper = await load(text.toUpperCase());
    expect(upper.length).toBeGreaterThan(0);
    expect(upper).toEqual(lower);
  });

  it('AC3: matches a name fragment even when it does not appear in the city', async () => {
    const all = await load();
    const target = all.find(
      (a) => !a.city.toLowerCase().includes(a.name.toLowerCase()),
    )!;
    const result = await load(target.name.toUpperCase());
    expect(result.map((a) => a.id)).toContain(target.id);
  });

  it('AC4: empty query returns the full list', async () => {
    const all = await load();
    expect(await load('')).toEqual(all);
  });

  it('AC4: whitespace-only query returns the full list', async () => {
    const all = await load();
    expect(await load('   ')).toEqual(all);
    expect(await load('\t \n')).toEqual(all);
  });

  it('AC5: no match resolves with an empty list and does not reject', async () => {
    await expect(load('zzzz-no-such-place-123')).resolves.toEqual([]);
  });

  it('AC6: the result survives a JSON round trip', async () => {
    const result = await load();
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    const filtered = await load('a');
    expect(JSON.parse(JSON.stringify(filtered))).toEqual(filtered);
  });

  it('AC7: does not resolve synchronously and stays pending until the delay passes', async () => {
    expect(FAKE_DELAY_MS).toBeGreaterThan(0);
    const onResolve = jest.fn();
    const promise = getAreas().then(onResolve);
    await Promise.resolve();
    await Promise.resolve();
    expect(onResolve).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS - 1);
    expect(onResolve).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(1);
    await promise;
    expect(onResolve).toHaveBeenCalledTimes(1);
  });

  it('AC7: the fake delay is about 300ms and fake timers can skip it', async () => {
    expect(FAKE_DELAY_MS).toBe(300);
    const promise = getAreas('berlin');
    jest.runAllTimers();
    const result = await promise;
    expect(result.length).toBeGreaterThan(0);
  });

  it('AC8: mutating a returned list or its objects does not affect later calls', async () => {
    const first = await load();
    const snapshot = JSON.parse(JSON.stringify(first)) as Area[];

    first[0].name = 'CHANGED';
    first[0].profitScore = -1;
    first[0].id = 'changed';
    first.pop();
    first.push({
      id: 'x',
      name: 'x',
      city: 'x',
      profitScore: 1,
      demand: 'low',
    });

    const second = await load();
    expect(second).toEqual(snapshot);
    expect(second).not.toBe(first);
  });

  it('AC8: mutating a filtered result does not affect later calls', async () => {
    const first = await load('berlin');
    const snapshot = JSON.parse(JSON.stringify(first)) as Area[];
    first.forEach((a) => {
      a.city = 'Nowhere';
    });
    expect(await load('berlin')).toEqual(snapshot);
  });
});

async function loadBerlin(query?: string): Promise<BerlinRow[]> {
  const promise = getBerlinRows(query);
  await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS);
  return promise;
}

describe('getBerlinRows', () => {
  it('AC14: resolves only after the fake delay', async () => {
    const onResolve = jest.fn();
    const promise = getBerlinRows().then(onResolve);
    await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS - 1);
    expect(onResolve).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    await promise;
    expect(onResolve).toHaveBeenCalledTimes(1);
  });

  it('AC14: returns Berlin rows with slot, area, zip, events and busyness', async () => {
    const rows = await loadBerlin();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(Number.isInteger(row.slot)).toBe(true);
      expect(row.slot).toBeGreaterThanOrEqual(0);
      expect(row.slot).toBeLessThanOrEqual(23);
      expect(row.area).not.toBe('');
      expect(row.zip).toMatch(/^\d{5}$/);
      expect(Number.isInteger(row.events)).toBe(true);
      expect(row.events).toBeGreaterThanOrEqual(0);
      expect(['quiet', 'busy', 'veryBusy']).toContain(row.busyness);
    }
  });

  it('AC14: has every hour slot, each with several areas', async () => {
    const rows = await loadBerlin();
    const slots = new Set(rows.map((r) => r.slot));
    expect(slots.size).toBe(24);
    for (const slot of slots) {
      expect(rows.filter((r) => r.slot === slot).length).toBeGreaterThan(1);
    }
  });

  it('AC14: filters by area name or city, ignoring case; blank means all', async () => {
    const all = await loadBerlin();
    const byName = await loadBerlin('HAUPTBAHNHOF');
    expect(byName.length).toBeGreaterThan(0);
    expect(byName.length).toBeLessThan(all.length);
    for (const r of byName) expect(r.area).toMatch(/hauptbahnhof/i);
    expect(await loadBerlin('berlin')).toEqual(all);
    expect(await loadBerlin('')).toEqual(all);
    expect(await loadBerlin('  \t ')).toEqual(all);
    expect(await loadBerlin('zzzz-nothing')).toEqual([]);
  });

  it('AC14: is JSON-serialisable', async () => {
    const rows = await loadBerlin();
    expect(JSON.parse(JSON.stringify(rows))).toEqual(rows);
  });

  it('AC14: returns copies that callers cannot use to change later results', async () => {
    const first = await loadBerlin();
    const snapshot = JSON.parse(JSON.stringify(first)) as BerlinRow[];
    first[0].area = 'CHANGED';
    first[0].events = -1;
    first.pop();
    expect(await loadBerlin()).toEqual(snapshot);
  });

  it('AC14: getAreas still returns its original seven areas', async () => {
    const areas = await load();
    expect(areas).toHaveLength(7);
    expect(Object.keys(areas[0]).sort()).toEqual(
      ['city', 'demand', 'id', 'name', 'profitScore'].sort(),
    );
  });
});
