import { Text, View } from 'react-native';

// The yellow roof sign of a German taxi. Decoration only.
export function TaxiSign({ large = false }: Readonly<{ large?: boolean }>) {
  return (
    <View
      aria-hidden
      className={`items-center self-start bg-primary ${large ? 'rounded-t-xl rounded-b-md border-b-4 border-secondary px-5 py-1' : 'rounded-t-md px-2'}`}
    >
      <Text
        className={`font-display text-secondary ${large ? 'text-title tracking-widest' : 'text-[10px] leading-[14px] tracking-wide'}`}
      >
        TAXI
      </Text>
    </View>
  );
}
