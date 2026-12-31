import { useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  View,
  type ScrollViewProps,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '../theme/theme';

// This close to the end counts as the end, so the button doesn't flicker.
const END_MARGIN = 24;

function ArrowDown() {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
      <Path
        d="M11 4v14M5 12l6 6 6-6"
        stroke={colors.primary}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

type Props = Omit<
  ScrollViewProps,
  'onLayout' | 'onContentSizeChange' | 'onScroll'
>;

// A ScrollView with a round button that stays in place and jumps to the end.
// className sizes the area. The button goes away at the end, and when everything
// fits.
export function ScrollArea({ className, ...props }: Readonly<Props>) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [height, setHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [offset, setOffset] = useState(0);
  const hasMore = height > 0 && contentHeight - height - offset > END_MARGIN;

  return (
    <View className={className}>
      <ScrollView
        ref={scroller}
        scrollEventThrottle={32}
        {...props}
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        onContentSizeChange={(_width, size) => setContentHeight(size)}
        onScroll={(event) => setOffset(event.nativeEvent.contentOffset.y)}
      />
      {hasMore ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Scroll to bottom"
          onPress={() => scroller.current?.scrollToEnd({ animated: true })}
          className="absolute bottom-6 h-12 w-12 items-center justify-center self-center rounded-full border-2 border-surface bg-asphalt shadow-lg active:opacity-80"
        >
          <ArrowDown />
        </Pressable>
      ) : null}
    </View>
  );
}
