import { render, screen } from '@testing-library/react-native';

import { LostMap } from '../components/LostMap';

test('draws a picture that screen readers skip', async () => {
  await render(<LostMap />);
  const hidden = { includeHiddenElements: true };
  expect(JSON.stringify(screen.toJSON())).toContain('RNSVGPath');
  expect(screen.queryByText(/./, hidden)).toBeNull();
});
