import {
  FAKE_DELAY_MS,
  getBerlinRows,
  getBerlinZipCodes,
} from '../services/dummyApi';

async function loadZips() {
  const promise = getBerlinZipCodes();
  await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS);
  return promise;
}

async function loadRows(query?: string) {
  const promise = getBerlinRows(query);
  await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS);
  return promise;
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('getBerlinZipCodes', () => {
  it('AC1: is async and resolves only after FAKE_DELAY_MS', async () => {
    const promise = getBerlinZipCodes();
    expect(promise).toBeInstanceOf(Promise);
    let done = false;
    void promise.then(() => {
      done = true;
    });
    await jest.advanceTimersByTimeAsync(FAKE_DELAY_MS - 1);
    expect(done).toBe(false);
    await jest.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
  });

  it('AC1: entries have zip, area and city and are JSON-serialisable', async () => {
    const list = await loadZips();
    for (const entry of list) {
      expect(Object.keys(entry).sort()).toEqual(['area', 'city', 'zip']);
    }
    expect(JSON.parse(JSON.stringify(list))).toEqual(list);
  });

  it('AC1: changing a returned list does not change the next call', async () => {
    const first = await loadZips();
    const snapshot = JSON.stringify(first);
    first[0].zip = '99999';
    first.pop();
    first.push({ zip: '00000', area: 'X', city: 'Y' });
    expect(JSON.stringify(await loadZips())).toBe(snapshot);
  });

  it('AC2: zips are unique 5-digit codes, all in Berlin', async () => {
    const list = await loadZips();
    for (const e of list) {
      expect(e.zip).toMatch(/^\d{5}$/);
      expect(e.city).toBe('Berlin');
      expect(e.area.length).toBeGreaterThan(0);
    }
    expect(new Set(list.map((e) => e.zip)).size).toBe(list.length);
  });

  it('AC2: includes 10243 Friedrichshain', async () => {
    expect(await loadZips()).toContainEqual({
      zip: '10243',
      area: 'Friedrichshain',
      city: 'Berlin',
    });
  });

  it('AC2: has about 190 entries', async () => {
    const { length } = await loadZips();
    expect(length).toBeGreaterThanOrEqual(170);
    expect(length).toBeLessThanOrEqual(210);
  });
});

describe('getBerlinRows with a zip query', () => {
  it('AC8: "10243" returns only rows with zip 10243', async () => {
    const rows = await loadRows('10243');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.zip === '10243')).toBe(true);
  });

  it('AC9: no query returns all areas; "Mitte" and "Berlin" match as before', async () => {
    const all = await loadRows();
    expect(new Set(all.map((r) => r.area)).size).toBe(8);
    const mitte = await loadRows('Mitte');
    expect(mitte.length).toBeGreaterThan(0);
    expect(mitte.every((r) => r.area === 'Mitte')).toBe(true);
    expect(await loadRows('Berlin')).toHaveLength(all.length);
  });
});
