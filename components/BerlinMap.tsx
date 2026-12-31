import { Component, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';

import type { BerlinRow } from '../services/dummyApi';
import { colors, fontNames, mapTextSize } from '../theme/theme';
import { mapMargin, mapPaths, mapSize } from './berlinMapPaths';
import { busynessLabel, busynessLevels, pinColor } from './busyness';
import { Text } from './Text';

// Where each area sits on the map, by zip code.
const PLACES: Record<string, { name: string; x: number; y: number }> = {
  '10557': { name: 'Hauptbahnhof', x: 145, y: 98 },
  '10117': { name: 'Mitte', x: 213, y: 101 },
  '10405': { name: 'Prenzlauer Berg', x: 255, y: 58 },
  '10243': { name: 'Friedrichshain', x: 278, y: 128 },
  '10961': { name: 'Kreuzberg', x: 213, y: 176 },
  '10585': { name: 'Charlottenburg', x: 48, y: 124 },
  '10827': { name: 'Schöneberg', x: 119, y: 206 },
  '12043': { name: 'Neukölln', x: 264, y: 226 },
};

type Pin = Pick<BerlinRow, 'zip' | 'events' | 'busyness'>;

type Props = {
  /** The areas that get a pin. The others show as small dots. */
  pins: readonly Pin[];
  /** Shrink the map to the height the parent leaves, keeping its ratio. */
  fill?: boolean;
};

class MapBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <Text variant="small" accessibilityRole="alert" className="px-4">
          The map could not be shown.
        </Text>
      );
    }
    return this.props.children;
  }
}

const viewBox = `0 0 ${mapSize.width} ${mapSize.height}`;

// The streets fill the whole space, also beside or above the part in the box.
function Streets() {
  return (
    <Svg
      viewBox={viewBox}
      width="100%"
      height="100%"
      style={StyleSheet.absoluteFill}
    >
      <Rect
        x={-mapMargin.x}
        y={-mapMargin.y}
        width={mapSize.width + 2 * mapMargin.x}
        height={mapSize.height + 2 * mapMargin.y}
        fill={colors.mapLand}
      />
      <Path d={mapPaths.parks} fill={colors.mapPark} />
      <Path d={mapPaths.water} fill={colors.mapWater} />
      <G
        fill="none"
        stroke={colors.surface}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d={mapPaths.smallRoads} strokeWidth={1} strokeOpacity={0.7} />
        <Path d={mapPaths.roads} strokeWidth={1.8} />
        <Path d={mapPaths.mainRoads} strokeWidth={2.6} />
      </G>
    </Svg>
  );
}

// The name is drawn twice: first as an outline that keeps it readable on roads.
function PlaceName({
  name,
  x,
  y,
  strong,
}: Readonly<{ name: string; x: number; y: number; strong: boolean }>) {
  const text = {
    x,
    y,
    textAnchor: 'middle' as const,
    fontFamily: strong ? fontNames.semibold : fontNames.regular,
  };
  return (
    <>
      <SvgText
        {...text}
        fontSize={mapTextSize.name}
        fill={colors.mapLand}
        stroke={colors.mapLand}
        strokeWidth={3.5}
        strokeLinejoin="round"
      >
        {name}
      </SvgText>
      <SvgText
        {...text}
        fontSize={mapTextSize.name}
        fill={strong ? colors.asphalt : colors.umber}
      >
        {name}
      </SvgText>
    </>
  );
}

function PinMarker({
  pin,
  x,
  y,
}: Readonly<{ pin: Pin; x: number; y: number }>) {
  const { fill, text } = pinColor[pin.busyness];
  return (
    <G testID={`pin-${pin.zip}`}>
      <Path
        d={`M${x - 4} ${y - 5}L${x} ${y + 1}L${x + 4} ${y - 5}Z`}
        fill={fill}
      />
      <Rect
        testID={`pin-body-${pin.zip}`}
        x={x - 15}
        y={y - 26}
        width={30}
        height={22}
        rx={8}
        fill={fill}
        stroke={colors.asphalt}
        strokeOpacity={0.18}
      />
      <SvgText
        x={x}
        y={y - 10}
        textAnchor="middle"
        fontSize={mapTextSize.count}
        fontFamily={fontNames.extrabold}
        fill={text}
      >
        {String(pin.events)}
      </SvgText>
    </G>
  );
}

function Legend() {
  return (
    <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
      {busynessLevels.map((level) => (
        <View key={level} className="flex-row items-center gap-1.5">
          <View
            className="size-3 rounded border border-umber/30"
            style={{ backgroundColor: pinColor[level].fill }}
          />
          <Text variant="small">{busynessLabel[level]}</Text>
        </View>
      ))}
      <Text variant="caption" className="ml-auto">
        © OpenStreetMap
      </Text>
    </View>
  );
}

export function BerlinMap({ pins, fill = false }: Readonly<Props>) {
  const places = Object.entries(PLACES).map(([zip, place]) => ({
    ...place,
    zip,
    pin: pins.find((pin) => pin.zip === zip),
  }));
  return (
    <View
      testID="berlin-map"
      className={fill ? 'min-h-0 w-full flex-1' : 'w-full'}
    >
      <MapBoundary>
        <View
          className={`overflow-hidden bg-mapLand ${fill ? 'min-h-48 flex-1 flex-row justify-center' : 'w-full'}`}
        >
          <Streets />
          <View
            className={fill ? 'max-w-full' : 'w-full'}
            style={{ aspectRatio: mapSize.width / mapSize.height }}
            accessible
            accessibilityLabel="Map of Berlin"
            accessibilityRole="image"
          >
            <Svg viewBox={viewBox} width="100%" height="100%">
              {places.map(({ zip, name, x, y, pin }) => (
                <PlaceName
                  key={zip}
                  name={name}
                  x={x}
                  y={y + 14}
                  strong={!!pin}
                />
              ))}
              {places.map(({ zip, x, y, pin }) =>
                pin ? (
                  <PinMarker key={zip} pin={pin} x={x} y={y} />
                ) : (
                  <Circle
                    key={zip}
                    cx={x}
                    cy={y - 3}
                    r={3.5}
                    fill={colors.surface}
                    stroke={colors.muted}
                    strokeWidth={1.5}
                  />
                ),
              )}
            </Svg>
          </View>
        </View>
        <Legend />
      </MapBoundary>
    </View>
  );
}
