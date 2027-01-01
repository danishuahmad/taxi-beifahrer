import { Animated, View } from 'react-native';

import { TaxiSign } from './TaxiSign';

type Spin = Animated.AnimatedInterpolation<string>;

// With spin, the wheel turns and a small mark on the tyre shows it.
function Wheel({ spin }: Readonly<{ spin?: Spin }>) {
  const wheel = (
    <View className="h-8 w-8 items-center justify-center rounded-full bg-secondary">
      <View className="h-5 w-5 items-center justify-center rounded-full bg-surface/80">
        <View className="h-2 w-2 rounded-full bg-secondary" />
      </View>
      {spin ? (
        <View className="absolute top-0.5 h-1 w-1 rounded-full bg-surface" />
      ) : null}
    </View>
  );
  if (!spin) return wheel;
  return (
    <Animated.View
      testID="taxi-wheel"
      style={{ transform: [{ rotate: spin }] }}
    >
      {wheel}
    </Animated.View>
  );
}

// An ivory German cab, seen from the side and facing right. Decoration only.
export function Taxi({ spin }: Readonly<{ spin?: Spin }>) {
  return (
    <View aria-hidden className="w-48">
      <View className="ml-[64px]">
        <TaxiSign />
      </View>
      <View className="ml-7 h-8 w-28 flex-row gap-1 rounded-tl-[22px] rounded-tr-[30px] bg-ivory px-2 pt-1.5">
        <View className="w-6 rounded-tl-2xl bg-secondary" />
        <View className="flex-1 bg-secondary" />
        <View className="w-9 rounded-tr-[22px] bg-secondary" />
      </View>
      <View className="h-10 w-full justify-between overflow-hidden rounded-bl-lg rounded-br-lg rounded-tl-xl rounded-tr-[20px] bg-ivory">
        <View className="mt-2 flex-row items-center justify-between">
          <View className="h-2.5 w-3 rounded-r bg-error" />
          <View className="h-1 w-4 rounded-full bg-secondary/50" />
          <View className="h-1 w-4 rounded-full bg-secondary/50" />
          <View className="h-3 w-4 rounded-l-full bg-surface" />
        </View>
        <View className="mb-2 h-1 w-full bg-secondary/70" />
      </View>
      <View className="-mt-5 w-full flex-row justify-between px-6">
        <Wheel spin={spin} />
        <Wheel spin={spin} />
      </View>
    </View>
  );
}
