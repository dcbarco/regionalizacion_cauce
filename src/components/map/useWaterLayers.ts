import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';
import type { Map as MaplibreMap } from 'maplibre-gl';
import { WATER_COLOR } from '../../theme/palette';

interface WaterOptions {
  isLocal: boolean;
  isLight: boolean;
}

/** Colors the water layers: a gentle pulse, or the level chosen with the slider. */
export function useWaterLayers(
  mapRef: RefObject<MapRef | null>,
  isRotating: RefObject<boolean>,
  { isLocal, isLight }: WaterOptions,
) {
  const waterPulseAnimRef = useRef<number | null>(null);
  const pulseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [waterOpacity, setWaterOpacity] = useState(0);
  const [isPulsingWater, setIsPulsingWater] = useState(true);

  // Performance: Cache water layer IDs to avoid iterating all layers every frame
  const waterFillLayerIds = useRef<string[]>([]);
  const waterLineLayerIds = useRef<string[]>([]);
  const waterLayersCached = useRef(false);

  // Build and cache water layer IDs from the current style
  const cacheWaterLayerIds = useCallback((map: MaplibreMap) => {
    const layers = map.getStyle()?.layers;
    if (!layers) return;
    const fills: string[] = [];
    const lines: string[] = [];
    for (const layer of layers) {
      if (layer.id.includes('water') && layer.type === 'fill') fills.push(layer.id);
      if (layer.id.includes('waterway') && layer.type === 'line') lines.push(layer.id);
    }
    waterFillLayerIds.current = fills;
    waterLineLayerIds.current = lines;
    waterLayersCached.current = true;
  }, []);

  const updateWaterLayers = useCallback((overrideOpacity?: number) => {
    const map = mapRef.current?.getMap();
    if (!map || !map.isStyleLoaded()) return;

    try {
      // Rebuild cache if needed (e.g. after style change)
      if (!waterLayersCached.current) {
        cacheWaterLayerIds(map);
      }

      const waterColor = isLight ? WATER_COLOR.light : WATER_COLOR.dark;
      const opacity = overrideOpacity !== undefined ? overrideOpacity : waterOpacity;

      // Use cached layer IDs instead of iterating ALL layers
      for (const id of waterFillLayerIds.current) {
        map.setPaintProperty(id, 'fill-color', waterColor);
        map.setPaintProperty(id, 'fill-opacity', isLocal ? opacity * 0.8 : opacity * 0.5);
      }
      for (const id of waterLineLayerIds.current) {
        map.setPaintProperty(id, 'line-color', waterColor);
        map.setPaintProperty(id, 'line-opacity', isLocal ? opacity : opacity * 0.8);
        map.setPaintProperty(id, 'line-width', isLocal ? 3 : 1);
      }
    } catch (err) {
      console.warn("Could not override water layers", err);
    }
  }, [isLocal, waterOpacity, isLight, cacheWaterLayerIds]);

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    const handleStyleLoad = () => {
      // Invalidate cache when style changes
      waterLayersCached.current = false;
      cacheWaterLayerIds(map);
      updateWaterLayers();
    };

    if (map.isStyleLoaded()) {
      handleStyleLoad();
    }
    map.on('style.load', handleStyleLoad);
    return () => {
      map.off('style.load', handleStyleLoad);
    };
  }, [updateWaterLayers, cacheWaterLayerIds]);

  // Water pulse animation loop — throttled to ~20fps for performance
  useEffect(() => {
    if (!isPulsingWater) {
      if (waterPulseAnimRef.current !== null) {
        cancelAnimationFrame(waterPulseAnimRef.current);
        waterPulseAnimRef.current = null;
      }
      updateWaterLayers();
      return;
    }

    const start = performance.now();
    let lastUpdate = 0;
    const THROTTLE_MS = 50; // ~20fps is plenty for a gentle water pulse

    const animatePulse = (now: number) => {
      // Throttle: skip frames if not enough time has passed
      if (now - lastUpdate < THROTTLE_MS) {
        waterPulseAnimRef.current = requestAnimationFrame(animatePulse);
        return;
      }
      lastUpdate = now;

      const map = mapRef.current?.getMap();
      if (!map || !map.isStyleLoaded()) {
        waterPulseAnimRef.current = requestAnimationFrame(animatePulse);
        return;
      }

      // OPTIMIZACIÓN: Pausar pulso de agua durante el vuelo de la cámara o rotación
      // Esto libera la GPU para concentrarse 100% en mantener 60fps en el movimiento
      if (map.isMoving() || isRotating.current) {
        lastUpdate = now;
        waterPulseAnimRef.current = requestAnimationFrame(animatePulse);
        return;
      }
      
      const elapsed = now - start;
      const rawSine = Math.sin((elapsed / 2500) * 2 * Math.PI); // full cycle every 2.5s
      const pulsedValue = 0.2 + ((rawSine + 1) / 2) * 0.6; // oscillates between 0.2 and 0.8
      
      updateWaterLayers(pulsedValue);
      waterPulseAnimRef.current = requestAnimationFrame(animatePulse);
    };

    waterPulseAnimRef.current = requestAnimationFrame(animatePulse);

    return () => {
      if (waterPulseAnimRef.current !== null) {
        cancelAnimationFrame(waterPulseAnimRef.current);
      }
    };
  }, [isPulsingWater, updateWaterLayers]);

  // A manual level pauses the pulse, which resumes after 30 s
  const setManualLevel = (level: number) => {
    setIsPulsingWater(false);
    setWaterOpacity(level);

    if (pulseTimeoutRef.current) {
      clearTimeout(pulseTimeoutRef.current);
    }
    pulseTimeoutRef.current = setTimeout(() => {
      setIsPulsingWater(true);
    }, 30000);
  };

  return { sliderValue: isPulsingWater ? 0.5 : waterOpacity, setManualLevel };
}
