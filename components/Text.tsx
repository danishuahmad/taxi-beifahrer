import { Text as RNText, type TextProps } from 'react-native';

type Variant =
  'heading' | 'title' | 'body' | 'caption' | 'hero' | 'heroWide' | 'lead';

type Props = TextProps & { variant?: Variant; className?: string };

const variantClasses: Record<Variant, string> = {
  heading: 'font-heading text-heading text-text',
  title: 'font-heading text-title text-text',
  body: 'font-body text-body text-text',
  caption: 'font-body text-caption text-muted',
  // Light text for dark backgrounds, such as the home banner.
  hero: 'font-display text-hero tracking-tight text-surface',
  heroWide: 'font-display text-heroWide tracking-tight text-surface',
  lead: 'font-body text-title text-surface/80',
};

export function Text({
  variant = 'body',
  className,
  ...rest
}: Readonly<Props>) {
  return (
    <RNText
      className={`${variantClasses[variant]} ${className ?? ''}`.trim()}
      {...rest}
    />
  );
}
