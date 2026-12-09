import { useEffect, type RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';

/**
 * Runs `apply` once the map has loaded, whenever `apply` changes, and after every
 * style update. Switching theme swaps the basemap style and resets its layers, so
 * the adjustments have to be applied again. Applying the same values twice does
 * nothing, since MapLibre ignores unchanged properties.
 */
export function useStyleSync(mapRef: RefObject<MapRef | null>, isMapReady: boolean, apply: () => void) {
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!isMapReady || !map) return;

    const run = () => {
      try {
        apply();
      } catch {
        // A new style is still loading: its 'styledata' event runs this again
      }
    };
    run();
    map.on('styledata', run);
    return () => {
      map.off('styledata', run);
    };
  }, [mapRef, isMapReady, apply]);
}
