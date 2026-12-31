import { fireEvent, render, screen } from '@testing-library/react-native';
import { ScrollView, Text } from 'react-native';

import { ScrollArea } from '../components/ScrollArea';

const BUTTON = { name: 'Scroll to bottom' };

async function showArea(contentHeight: number) {
  await render(
    <ScrollArea testID="scroll-area">
      <Text>Content</Text>
    </ScrollArea>,
  );
  const area = screen.getByTestId('scroll-area');
  await fireEvent(area, 'layout', { nativeEvent: { layout: { height: 800 } } });
  await fireEvent(area, 'contentSizeChange', 390, contentHeight);
  return area;
}

const scrollTo = (area: Parameters<typeof fireEvent>[0], y: number) =>
  fireEvent(area, 'scroll', { nativeEvent: { contentOffset: { x: 0, y } } });

afterEach(() => jest.restoreAllMocks());

test('a long list has a button that scrolls to the end', async () => {
  const scrollToEnd = jest
    .spyOn(ScrollView.prototype, 'scrollToEnd')
    .mockImplementation(() => {});
  await showArea(2000);
  expect(screen.getByText('Content')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', BUTTON));
  expect(scrollToEnd).toHaveBeenCalledTimes(1);
});

test('the button goes away at the end and comes back above it', async () => {
  const area = await showArea(2000);
  await scrollTo(area, 1200);
  expect(screen.queryByRole('button', BUTTON)).toBeNull();
  await scrollTo(area, 600);
  expect(screen.getByRole('button', BUTTON)).toBeTruthy();
});

test('a list that fits has no button', async () => {
  await showArea(800);
  expect(screen.queryByRole('button', BUTTON)).toBeNull();
});
