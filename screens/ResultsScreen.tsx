import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AreaList } from '../components/AreaList';
import { DrivingTaxi } from '../components/DrivingTaxi';
import { HourList } from '../components/HourList';
import { HourPicker } from '../components/HourPicker';
import { LostMap } from '../components/LostMap';
import { headingHeight, MapCard } from '../components/MapCard';
import { MessageCard } from '../components/MessageCard';
import { ResultsHeader } from '../components/ResultsHeader';
import { ScrollArea } from '../components/ScrollArea';
import { Skyline } from '../components/Skyline';
import {
  areaRows,
  busiest,
  hourText,
  nextSlots,
  outlookText,
  rangeText,
  type Slot,
} from '../components/slots';
import { Taxi } from '../components/Taxi';
import { Text } from '../components/Text';
import {
  type BerlinRow,
  getBerlinRows,
  getBerlinZipCodes,
  type ZipCode,
} from '../services/dummyApi';
import { pageGradientColors, wideBreakpoint } from '../theme/theme';

// The answer to one request. While the key is not the current one, it is old.
// Without rows, known holds the real areas that the search names.
type Found = { rows: BerlinRow[]; known: ZipCode[] };
type Answer = { key: string; found: Found | null };

const PAGE_TITLE = 'Busy areas in Berlin';

async function find(query: string): Promise<Found> {
  const rows = await getBerlinRows(query);
  const term = query.trim().toLowerCase();
  if (rows.length > 0 || term === '') return { rows, known: [] };
  const zipCodes = await getBerlinZipCodes();
  const known = zipCodes.filter(
    ({ zip, area }) => zip.includes(term) || area.toLowerCase().includes(term),
  );
  return { rows, known };
}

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
          <View className="min-h-0 flex-1">{children[1]}</View>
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
        <HourList rows={rows} wide={wide} />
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
          title={PAGE_TITLE}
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
        <AreaList slots={slots} selected={selected} wide={wide} />
      </Columns>
    </>
  );
}

// What to say when there are no rows. The search can still name real areas.
function emptyTexts(query: string, known: readonly ZipCode[]) {
  const [first] = known;
  if (!first) {
    return {
      title: PAGE_TITLE,
      line: query ? `Nothing matches "${query}".` : 'Nothing to show yet.',
      message: 'No areas found',
      tip: 'Try a district like Mitte, or a zip code.',
    };
  }
  const oneArea = known.every(({ area }) => area === first.area);
  // One zip code is named, as another one of the same area can have data.
  const zip = known.length === 1 ? `${first.zip} ` : '';
  return {
    title: oneArea ? first.area : PAGE_TITLE,
    line: oneArea ? `${zip}${first.city}` : `Areas for "${query}"`,
    message: 'No data found',
    tip: `We don't have data for ${oneArea ? `${zip}${first.area}` : 'these areas'} yet.`,
  };
}

// No rows: either nothing matches the search, or we lack data for the area.
function NoRows({
  query,
  known,
  wide,
  onShowAll,
}: Readonly<{
  query: string;
  known: readonly ZipCode[];
  wide: boolean;
  onShowAll: () => void;
}>) {
  const { title, line, message, tip } = emptyTexts(query, known);
  const card = (
    <MessageCard
      graphic={<LostMap />}
      title={message}
      text={tip}
      action={{ label: 'Show all areas', onPress: onShowAll }}
      className={wide ? 'min-h-0 flex-1' : ''}
    />
  );
  const map = (
    <MapCard
      title="Our areas"
      pick={{ name: 'Not enough information' }}
      pins={[]}
      wide={wide}
    />
  );
  return (
    <>
      <Title title={title} line={line} wide={wide} />
      {wide ? (
        <Columns wide>
          {map}
          <>
            <View className={headingHeight} />
            {card}
          </>
        </Columns>
      ) : (
        <Columns wide={false}>
          {card}
          {map}
        </Columns>
      )}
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
  const query = (Array.isArray(params.q) ? params.q[0] : params.q) ?? '';
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [startHour] = useState(() => new Date().getHours());
  const wide = width >= wideBreakpoint;
  const key = `${attempt} ${query}`;

  useEffect(() => {
    let active = true;
    find(query).then(
      (found) => active && setAnswer({ key, found }),
      () => active && setAnswer({ key, found: null }),
    );
    return () => {
      active = false;
    };
  }, [query, key]);

  let body;
  if (answer?.key !== key) {
    body = (
      <View
        className={`justify-between overflow-hidden ${wide ? 'flex-1' : 'min-h-96'}`}
        accessible
        accessibilityRole="progressbar"
      >
        <View className="items-center py-10">
          <Text variant="subheading">Loading areas...</Text>
        </View>
        <View>
          <Skyline wide={wide} hideTaxi />
          <View className="absolute inset-x-0 bottom-4">
            <DrivingTaxi />
          </View>
        </View>
      </View>
    );
  } else if (answer.found === null) {
    body = (
      <View className={wide ? 'flex-1 justify-center' : 'w-full'}>
        <MessageCard
          alert
          graphic={<Taxi />}
          title="Could not load the areas."
          text="Check your connection and try again."
          action={{
            label: 'Try again',
            onPress: () => setAttempt((n) => n + 1),
          }}
          className="max-w-2xl self-center"
        />
      </View>
    );
  } else if (answer.found.rows.length === 0) {
    body = (
      <NoRows
        query={query}
        known={answer.found.known}
        wide={wide}
        onShowAll={() => router.setParams({ q: undefined })}
      />
    );
  } else {
    body = (
      <Results
        key={key}
        rows={answer.found.rows}
        startHour={startHour}
        wide={wide}
      />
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
          query={query}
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
        <ScrollArea
          className="flex-1"
          contentContainerClassName="min-h-full"
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollArea>
      )}
    </View>
  );
}
