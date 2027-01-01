import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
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
  dropdownHeightShare,
  dropdownMaxHeight,
  gradientColors,
  gradientLocations,
  wideBreakpoint,
  wideMinHeight,
} from '../theme/theme';

function optionLabel({ zip, area, city }: ZipCode) {
  return `${zip} - ${area} ${city}`;
}

const wideLayout = {
  area: 'min-h-0 flex-1 justify-center',
  banner: 'min-h-0 flex-row items-center gap-12 px-10 py-4',
  hero: 'flex-1',
  card: 'w-2/5',
};
const narrowLayout = {
  area: '',
  banner: 'flex-col gap-8 px-6 pb-4 pt-16',
  hero: 'w-full',
  card: 'w-full',
};

// Wide windows fill the window height without scrolling. Narrow ones scroll,
// and so do wide windows shorter than wideMinHeight.
function Shell({
  isWide,
  isShort,
  children,
}: Readonly<{ isWide: boolean; isShort: boolean; children: ReactNode }>) {
  if (isWide && !isShort) {
    return (
      <View
        testID="home-root"
        className="w-full flex-1 justify-between bg-ivoryLight"
      >
        {children}
      </View>
    );
  }
  return (
    <View testID="home-root" className="w-full flex-1 bg-ivoryLight">
      <ScrollView
        className="flex-1"
        contentContainerClassName="min-h-full justify-between"
        contentContainerStyle={
          isWide ? { minHeight: wideMinHeight } : undefined
        }
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </View>
  );
}

export function HomeScreen() {
  const { width, height } = useWindowDimensions();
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
  const layout = isWide ? wideLayout : narrowLayout;
  // On wide windows the list also shrinks with the window height.
  const listStyle = isWide
    ? { maxHeight: Math.min(dropdownMaxHeight, height * dropdownHeightShare) }
    : undefined;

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

  return (
    <Shell isWide={isWide} isShort={height < wideMinHeight}>
      <LinearGradient
        colors={gradientColors}
        locations={gradientLocations}
        style={StyleSheet.absoluteFill}
      />
      <View className={layout.area}>
        <View
          testID="home-banner"
          className={`z-10 w-full max-w-6xl self-center ${layout.banner}`}
        >
          <View className={`gap-5 ${layout.hero}`}>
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
          <Card className={`z-20 gap-3 shadow-2xl ${layout.card}`}>
            <View testID="zip-search-wrapper" className="relative z-20">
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
                <View
                  testID="zip-dropdown-panel"
                  className="absolute left-0 right-0 top-full z-30 mt-1 rounded-2xl border-2 border-umber/10 bg-surface shadow-lg"
                >
                  {status === 'loading' ? (
                    <Text variant="small" className="p-4">
                      Loading zip codes...
                    </Text>
                  ) : null}
                  {status === 'error' ? (
                    <View className="items-start gap-3 p-4">
                      <Text variant="small">Could not load zip codes.</Text>
                      <Button
                        label="Try again"
                        onPress={() => {
                          setStatus('loading');
                          load();
                        }}
                      />
                    </View>
                  ) : null}
                  {status === 'ready' && matches.length === 0 ? (
                    <Text variant="small" className="p-4">
                      No zip codes found
                    </Text>
                  ) : null}
                  {status === 'ready' && matches.length > 0 ? (
                    <ScrollView
                      className="max-h-64"
                      style={listStyle}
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
                            onPress={() => {
                              setText(label);
                              setChosen(option);
                              setOpen(false);
                            }}
                            className="min-h-12 justify-center px-4 py-3 active:bg-umber/5"
                          >
                            <Text>{label}</Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  ) : null}
                </View>
              ) : null}
            </View>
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
      </View>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push('/privacy')}
        className="z-10 min-h-12 items-center justify-center self-center px-6"
      >
        <Text variant="small" className="underline">
          Privacy policy
        </Text>
      </Pressable>
      <Skyline wide={isWide} />
    </Shell>
  );
}
