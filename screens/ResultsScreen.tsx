import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';

import { BerlinMap } from '../components/BerlinMap';
import { Button } from '../components/Button';
import { nextSlots, ResultsList } from '../components/ResultsList';
import { Screen } from '../components/Screen';
import { Text } from '../components/Text';
import {
  type BerlinRow,
  type Busyness,
  getBerlinRows,
} from '../services/dummyApi';
import { colors, wideBreakpoint } from '../theme/theme';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; rows: BerlinRow[] };

export function ResultsScreen() {
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ q?: string | string[] }>();
  const query = Array.isArray(params.q) ? params.q[0] : params.q;
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [startHour] = useState(() => new Date().getHours());
  const isWide = width >= wideBreakpoint;

  useEffect(() => {
    let active = true;
    getBerlinRows(query).then(
      (rows) => active && setState({ status: 'ready', rows }),
      () => active && setState({ status: 'error' }),
    );
    return () => {
      active = false;
    };
  }, [query, attempt]);

  let body;
  if (state.status === 'loading') {
    body = (
      <View
        className="items-center gap-3 py-10"
        accessibilityRole="progressbar"
      >
        <ActivityIndicator color={colors.secondary} />
        <Text>Loading areas...</Text>
      </View>
    );
  } else if (state.status === 'error') {
    body = (
      <View className="items-center gap-3 py-10">
        <Text accessibilityRole="alert">Could not load the areas.</Text>
        <Button
          label="Try again"
          accessibilityLabel="Try again"
          onPress={() => {
            setState({ status: 'loading' });
            setAttempt((n) => n + 1);
          }}
        />
      </View>
    );
  } else {
    const first = nextSlots(state.rows, startHour)[0];
    const levels: Record<string, Busyness> = {};
    first?.rows.forEach((row) => {
      levels[row.zip] = row.busyness;
    });
    body = (
      <View
        testID="results-layout"
        className={`w-full gap-6 ${isWide ? 'flex-row items-start' : 'flex-col'}`}
      >
        <View className={isWide ? 'flex-1' : 'w-full'}>
          <BerlinMap levels={levels} />
        </View>
        <View className={isWide ? 'flex-1' : 'w-full'}>
          {first ? (
            <ResultsList rows={state.rows} startHour={startHour} />
          ) : (
            <Text>No areas found</Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <Screen className="justify-start p-0">
      <ScrollView
        className="w-full flex-1"
        contentContainerClassName="w-full max-w-6xl self-center gap-6 p-6"
      >
        <Text variant="heading" accessibilityRole="header">
          Busy areas in Berlin
        </Text>
        {body}
      </ScrollView>
    </Screen>
  );
}
