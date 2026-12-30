import {
  areaRows,
  busiest,
  eventsText,
  hourText,
  nextSlots,
  outlookText,
  rangeText,
} from '../components/slots';
import type { BerlinRow, Busyness } from '../services/dummyApi';

function row(slot: number, events: number, zip = '10117'): BerlinRow {
  let busyness: Busyness = 'quiet';
  if (events >= 3) busyness = 'busy';
  if (events >= 5) busyness = 'veryBusy';
  return { slot, events, busyness, zip, area: `Area ${zip}`, city: 'Berlin' };
}

const fullDay = Array.from({ length: 24 }, (_, hour) => [
  row(hour, 1, '10557'),
  row(hour, 6, '10405'),
  row(hour, 3, '10117'),
]).flat();

test('lists the next 6 hours and wraps past midnight', () => {
  const hours = (start: number) => nextSlots(fullDay, start).map((s) => s.hour);
  expect(hours(10)).toEqual([10, 11, 12, 13, 14, 15]);
  expect(hours(22)).toEqual([22, 23, 0, 1, 2, 3]);
});

test('sorts each hour from busiest to quietest, then by events', () => {
  const rows = [row(8, 0, 'a'), row(8, 5, 'b'), row(8, 4, 'c'), row(8, 7, 'd')];
  expect(nextSlots(rows, 8)[0].rows.map((r) => r.zip)).toEqual([
    'd',
    'b',
    'c',
    'a',
  ]);
});

test('keeps an hour without areas as an empty hour', () => {
  expect(nextSlots([], 8)).toHaveLength(6);
  expect(nextSlots([], 8)[0].rows).toEqual([]);
});

test('collects one area over the hours, in time order', () => {
  const rows = areaRows(nextSlots(fullDay, 22), '10405');
  expect(rows.map((r) => r.slot)).toEqual([22, 23, 0, 1, 2, 3]);
  expect(new Set(rows.map((r) => r.zip))).toEqual(new Set(['10405']));
});

test('the busiest hour wins, and the earliest one in a tie', () => {
  expect(busiest([row(8, 1), row(9, 6), row(10, 7)]).slot).toBe(10);
  expect(busiest([row(8, 1), row(9, 6), row(10, 6)]).slot).toBe(9);
});

test('writes hours, ranges and event counts', () => {
  expect(hourText(9)).toBe('09:00');
  expect(rangeText(23)).toBe('23:00 to 00:00');
  expect([0, 1, 2].map(eventsText)).toEqual([
    'No events',
    '1 event',
    '2 events',
  ]);
});

test('says how an area develops', () => {
  expect(outlookText([row(8, 0), row(9, 3), row(10, 6), row(11, 7)])).toBe(
    'Quiet now, very busy at 10:00.',
  );
  expect(outlookText([row(8, 6), row(9, 7)])).toBe('Very busy now.');
  expect(outlookText([row(8, 0), row(9, 1)])).toBe('Quiet now.');
});
