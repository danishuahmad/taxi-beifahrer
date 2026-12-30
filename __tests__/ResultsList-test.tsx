import fs from 'node:fs';
import path from 'node:path';

import { render } from '@testing-library/react-native';

import { nextSlots, ResultsList } from '../components/ResultsList';
import type { BerlinRow, Busyness } from '../services/dummyApi';

function row(
  slot: number,
  zip: string,
  area: string,
  events: number,
  busyness: Busyness,
): BerlinRow {
  return { slot, zip, area, events, busyness, city: 'Berlin' };
}

function fullDay(): BerlinRow[] {
  return Array.from({ length: 24 }, (_, slot) => [
    row(slot, '10557', 'Hauptbahnhof', 1, 'quiet'),
    row(slot, '10117', 'Mitte', 3, 'busy'),
    row(slot, '10405', 'Prenzlauer Berg', 6, 'veryBusy'),
  ]).flat();
}

const source = fs.readFileSync(
  path.resolve(__dirname, '..', 'components/ResultsList.tsx'),
  'utf8',
);

describe('<ResultsList />', () => {
  test('AC5: a row shows time range, zip, area, events and label', async () => {
    const { getByText } = await render(
      <ResultsList
        rows={[row(13, '10557', 'Berlin Hauptbahnhof', 3, 'busy')]}
        startHour={13}
      />,
    );
    expect(getByText('13:00 - 14:00')).toBeTruthy();
    expect(getByText('10557')).toBeTruthy();
    expect(getByText('Berlin Hauptbahnhof')).toBeTruthy();
    expect(getByText('3 Events Nearby')).toBeTruthy();
    expect(getByText('Busy')).toBeTruthy();
  });

  test('AC5: the three busyness labels are Quiet, Busy and Very Busy', async () => {
    const { getByText } = await render(
      <ResultsList
        rows={[
          row(9, '10557', 'A', 0, 'quiet'),
          row(9, '10117', 'B', 3, 'busy'),
          row(9, '10405', 'C', 6, 'veryBusy'),
        ]}
        startHour={9}
      />,
    );
    expect(getByText('Quiet')).toBeTruthy();
    expect(getByText('Busy')).toBeTruthy();
    expect(getByText('Very Busy')).toBeTruthy();
  });

  test('AC5: the last hour of the day reads 23:00 - 00:00', async () => {
    const { getByText } = await render(
      <ResultsList rows={[row(23, '10557', 'A', 1, 'quiet')]} startHour={23} />,
    );
    expect(getByText('23:00 - 00:00')).toBeTruthy();
  });

  test('AC6: shows 6 one-hour slots starting at the current hour', async () => {
    const { getAllByText, queryByText } = await render(
      <ResultsList rows={fullDay()} startHour={10} />,
    );
    for (const h of [10, 11, 12, 13, 14, 15]) {
      expect(getAllByText(`${h}:00 - ${h + 1}:00`).length).toBeGreaterThan(0);
    }
    expect(queryByText('09:00 - 10:00')).toBeNull();
    expect(queryByText('16:00 - 17:00')).toBeNull();
    expect(getAllByText(/Events Nearby/)).toHaveLength(18);
  });

  test('AC6: slots wrap past midnight', () => {
    expect(nextSlots(fullDay(), 22).map((s) => s.slot)).toEqual([
      22, 23, 0, 1, 2, 3,
    ]);
    expect(nextSlots(fullDay(), 5).map((s) => s.slot)).toEqual([
      5, 6, 7, 8, 9, 10,
    ]);
  });

  test('AC6: within a slot rows go from busiest to quietest', async () => {
    const rows = [
      row(8, '10557', 'QuietPlace', 0, 'quiet'),
      row(8, '10405', 'VeryPlace', 7, 'veryBusy'),
      row(8, '10117', 'BusyPlace', 4, 'busy'),
    ];
    expect(nextSlots(rows, 8)[0].rows.map((r) => r.busyness)).toEqual([
      'veryBusy',
      'busy',
      'quiet',
    ]);
    const { toJSON } = await render(<ResultsList rows={rows} startHour={8} />);
    const json = JSON.stringify(toJSON());
    expect(json.indexOf('VeryPlace')).toBeLessThan(json.indexOf('BusyPlace'));
    expect(json.indexOf('BusyPlace')).toBeLessThan(json.indexOf('QuietPlace'));
  });

  test('AC6: slots appear in time order', async () => {
    const rows = [
      row(11, '10557', 'LaterArea', 7, 'veryBusy'),
      row(10, '10117', 'EarlierArea', 0, 'quiet'),
    ];
    const { toJSON } = await render(<ResultsList rows={rows} startHour={10} />);
    const json = JSON.stringify(toJSON());
    expect(json.indexOf('EarlierArea')).toBeLessThan(json.indexOf('LaterArea'));
  });

  test('AC15: no hex colours or inline font size, spacing or radius values', () => {
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(source).not.toMatch(/fontSize\s*:/);
    expect(source).not.toMatch(
      /\b(padding|margin|gap|borderRadius)\w*\s*:\s*\d/,
    );
    expect(source).not.toMatch(/\b(?:text|p|m|gap|rounded)-\[\d/);
  });
});
