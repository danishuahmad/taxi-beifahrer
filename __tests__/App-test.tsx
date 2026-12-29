import { render } from '@testing-library/react-native';

import App from '../App';

describe('<App />', () => {
  test('shows the app name', async () => {
    const { getByText } = await render(<App />);

    expect(getByText('Taxi Beifahrer')).toBeTruthy();
  });
});
