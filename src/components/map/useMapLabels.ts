import { useCallback, useEffect, useState, type RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';
import type { FilterSpecification } from 'maplibre-gl';
import caldasSimplified from '../../data/caldasSimplified.json';
import { useStyleSync } from './useStyleSync';

/** Department, country and continent names are never shown. */
const ALWAYS_HIDDEN = /^place_(state|country|continent)/;

/** Keeps only the labels inside Caldas (a simplified outline of the department). */
const INSIDE_CALDAS = ['within', caldasSimplified] as unknown as FilterSpecification;

const isInsideCaldas = (f: unknown) => Array.isArray(f) && f[0] === 'within';

/** The basemap's own filter, without the Caldas condition this hook may have added. */
function baseFilter(current: unknown): FilterSpecification | undefined {
  if (isInsideCaldas(current)) return undefined;
  if (Array.isArray(current) && current[0] === 'all' && current.length === 3 && isInsideCaldas(current[2])) {
    return current[1] as FilterSpecification;
  }
  return current as FilterSpecification | undefined;
}

/**
 * Basemap names. In the overview only the places inside Caldas are named, and the
 * names button hides them all. Inside a municipality every name is shown, since
 * some of them are outside Caldas.
 */
export function useMapLabels(
  mapRef: RefObject<MapRef | null>,
  { isMapReady, isLocal }: { isMapReady: boolean; isLocal: boolean },
) {
  const [showLabels, setShowLabels] = useState(true);

  const applyLabels = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    for (const id of map.getLayersOrder()) {
      if (map.getLayer(id)?.type !== 'symbol') continue;
      const visible = showLabels && !ALWAYS_HIDDEN.test(id);
      map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
      if (!visible) continue;

      const base = baseFilter(map.getFilter(id));
      const filter = isLocal
        ? base
        : base
          ? (['all', base, INSIDE_CALDAS] as FilterSpecification)
          : INSIDE_CALDAS;
      map.setFilter(id, filter ?? null);
    }
  }, [mapRef, showLabels, isLocal]);

  useStyleSync(mapRef, isMapReady, applyLabels);

  // The kiosk returns to its default look when nobody is using it
  useEffect(() => {
    const reset = () => setShowLabels(true);
    window.addEventListener('app:inactivity-reset', reset);
    return () => window.removeEventListener('app:inactivity-reset', reset);
  }, []);

  return { showLabels, toggle: () => setShowLabels((on) => !on) };
}
