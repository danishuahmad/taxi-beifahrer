import { fireEvent, render, screen } from '@testing-library/react-native';

import { ResultsHeader } from '../components/ResultsHeader';

const FIELD = 'Search a city or area';

test('shows the current search and sends a new one without extra spaces', async () => {
  const onSearch = jest.fn();
  await render(
    <ResultsHeader query="Mitte" onSearch={onSearch} onBack={jest.fn()} wide />,
  );
  const field = screen.getByLabelText(FIELD);
  expect(field.props.value).toBe('Mitte');
  await fireEvent.changeText(field, ' Kreuzberg ');
  expect(onSearch).not.toHaveBeenCalled();
  await fireEvent(field, 'submitEditing');
  expect(onSearch).toHaveBeenCalledWith('Kreuzberg');
});

test('has a back button', async () => {
  const onBack = jest.fn();
  await render(
    <ResultsHeader
      query=""
      onSearch={jest.fn()}
      onBack={onBack}
      wide={false}
    />,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(onBack).toHaveBeenCalledTimes(1);
});
