import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { colors } from '../theme/theme';

type Props = Omit<TextInputProps, 'className'> & {
  label: string;
  /** A lower, white field for page headers. */
  compact?: boolean;
};

function SearchIcon() {
  return (
    <View className="h-10 w-10 items-center justify-center rounded-full bg-asphalt">
      <View className="-rotate-45 items-center">
        <View className="h-4 w-4 rounded-full border-2 border-surface" />
        <View className="h-2 w-0.5 rounded-b-full bg-surface" />
      </View>
    </View>
  );
}

// A text field with a search icon. A soft ring shows that it has focus.
// The icon lets touches through, so tapping it also focuses the field.
export function SearchField({
  label,
  compact = false,
  onFocus,
  onBlur,
  ...rest
}: Readonly<Props>) {
  const [focused, setFocused] = useState(false);
  const idle = compact
    ? 'border-surface bg-surface'
    : 'border-umber/10 bg-umber/5';

  return (
    <View
      className={`rounded-3xl p-1 ${compact ? '-m-1' : ''} ${focused ? 'bg-umber/20' : 'bg-transparent'}`}
    >
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        className={`border-2 pr-4 font-body text-body text-text web:outline-none ${compact ? 'min-h-12 rounded-3xl pl-14' : 'min-h-16 rounded-2xl pl-16'} ${focused ? 'border-asphalt bg-surface' : idle}`}
        {...rest}
      />
      <View
        aria-hidden
        pointerEvents="none"
        className={`absolute inset-y-0 justify-center ${compact ? 'left-2' : 'left-4'}`}
      >
        <SearchIcon />
      </View>
    </View>
  );
}
