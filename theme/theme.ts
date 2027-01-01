// The one place for the project's look. tailwind.config.ts reads it too.

export const colors = {
  primary: '#FACC15',
  secondary: '#262626',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#171717',
  muted: '#737373',
  success: '#16A34A',
  error: '#DC2626',
  warning: '#F59E0B',
  // The home banner: the light ivory of German taxis (RAL 1015) and its tints.
  ivory: '#E6D2B5',
  ivoryLight: '#F7EEDD',
  ivorySoft: '#EFE0C6',
  honey: '#F0C869',
  // The city and the road.
  asphalt: '#1C1917',
  umber: '#57483A',
  sand: '#D9BE94',
  // The street map.
  mapLand: '#F1E6D2',
  mapPark: '#DCE0BE',
  mapWater: '#B9D3DA',
};

// Loaded Outfit weights. Names match the keys passed to useFonts.
export const fontNames = {
  regular: 'Outfit_400Regular',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  extrabold: 'Outfit_800ExtraBold',
};

export const fontFamily = {
  body: [fontNames.regular],
  heading: [fontNames.bold],
  label: [fontNames.semibold],
  display: [fontNames.extrabold],
};

type FontSize = [string, { lineHeight: string }];

export const fontSize: Record<
  | 'caption'
  | 'small'
  | 'body'
  | 'title'
  | 'subheading'
  | 'heading'
  | 'page'
  | 'pageWide'
  | 'hero'
  | 'heroWide',
  FontSize
> = {
  caption: ['12px', { lineHeight: '16px' }],
  small: ['14px', { lineHeight: '20px' }],
  body: ['16px', { lineHeight: '24px' }],
  title: ['20px', { lineHeight: '28px' }],
  subheading: ['24px', { lineHeight: '28px' }],
  heading: ['28px', { lineHeight: '36px' }],
  page: ['34px', { lineHeight: '38px' }],
  pageWide: ['48px', { lineHeight: '52px' }],
  hero: ['40px', { lineHeight: '44px' }],
  heroWide: ['60px', { lineHeight: '64px' }],
};

// Text on the street map, in map units, so it grows with the map.
export const mapTextSize = { name: 12, count: 14 };

// Banner gradient, from pale ivory at the top to taxi yellow on the horizon.
export const gradientColors = [
  colors.ivoryLight,
  colors.ivorySoft,
  colors.ivory,
  colors.honey,
  colors.primary,
] as const;

// Where each gradient colour sits, from 0 (top) to 1 (bottom). The yellow stays
// near the bottom, behind the city.
export const gradientLocations = [0, 0.42, 0.68, 0.84, 1] as const;

// The calmer background of the pages behind the home page: only the ivory part.
export const pageGradientColors = [
  colors.ivoryLight,
  colors.ivorySoft,
  colors.ivory,
] as const;

// Window width in px from which the home screen lays out side by side.
export const wideBreakpoint = 768;

// Largest height in px of the open zip list (the same as Tailwind max-h-64).
export const dropdownMaxHeight = 256;

// Share of the window height the open zip list may take on wide windows.
export const dropdownHeightShare = 0.3;

// Window height in px below which the wide home screen scrolls as a whole.
export const wideMinHeight = 600;
