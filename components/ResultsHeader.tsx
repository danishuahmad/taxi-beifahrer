import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { SearchField } from './SearchField';
import { TaxiSign } from './TaxiSign';

type Props = {
  query: string;
  onSearch: (text: string) => void;
  onBack: () => void;
  wide: boolean;
};

function BackIcon() {
  return (
    <View className="ml-1 h-3 w-3 -rotate-45 border-l-2 border-t-2 border-asphalt" />
  );
}

export function ResultsHeader({
  query,
  onSearch,
  onBack,
  wide,
}: Readonly<Props>) {
  const [text, setText] = useState(query);
  return (
    <View className="w-full flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack}
        className="h-12 w-12 items-center justify-center rounded-full bg-surface active:opacity-80"
      >
        <BackIcon />
      </Pressable>
      {wide ? (
        <View>
          <TaxiSign large />
        </View>
      ) : null}
      <View className={wide ? 'ml-auto w-96' : 'flex-1'}>
        <SearchField
          compact
          label="Search a city or area"
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => onSearch(text.trim())}
        />
      </View>
    </View>
  );
}
