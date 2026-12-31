import { View } from 'react-native';

import { Taxi } from './Taxi';
import { Text } from './Text';

const range = (length: number) => Array.from({ length }, (_, index) => index);

function Windows({
  floors,
  columns,
  seed,
}: Readonly<{ floors: number; columns: number; seed: number }>) {
  return (
    <View className="gap-2 overflow-hidden px-2 pt-3">
      {range(floors).map((floor) => (
        <View key={floor} className="flex-row justify-around">
          {range(columns).map((column) => (
            <View
              key={column}
              className={`h-2.5 w-2 rounded-sm ${(seed + floor * 2 + column * 3) % 5 < 2 ? 'bg-primary' : 'bg-surface/10'}`}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function Block({
  height,
  floors,
  seed,
}: Readonly<{ height: string; floors: number; seed: number }>) {
  return (
    <View className={`flex-1 rounded-t-md bg-asphalt ${height}`}>
      <Windows floors={floors} columns={3} seed={seed} />
    </View>
  );
}

function GabledHouse({ seed }: Readonly<{ seed: number }>) {
  return (
    <View className="w-16 items-center">
      <View className="h-3 w-4 bg-asphalt" />
      <View className="h-3 w-8 bg-asphalt" />
      <View className="h-3 w-12 bg-asphalt" />
      <View className="h-24 w-16 bg-asphalt">
        <Windows floors={4} columns={3} seed={seed} />
      </View>
    </View>
  );
}

function Spire() {
  return (
    <View className="items-center">
      <View className="h-4 w-0.5 bg-asphalt" />
      <View className="h-0 w-0 border-x-[14px] border-b-[64px] border-x-transparent border-b-asphalt" />
      <View className="h-24 w-7 bg-asphalt">
        <Windows floors={4} columns={1} seed={0} />
      </View>
    </View>
  );
}

function Cathedral() {
  return (
    <View className="flex-row items-end">
      <Spire />
      <View className="h-20 w-5 items-center bg-asphalt pt-4">
        <View className="h-4 w-4 rounded-full bg-primary" />
      </View>
      <Spire />
    </View>
  );
}

function TvTower() {
  return (
    <View className="w-16 items-center">
      <View className="h-6 w-1 bg-error" />
      <View className="h-4 w-1 bg-surface" />
      <View className="h-6 w-1 bg-error" />
      <View className="h-11 w-11 justify-center overflow-hidden rounded-full bg-asphalt">
        <View className="h-1.5 w-full bg-primary" />
      </View>
      <View className="h-5 w-4 bg-asphalt" />
      <View className="h-10 w-3 bg-asphalt" />
      <View className="h-16 w-5 bg-asphalt" />
    </View>
  );
}

function Gate() {
  return (
    <View className="w-32 items-center">
      <View className="h-4 w-7 rounded-t-full bg-primary" />
      <View className="h-3 w-16 bg-asphalt" />
      <View className="h-4 w-32 bg-asphalt" />
      <View className="h-1 w-28 bg-primary" />
      <View className="h-16 w-28 flex-row justify-between">
        {range(6).map((column) => (
          <View key={column} className="w-2.5 bg-asphalt" />
        ))}
      </View>
      <View className="h-2 w-32 bg-asphalt" />
    </View>
  );
}

// A German "Sackgasse" style road sign on a post, with a striped barrier.
// The 404 on the sign is decoration.
function DeadEndSign() {
  return (
    <View aria-hidden testID="dead-end-sign" className="items-center">
      <View className="h-20 w-20 items-center justify-center rounded-lg border-4 border-error bg-surface">
        <Text className="font-display text-heading text-secondary">404</Text>
      </View>
      <View className="h-12 w-1.5 bg-umber" />
      <View className="h-3 w-24 flex-row overflow-hidden rounded-sm border border-umber">
        {range(6).map((stripe) => (
          <View
            key={stripe}
            className={`flex-1 ${stripe % 2 === 0 ? 'bg-error' : 'bg-surface'}`}
          />
        ))}
      </View>
    </View>
  );
}

const FAR = ['h-28', 'h-36', 'h-32', 'h-40', 'h-28', 'h-36', 'h-32', 'h-36'];

// A German city at the bottom of the home banner: cathedral, television tower,
// gabled houses and the Brandenburg Gate. An illustration, so screen readers
// skip it.
// With deadEnd, the taxi stops before a dead-end sign that says 404.
// With hideTaxi, the street is empty, for a taxi that is drawn on top.
export function Skyline({
  wide,
  deadEnd = false,
  hideTaxi = false,
}: Readonly<{ wide: boolean; deadEnd?: boolean; hideTaxi?: boolean }>) {
  const far = wide ? FAR : FAR.slice(0, 4);
  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      testID="skyline"
      className="w-full overflow-hidden"
    >
      <View className="absolute inset-x-0 bottom-16 flex-row items-end gap-3 px-6">
        {far.map((height, index) => (
          <View
            key={index}
            className={`flex-1 rounded-t-md bg-umber/30 ${height}`}
          />
        ))}
      </View>
      <View className="flex-row items-end gap-1">
        {wide ? (
          <>
            <Block height="h-24" floors={3} seed={0} />
            <Cathedral />
            <GabledHouse seed={2} />
            <GabledHouse seed={4} />
            <Block height="h-32" floors={5} seed={1} />
            <TvTower />
            <Block height="h-20" floors={2} seed={3} />
            <Gate />
            <Block height="h-28" floors={4} seed={2} />
            <GabledHouse seed={1} />
          </>
        ) : (
          <>
            <Cathedral />
            <GabledHouse seed={2} />
            <TvTower />
            <View className="flex-1" />
            <Gate />
          </>
        )}
      </View>
      <View className="h-16 justify-center border-t-4 border-umber bg-asphalt">
        <View className="flex-row justify-around">
          {range(wide ? 14 : 6).map((dash) => (
            <View key={dash} className="h-1 w-8 rounded-full bg-surface/40" />
          ))}
        </View>
      </View>
      {deadEnd ? (
        <>
          <View
            className={`absolute bottom-4 ${wide ? 'right-40' : 'right-28'}`}
          >
            <Taxi />
          </View>
          <View
            className={`absolute bottom-6 ${wide ? 'right-12' : 'right-4'}`}
          >
            <DeadEndSign />
          </View>
        </>
      ) : (
        !hideTaxi && (
          <View className={`absolute bottom-4 ${wide ? 'left-1/3' : 'left-8'}`}>
            <Taxi />
          </View>
        )
      )}
    </View>
  );
}
