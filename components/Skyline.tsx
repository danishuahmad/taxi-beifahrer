import { View } from 'react-native';

import { Taxi } from './Taxi';

type Building = { height: string; floors: number; hot?: boolean };

const NEAR: Building[] = [
  { height: 'h-24', floors: 3 },
  { height: 'h-40', floors: 6, hot: true },
  { height: 'h-28', floors: 4 },
  { height: 'h-36', floors: 5 },
  { height: 'h-20', floors: 3 },
  { height: 'h-44', floors: 7, hot: true },
  { height: 'h-32', floors: 5 },
  { height: 'h-24', floors: 3 },
  { height: 'h-36', floors: 5, hot: true },
  { height: 'h-28', floors: 4 },
];

const FAR = ['h-40', 'h-52', 'h-44', 'h-56', 'h-36', 'h-48', 'h-40', 'h-52'];

// How many of the near buildings fit on a phone.
const NEAR_ON_PHONE = 5;

const range = (length: number) => Array.from({ length }, (_, index) => index);

// Marks a busy spot in the city.
function Beacon() {
  return (
    <View className="absolute -top-14 h-20 w-20 items-center justify-center self-center rounded-full bg-primary/20">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-primary/40">
        <View className="h-5 w-5 rounded-full border-4 border-surface bg-primary" />
      </View>
    </View>
  );
}

function NearBuilding({
  height,
  floors,
  hot,
  seed,
}: Readonly<Building & { seed: number }>) {
  return (
    <View className={`flex-1 rounded-t-lg bg-night ${height}`}>
      <View className="gap-2 overflow-hidden px-3 pt-4">
        {range(floors).map((floor) => (
          <View key={floor} className="flex-row justify-around">
            {range(3).map((column) => (
              <View
                key={column}
                className={`h-2.5 w-2 rounded-sm ${(seed + floor * 2 + column * 3) % 5 < 2 ? 'bg-primary' : 'bg-surface/10'}`}
              />
            ))}
          </View>
        ))}
      </View>
      {hot ? <Beacon /> : null}
    </View>
  );
}

// The city at the bottom of the home banner. It is an illustration, not data,
// so screen readers skip it.
export function Skyline({ wide }: Readonly<{ wide: boolean }>) {
  const near = wide ? NEAR : NEAR.slice(0, NEAR_ON_PHONE);
  const far = wide ? FAR : FAR.slice(0, NEAR_ON_PHONE);
  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      testID="skyline"
      className="w-full"
    >
      <View className="absolute inset-x-0 bottom-16 flex-row items-end gap-3 px-6">
        {far.map((height, index) => (
          <View
            key={index}
            className={`flex-1 rounded-t-md bg-dusk/40 ${height}`}
          />
        ))}
      </View>
      <View className="flex-row items-end gap-1 pt-20">
        {near.map((building, index) => (
          <NearBuilding key={index} seed={index} {...building} />
        ))}
      </View>
      <View className="h-16 justify-center overflow-hidden border-t-4 border-dusk bg-night">
        <View className="flex-row justify-around">
          {range(wide ? 14 : 6).map((dash) => (
            <View key={dash} className="h-1 w-8 rounded-full bg-surface/40" />
          ))}
        </View>
      </View>
      <View className={`absolute bottom-5 ${wide ? 'left-1/4' : 'left-8'}`}>
        <Taxi />
      </View>
    </View>
  );
}
