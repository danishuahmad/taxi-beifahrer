import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  View,
} from 'react-native';

import { Taxi } from './Taxi';

// The Taxi is 192 wide (w-48). It starts and ends just outside the street.
const TAXI_WIDTH = 192;
const DRIVE_MS = 5000;
const HOP_MS = 280;
const HOP_HEIGHT = 8;
const SPIN_MS = 600;
// Where the taxi stands, from 0 (left) to 1 (right), when motion is reduced.
const STILL_AT = 0.4;

const useNativeDriver = Platform.OS !== 'web';

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled())
      .then((on) => active && setReduce(Boolean(on)))
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduce,
    );
    return () => {
      active = false;
      subscription?.remove();
    };
  }, []);
  return reduce;
}

// A taxi that drives along a strip from left to right and starts again. It
// hops as on a bumpy road and its wheels turn. With reduce motion on, it stands
// still. Decoration only, so screen readers skip it.
export function DrivingTaxi() {
  const reduce = useReduceMotion();
  const [width, setWidth] = useState(0);
  const [drive] = useState(() => new Animated.Value(0));
  const [hop] = useState(() => new Animated.Value(0));
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce || width === 0) return undefined;
    const loop = (value: Animated.Value, ms: number) =>
      Animated.loop(
        Animated.timing(value, {
          toValue: 1,
          duration: ms,
          easing: Easing.linear,
          useNativeDriver,
        }),
      );
    const bump = Animated.loop(
      Animated.sequence([
        Animated.timing(hop, {
          toValue: 1,
          duration: HOP_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver,
        }),
        Animated.timing(hop, {
          toValue: 0,
          duration: HOP_MS,
          easing: Easing.in(Easing.quad),
          useNativeDriver,
        }),
      ]),
    );
    const animations = [loop(drive, DRIVE_MS), bump, loop(spin, SPIN_MS)];
    animations.forEach((animation) => animation.start());
    return () => {
      animations.forEach((animation) => animation.stop());
      drive.setValue(0);
      hop.setValue(0);
      spin.setValue(0);
    };
  }, [reduce, width, drive, hop, spin]);

  const x = reduce
    ? width * STILL_AT
    : drive.interpolate({
        inputRange: [0, 1],
        outputRange: [-TAXI_WIDTH, width],
      });
  const y = hop.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -HOP_HEIGHT],
  });
  const turn = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      testID="driving-taxi-strip"
      className="w-full overflow-hidden pt-3"
      onLayout={(event: LayoutChangeEvent) =>
        setWidth(event.nativeEvent.layout.width)
      }
    >
      <Animated.View
        testID="driving-taxi"
        style={{ transform: [{ translateX: x }, { translateY: y }] }}
      >
        <Taxi spin={turn} />
      </Animated.View>
    </View>
  );
}
