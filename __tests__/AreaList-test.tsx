import { render, screen, within } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { AreaList } from '../components/AreaList';
import { nextSlots } from '../components/slots';

const base = { city: 'Berlin' };
const slots = nextSlots(
  [
    {
      ...base,
      slot: 8,
      area: 'Mitte',
      zip: '10117',
      events: 1,
      busyness: 'quiet',
    },
    {
      ...base,
      slot: 8,
      area: 'Kreuzberg',
      zip: '10961',
      events: 6,
      busyness: 'veryBusy',
    },
    {
      ...base,
      slot: 9,
      area: 'Mitte',
      zip: '10117',
      events: 4,
      busyness: 'busy',
    },
    {
      ...base,
      slot: 9,
      area: 'Kreuzberg',
      zip: '10961',
      events: 0,
      busyness: 'quiet',
    },
  ],
  8,
);
const BARS_NOTE = 'Bars show the next 6 hours';

function setWidth(width: number) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 });
}

afterEach(() => jest.restoreAllMocks());

test('shows each area once with its events, zip code and level', async () => {
  await render(<AreaList slots={slots} selected={0} />);
  const mitte = within(screen.getByTestId('area-10117'));
  expect(mitte.getByText('Mitte')).toBeTruthy();
  expect(mitte.getByText('1 event, 10117')).toBeTruthy();
  expect(mitte.getByText('Quiet')).toBeTruthy();
  const kreuzberg = within(screen.getByTestId('area-10961'));
  expect(kreuzberg.getByText('6 events, 10961')).toBeTruthy();
  expect(kreuzberg.getByText('Very busy')).toBeTruthy();
});

test.each([
  [0, ['Kreuzberg', 'Mitte']],
  [1, ['Mitte', 'Kreuzberg']],
])('hour %d lists the busiest area first', async (selected, order) => {
  await render(<AreaList slots={slots} selected={selected} />);
  const names = screen.getAllByText(/^(Mitte|Kreuzberg)$/);
  expect(names.map((node) => node.props.children)).toEqual(order);
});

test('leaves out the bars on very narrow phones', async () => {
  setWidth(320);
  const { unmount } = await render(<AreaList slots={slots} selected={0} />);
  expect(screen.queryByText(BARS_NOTE)).toBeNull();
  await unmount();
  setWidth(390);
  await render(<AreaList slots={slots} selected={0} />);
  expect(screen.getByText(BARS_NOTE)).toBeTruthy();
});
