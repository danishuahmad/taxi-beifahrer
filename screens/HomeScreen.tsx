import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SearchField } from '../components/SearchField';
import { Skyline } from '../components/Skyline';
import { TaxiSign } from '../components/TaxiSign';
import { Text } from '../components/Text';
import { getBerlinZipCodes, type ZipCode } from '../services/dummyApi';
import {
  gradientColors,
  gradientLocations,
  wideBreakpoint,
} from '../theme/theme';

function optionLabel({ zip, area, city }: ZipCode) {
  return `${zip} - ${area} ${city}`;
}

type DropdownProps = {
  wide: boolean;
  status: 'loading' | 'error' | 'ready';
  matches: ZipCode[];
  onRetry: () => void;
  onChoose: (option: ZipCode) => void;
};

function ZipDropdown({
  wide,
  status,
  matches,
  onRetry,
  onChoose,
}: Readonly<DropdownProps>) {
  let body;
  if (status === 'loading') {
    body = (
      <Text variant="small" className="p-4">
        Loading zip codes...
      </Text>
    );
  } else if (status === 'error') {
    body = (
      <View className="items-start gap-3 p-4">
        <Text variant="small">Could not load zip codes.</Text>
        <Button label="Try again" onPress={onRetry} />
      </View>
    );
  } else if (matches.length === 0) {
    body = (
      <Text variant="small" className="p-4">
        No zip codes found
      </Text>
    );
  } else {
    body = (
      <ScrollView
        className="max-h-64 min-h-0"
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {matches.map((option) => {
          const label = optionLabel(option);
          return (
            <Pressable
              key={option.zip}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => onChoose(option)}
              className="min-h-12 justify-center px-4 py-3 active:bg-umber/5"
            >
              <Text>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    );
  }
  return (
    <View
      className={`rounded-2xl border-2 border-umber/10 bg-surface ${wide ? 'min-h-0 shrink' : ''}`.trim()}
    >
      {body}
    </View>
  );
}

export function HomeScreen() {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<ZipCode | null>(null);
  const [open, setOpen] = useState(true);
  const [options, setOptions] = useState<ZipCode[]>([]);
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>(
    'loading',
  );
  const latestRequest = useRef(0);
  const isWide = width >= wideBreakpoint;

  // Only the newest request may set the state.
  const load = useCallback(() => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    getBerlinZipCodes().then(
      (list) => {
        if (request !== latestRequest.current) return;
        setOptions(list);
        setStatus('ready');
      },
      () => {
        if (request !== latestRequest.current) return;
        setStatus('error');
      },
    );
  }, []);

  useEffect(() => {
    load();
    return () => {
      latestRequest.current += 1;
    };
  }, [load]);

  const term = text.trim().toLowerCase();
  const matches = options.filter(
    (option) =>
      term === '' ||
      option.zip.includes(term) ||
      option.area.toLowerCase().includes(term) ||
      optionLabel(option).toLowerCase().includes(term),
  );

  const content = (
    <>
      <LinearGradient
        colors={gradientColors}
        locations={gradientLocations}
        style={StyleSheet.absoluteFill}
      />
      <View
        testID="home-banner"
        className={`w-full max-w-6xl self-center ${isWide ? 'min-h-0 flex-1 flex-row items-center gap-12 px-10 py-6' : 'flex-col gap-8 px-6 pb-4 pt-16'}`}
      >
        <View className={`gap-5 ${isWide ? 'flex-1' : 'w-full'}`}>
          <TaxiSign large />
          <Text
            variant={isWide ? 'heroWide' : 'hero'}
            accessibilityRole="header"
          >
            Find the most profitable areas for your next fare
          </Text>
          <Text variant="lead">
            Taxi Beifahrer shows you where demand is highest, right now.
          </Text>
        </View>
        <Card
          className={`gap-3 shadow-2xl ${isWide ? 'max-h-full min-h-0 w-2/5 shrink' : 'w-full'}`}
        >
          <SearchField
            label="Search a city or area"
            value={text}
            onChangeText={(next) => {
              setText(next);
              setChosen(null);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
          />
          {open ? (
            <ZipDropdown
              wide={isWide}
              status={status}
              matches={matches}
              onRetry={() => {
                setStatus('loading');
                load();
              }}
              onChoose={(option) => {
                setText(optionLabel(option));
                setChosen(option);
                setOpen(false);
              }}
            />
          ) : null}
          <Button
            label="Search"
            accessibilityLabel="Search"
            disabled={chosen === null}
            onPress={() => {
              if (chosen === null) return;
              router.push(`/results?q=${encodeURIComponent(chosen.zip)}`);
            }}
            className="mx-1"
          />
        </Card>
      </View>
      <Skyline wide={isWide} />
    </>
  );

  // Wide: the window holds the page and only the dropdown list scrolls.
  return (
    <View className="w-full flex-1 bg-ivoryLight">
      {isWide ? (
        <View
          testID="home-page"
          className="min-h-[600px] flex-1 justify-between"
        >
          {content}
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="min-h-full justify-between"
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      )}
    </View>
  );
}
