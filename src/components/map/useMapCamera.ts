import { useCallback, useEffect, useRef, type RefObject } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';
import type { FlyToOptions, LngLatBoundsLike } from 'maplibre-gl';
import { useAppStore } from '../../store/appStore';
import { SEDES_DATA } from '../../data/sedesData';
import { getMpioCameraConfig } from '../../data/coordinates';
import { getSedePanelSpacePx, getSidebarWidthPx } from '../../theme/layout';
import { CALDAS_CENTER, GLOBAL_ZOOM, GLOBAL_PITCH, GLOBAL_BEARING } from './mapConfig';

/** Flights, municipality rotation and menu padding. */
export function useMapCamera(mapRef: RefObject<MapRef | null>) {
  const { activeMunicipality, activeSedeId, isSidebarOpen } = useAppStore();
  const animationRef = useRef<number | null>(null);
  const isRotating = useRef(false);
  const lastRotationTime = useRef(0);

  // Read through a ref so that opening or closing the menu does not re-run camera flights
  const isSidebarOpenRef = useRef(isSidebarOpen);
  isSidebarOpenRef.current = isSidebarOpen;
  // The sede panel covers the right of the screen (it is hidden in the municipality view)
  const isSedePanelOpenRef = useRef(false);
  isSedePanelOpenRef.current = !!activeSedeId && !activeMunicipality;
  const isFlying = useRef(false);
  const pendingRotation = useRef<(() => void) | null>(null);
  const pendingBounds = useRef<(() => void) | null>(null);

  const getPadding = useCallback(
    () => ({
      left: isSidebarOpenRef.current ? getSidebarWidthPx() : 0,
      right: isSedePanelOpenRef.current ? getSedePanelSpacePx() : 0,
      top: 0,
      bottom: 0,
    }),
    [],
  );

  // Pan limits are applied on arrival: set before take-off, they snap the camera to the destination
  const flyTo = useCallback((options: FlyToOptions, boundsOnArrival?: LngLatBoundsLike) => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    if (pendingBounds.current) {
      map.off('moveend', pendingBounds.current);
      pendingBounds.current = null;
    }
    map.setMaxBounds(null);
    map.flyTo({ ...options, padding: getPadding(), essential: true });
    // flyTo has already ended any previous movement, so the next moveend closes this flight
    isFlying.current = true;
    map.once('moveend', () => { isFlying.current = false; });

    if (boundsOnArrival) {
      pendingBounds.current = () => {
        pendingBounds.current = null;
        map.setMaxBounds(boundsOnArrival);
      };
      map.once('moveend', pendingBounds.current);
    }
  }, [getPadding]);

  const flyToGlobal = useCallback(() => {
    flyTo({
      center: CALDAS_CENTER,
      zoom: GLOBAL_ZOOM,
      pitch: GLOBAL_PITCH,
      bearing: GLOBAL_BEARING,
      duration: 2000,
    });
  }, [flyTo]);

  // Stops the rotation, including one still waiting for its flight to finish
  const stopRotation = useCallback(() => {
    isRotating.current = false;
    if (pendingRotation.current) {
      mapRef.current?.getMap().off('moveend', pendingRotation.current);
      pendingRotation.current = null;
    }
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startRotation = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    isRotating.current = true;
    lastRotationTime.current = performance.now();

    const animate = (now: number) => {
      if (!isRotating.current) return;
      // Time-delta-based rotation for consistent speed regardless of frame rate
      const delta = now - lastRotationTime.current;
      lastRotationTime.current = now;
      // 3 degrees per second. setBearing would cut off an ease in progress
      // (the menu padding adjustment), so wait for it to finish.
      if (!map.isEasing()) map.setBearing((map.getBearing() + delta * 0.003) % 360);
      animationRef.current = requestAnimationFrame(animate);
    };
    animationRef.current = requestAnimationFrame(animate);
  }, []);

  const flyToSelection = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    stopRotation();

    if (activeMunicipality) {
      const camConfig = getMpioCameraConfig(activeMunicipality.name);
      const [lng, lat] = camConfig.center;
      flyTo({
        center: camConfig.center,
        zoom: camConfig.zoom ?? 14.5,
        pitch: camConfig.pitch ?? 65,
        bearing: camConfig.bearing ?? 0,
        duration: 3000,
      }, [
        [lng - 0.15, lat - 0.15],
        [lng + 0.15, lat + 0.15],
      ]);
      pendingRotation.current = () => {
        pendingRotation.current = null;
        startRotation();
      };
      map.once('moveend', pendingRotation.current);
    } else if (activeSedeId) {
      const sede = SEDES_DATA.find(s => s.id === activeSedeId);
      if (sede) {
        flyTo({
          center: sede.camera ? sede.camera.center : sede.coordinates,
          zoom: sede.camera ? sede.camera.zoom : 9.5,
          pitch: sede.camera ? sede.camera.pitch : GLOBAL_PITCH,
          bearing: sede.camera ? sede.camera.bearing : GLOBAL_BEARING,
          duration: 1500,
        });
      }
    } else {
      flyToGlobal();
    }
  }, [activeMunicipality, activeSedeId, stopRotation, startRotation, flyTo, flyToGlobal]);

  // Listen for the global inactivity-reset event from App.tsx so the map
  // always returns to the default Caldas overview — even when the user only
  // panned/zoomed without selecting anything (state was already null).
  useEffect(() => {
    const handleInactivityReset = () => {
      stopRotation();
      flyToGlobal();
    };
    window.addEventListener('app:inactivity-reset', handleInactivityReset);
    return () => {
      window.removeEventListener('app:inactivity-reset', handleInactivityReset);
    };
  }, [stopRotation, flyToGlobal]);

  // ---------- SAFE CAMERA LOGIC ----------
  // Fly only when the selection changes
  useEffect(() => {
    flyToSelection();
    return stopRotation;
  }, [flyToSelection, stopRotation]);

  // Tapping the already selected municipality in the menu re-centres it
  useEffect(() => {
    window.addEventListener('app:refocus', flyToSelection);
    return () => window.removeEventListener('app:refocus', flyToSelection);
  }, [flyToSelection]);

  const prevActiveSedeIdRef = useRef(activeSedeId);
  const prevActiveMunicipalityRef = useRef(activeMunicipality);

  // Sidebar padding adjustment
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    const sedeChanged = prevActiveSedeIdRef.current !== activeSedeId;
    const mpioChanged = prevActiveMunicipalityRef.current !== activeMunicipality;

    if (!sedeChanged && !mpioChanged) {
      // Menu toggled: keep the visitor's framing. A flight still under way is
      // restarted so it lands with the new padding.
      if (isFlying.current) flyToSelection();
      else map.easeTo({ padding: getPadding(), duration: 500 });
    }
    prevActiveSedeIdRef.current = activeSedeId;
    prevActiveMunicipalityRef.current = activeMunicipality;
  }, [isSidebarOpen, activeSedeId, activeMunicipality, flyToSelection, getPadding]);

  return { stopRotation, flyToGlobal };
}
