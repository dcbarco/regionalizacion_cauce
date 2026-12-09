import { useCallback, useEffect, useState, type RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';
import { WATER_COLOR } from '../../theme/palette';
import { useStyleSync } from './useStyleSync';

interface WaterOptions {
  isMapReady: boolean;
  isLocal: boolean;
  isLight: boolean;
}

/** Opacity of rivers and lakes with the water button off and on. */
const WATER_LEVEL = { off: 0.35, on: 1 };

/** Colors the basemap water layers. The water button highlights all the hydrography. */
export function useWaterLayers(mapRef: RefObject<MapRef | null>, { isMapReady, isLocal, isLight }: WaterOptions) {
  const [isHighlighted, setIsHighlighted] = useState(false);

  const applyWater = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    const color = isLight ? WATER_COLOR.light : WATER_COLOR.dark;
    const level = isHighlighted ? WATER_LEVEL.on : WATER_LEVEL.off;
    for (const id of map.getLayersOrder()) {
      const type = map.getLayer(id)?.type;
      if (type === 'fill' && id.includes('water')) {
        map.setPaintProperty(id, 'fill-color', color);
        map.setPaintProperty(id, 'fill-opacity', level * (isLocal ? 0.8 : 0.5));
      } else if (type === 'line' && id.includes('waterway')) {
        map.setPaintProperty(id, 'line-color', color);
        map.setPaintProperty(id, 'line-opacity', isLocal ? level : level * 0.8);
        map.setPaintProperty(id, 'line-width', isLocal ? 3 : isHighlighted ? 2 : 1);
      }
    }
  }, [mapRef, isLocal, isLight, isHighlighted]);

  useStyleSync(mapRef, isMapReady, applyWater);

  // The kiosk returns to its default look when nobody is using it
  useEffect(() => {
    const reset = () => setIsHighlighted(false);
    window.addEventListener('app:inactivity-reset', reset);
    return () => window.removeEventListener('app:inactivity-reset', reset);
  }, []);

  return { isHighlighted, toggle: () => setIsHighlighted((on) => !on) };
}
