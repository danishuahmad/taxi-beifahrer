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

  return (
    <View className="w-full flex-1 bg-ivoryLight">
      <ScrollView
        className="flex-1"
        contentContainerClassName="min-h-full justify-between"
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={gradientColors}
          locations={gradientLocations}
          style={StyleSheet.absoluteFill}
        />
        <View
          testID="home-banner"
          className={`z-10 w-full max-w-6xl self-center ${isWide ? 'flex-row items-center gap-12 px-10 py-20' : 'flex-col gap-8 px-6 pb-4 pt-16'}`}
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
              Next Fare shows you where demand is highest, right now.
            </Text>
          </View>
          <Card
            className={`z-20 gap-3 shadow-2xl ${isWide ? 'w-2/5' : 'w-full'}`}
          >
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
        <View className="z-10 flex-row items-center justify-center self-center">
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/privacy')}
            className="min-h-12 items-center justify-center px-6"
          >
            <Text variant="small" className="underline">
              Privacy policy
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/impressum')}
            className="min-h-12 items-center justify-center px-6"
          >
            <Text variant="small" className="underline">
              Impressum
            </Text>
          </Pressable>
        </View>
        <Skyline wide={isWide} />
      </ScrollView>
    </View>
  );
}
