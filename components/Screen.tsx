import { View, type ViewProps } from 'react-native';

type Props = ViewProps & { className?: string };

export function Screen({ className, ...rest }: Readonly<Props>) {
  return (
    <View
      className={`flex-1 items-center justify-center bg-background p-4 ${className ?? ''}`.trim()}
      {...rest}
    />
  );
}
