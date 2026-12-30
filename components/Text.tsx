import { Text as RNText, type TextProps } from 'react-native';

type Variant =
  | 'heading'
  | 'title'
  | 'body'
  | 'small'
  | 'label'
  | 'caption'
  | 'subheading'
  | 'page'
  | 'pageWide'
  | 'hero'
  | 'heroWide'
  | 'lead';

type Props = TextProps & { variant?: Variant; className?: string };

const variantClasses: Record<Variant, string> = {
  heading: 'font-heading text-heading text-text',
  title: 'font-heading text-title text-text',
  body: 'font-body text-body text-text',
  caption: 'font-body text-caption text-muted',
  small: 'font-body text-small text-umber',
  label: 'font-label text-small text-text',
  // Large text on the results page.
  subheading: 'font-display text-subheading text-text',
  page: 'font-display text-page text-text',
  pageWide: 'font-display text-pageWide text-text',
  // Large text for the home banner.
  hero: 'font-display text-hero text-text',
  heroWide: 'font-display text-heroWide text-text',
  lead: 'font-body text-title text-text/80',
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
