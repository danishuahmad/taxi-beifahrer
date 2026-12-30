import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { AreaList } from '../components/AreaList';
import { Button } from '../components/Button';
import { HourList } from '../components/HourList';
import { HourPicker } from '../components/HourPicker';
import { MapCard } from '../components/MapCard';
import { ResultsHeader } from '../components/ResultsHeader';
import {
  areaRows,
  busiest,
  hourText,
  nextSlots,
  outlookText,
  rangeText,
  type Slot,
} from '../components/slots';
import { Text } from '../components/Text';
import { type BerlinRow, getBerlinRows } from '../services/dummyApi';
import { colors, pageGradientColors, wideBreakpoint } from '../theme/theme';

// The answer to one request. While the key is not the current one, it is old.
type Answer = { key: string; rows: BerlinRow[] | null };

function Title({
  title,
  line,
  wide,
}: Readonly<{ title: string; line: string; wide: boolean }>) {
  return (
    <View className="gap-1.5">
      <Text variant={wide ? 'pageWide' : 'page'} accessibilityRole="header">
        {title}
      </Text>
      <Text className="text-umber">{line}</Text>
    </View>
  );
}

function Columns({
  wide,
  children,
}: Readonly<{ wide: boolean; children: [React.ReactNode, React.ReactNode] }>) {
  return (
    <View
      testID="results-layout"
      className={`w-full gap-6 ${wide ? 'min-h-0 flex-1 flex-row' : 'flex-col'}`}
    >
      {wide ? (
        <>
          <View className="min-h-0 flex-1">{children[0]}</View>
          <ScrollView className="min-h-0 flex-1" testID="results-list">
            {children[1]}
          </ScrollView>
        </>
      ) : (
        <>
          <View className="w-full">{children[0]}</View>
          <View className="w-full">{children[1]}</View>
        </>
      )}
    </View>
  );
}

// One area: its next hours, and when to be there.
function OneArea({
  rows,
  wide,
}: Readonly<{ rows: BerlinRow[]; wide: boolean }>) {
  const best = busiest(rows);
  return (
    <>
      <Title
        title={best.area}
        line={`${best.zip} ${best.city}. ${outlookText(rows)}`}
        wide={wide}
      />
      <Columns wide={wide}>
        <MapCard
          title="Best time to go"
          pick={{
            label: 'Be there at',
            name: hourText(best.slot),
            events: best.events,
          }}
          pins={[best]}
          wide={wide}
        />
        <HourList rows={rows} />
      </Columns>
    </>
  );
}

// Several areas, one hour at a time.
function ManyAreas({
  slots,
  wide,
}: Readonly<{ slots: Slot[]; wide: boolean }>) {
  const [selected, setSelected] = useState(0);
  const { hour, rows } = slots[selected];
  const best = rows.at(0);
  return (
    <>
      <View
        className={
          wide
            ? 'flex-row flex-wrap items-end justify-between gap-x-10 gap-y-5'
            : 'gap-5'
        }
      >
        <Title
          title="Busy areas in Berlin"
          line="Pick an hour to see where to drive."
          wide={wide}
        />
        <View className={wide ? 'min-w-96 max-w-lg flex-1' : 'w-full'}>
          <HourPicker
            hours={slots.map((slot) => slot.hour)}
            selected={selected}
            onSelect={setSelected}
          />
        </View>
      </View>
      <Columns wide={wide}>
        <MapCard
          title={rangeText(hour)}
          pick={
            best && {
              label: 'Best pick',
              name: best.area,
              events: best.events,
            }
          }
          pins={rows}
          wide={wide}
        />
        {best ? (
          <AreaList slots={slots} selected={selected} />
        ) : (
          <Text>No areas found</Text>
        )}
      </Columns>
    </>
  );
}

function Results({
  rows,
  startHour,
  wide,
}: Readonly<{ rows: BerlinRow[]; startHour: number; wide: boolean }>) {
  const slots = nextSlots(rows, startHour);
  const zips = new Set(rows.map((row) => row.zip));
  const [only] = zips;
  const single = zips.size === 1 ? areaRows(slots, only) : [];
  return single.length > 0 ? (
    <OneArea rows={single} wide={wide} />
  ) : (
    <ManyAreas slots={slots} wide={wide} />
  );
}

export function ResultsScreen() {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string | string[] }>();
  const query = Array.isArray(params.q) ? params.q[0] : params.q;
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [startHour] = useState(() => new Date().getHours());
  const wide = width >= wideBreakpoint;
  const key = `${attempt} ${query ?? ''}`;

  useEffect(() => {
    let active = true;
    getBerlinRows(query).then(
      (rows) => active && setAnswer({ key, rows }),
      () => active && setAnswer({ key, rows: null }),
    );
    return () => {
      active = false;
    };
  }, [query, key]);

  let body;
  if (answer?.key !== key) {
    body = (
      <View
        className="items-center gap-3 py-10"
        accessible
        accessibilityRole="progressbar"
      >
        <ActivityIndicator color={colors.secondary} />
        <Text>Loading areas...</Text>
      </View>
    );
  } else if (answer.rows === null) {
    body = (
      <View className="items-center gap-3 py-10">
        <Text accessibilityRole="alert">Could not load the areas.</Text>
        <Button
          label="Try again"
          accessibilityLabel="Try again"
          onPress={() => setAttempt((n) => n + 1)}
        />
      </View>
    );
  } else {
    body = (
      <Results key={key} rows={answer.rows} startHour={startHour} wide={wide} />
    );
  }

  const content = (
    <>
      <LinearGradient
        colors={pageGradientColors}
        style={StyleSheet.absoluteFill}
      />
      <View
        className={`w-full max-w-6xl gap-6 self-center ${wide ? 'min-h-0 flex-1 px-6 pb-8 pt-7' : 'px-4 pb-8 pt-14'}`}
      >
        <ResultsHeader
          key={query}
          query={query ?? ''}
          onSearch={(text) => router.setParams({ q: text || undefined })}
          onBack={() =>
            router.canGoBack() ? router.back() : router.replace('/')
          }
          wide={wide}
        />
        <View className={wide ? 'min-h-0 flex-1 gap-6' : 'gap-6'}>{body}</View>
      </View>
    </>
  );

  // Wide: the window holds the page and only the list scrolls.
  return (
    <View className="w-full flex-1 bg-ivoryLight">
      {wide ? (
        <View testID="results-page" className="min-h-[600px] flex-1">
          {content}
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="min-h-full"
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      )}
    </View>
  );
}
