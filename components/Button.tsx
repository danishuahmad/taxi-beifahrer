import { Pressable, type PressableProps } from 'react-native';

import { Text } from './Text';

type Props = Omit<PressableProps, 'children'> & {
  label?: string;
  className?: string;
};

export function Button({
  label,
  onPress,
  disabled,
  className,
  ...rest
}: Readonly<Props>) {
  const state = disabled
    ? 'bg-secondary opacity-40'
    : 'bg-primary active:opacity-80';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      className={`min-h-12 items-center justify-center rounded-lg px-6 py-3 ${state} ${className ?? ''}`.trim()}
      {...rest}
    >
      <Text className="font-label text-secondary">{label}</Text>
    </Pressable>
  );
}
