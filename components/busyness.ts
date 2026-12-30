import type { Busyness } from '../services/dummyApi';
import { colors } from '../theme/theme';

export const busynessLevels: readonly Busyness[] = [
  'quiet',
  'busy',
  'veryBusy',
];

export const busynessLabel: Record<Busyness, string> = {
  quiet: 'Quiet',
  busy: 'Busy',
  veryBusy: 'Very busy',
};

export const busynessRank: Record<Busyness, number> = {
  quiet: 0,
  busy: 1,
  veryBusy: 2,
};

/** The colours of a map pin: the busier the area, the bolder the pin. */
export const pinColor: Record<Busyness, { fill: string; text: string }> = {
  quiet: { fill: colors.surface, text: colors.umber },
  busy: { fill: colors.primary, text: colors.asphalt },
  veryBusy: { fill: colors.asphalt, text: colors.primary },
};
