import { render } from '@testing-library/react-native';

import { BusyMeter } from '../components/BusyMeter';

test.each([
  ['quiet', 'Quiet'],
  ['busy', 'Busy'],
  ['veryBusy', 'Very busy'],
] as const)('names the level %s', async (level, label) => {
  const { getByText } = await render(<BusyMeter level={level} />);
  expect(getByText(label)).toBeTruthy();
});
