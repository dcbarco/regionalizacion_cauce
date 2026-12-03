/// <reference types="vite/client" />
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import MapGL, { MapRef, Source, Layer, Marker } from 'react-map-gl/maplibre';
import { useAppStore } from '../store/appStore';
import { Landmark, Droplet, PlayCircle, Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { SEDES_DATA } from '../data/sedesData';
import { getMpioCoordinates, getMpioCameraConfig } from '../data/coordinates';
import caldasBoundary from '../data/caldasBoundary.json';
import type { Map as MaplibreMap, FlyToOptions, LngLatBoundsLike } from 'maplibre-gl';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

const CALDAS_CENTER: [number, number] = [-75.46392, 5.25465];
const GLOBAL_ZOOM = 9.20;
const GLOBAL_PITCH = 55.0;
const GLOBAL_BEARING = -16.5;

const STYLE_DARK = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
const STYLE_LIGHT = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';

const ADMIN_PAINT = {
  'line-color': '#ff7b00',
  'line-width': 3,
  'line-opacity': 0.8,
  // Removed dasharray to fix the "destroyed" contour appearance
};

const GLOW_PAINT = {
  'line-color': '#ff7b00',
  'line-width': 10,
  'line-opacity': 0.1,
  'line-blur': 10,
};

export default function AppMap() {
  const {
    activeMunicipality,
    setActiveInstitutionId,
    activeSedeId,
    setActiveSedeId,
    isSidebarOpen,
    setSidebarOpen,
    isVideoModalOpen,
    setVideoModalOpen,
    theme,
  } = useAppStore();

  const mapRef = useRef<MapRef>(null);
  const animationRef = useRef<number | null>(null);
  const waterPulseAnimRef = useRef<number | null>(null);
  const pulseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRotating = useRef(false);
  const lastRotationTime = useRef(0);
  const [waterOpacity, setWaterOpacity] = useState(0);
  const [isPulsingWater, setIsPulsingWater] = useState(true);

  // Performance: Cache water layer IDs to avoid iterating all layers every frame
  const waterFillLayerIds = useRef<string[]>([]);
  const waterLineLayerIds = useRef<string[]>([]);
  const waterLayersCached = useRef(false);

  const isLocal = !!activeMunicipality;
  const isLight = theme === 'light';

  const satellitePaint = useMemo(() => ({
    'raster-opacity': isLocal ? 1 : 0,
    'raster-opacity-transition': { duration: 1500 }
  }), [isLocal]);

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

  const mapStyle = isLight ? STYLE_LIGHT : STYLE_DARK;

  const initialViewState = useMemo(() => ({
    longitude: CALDAS_CENTER[0],
    latitude: CALDAS_CENTER[1],
    zoom: GLOBAL_ZOOM,
    pitch: GLOBAL_PITCH,
    bearing: GLOBAL_BEARING,
  }), []);

  const updateWaterLayers = useCallback((overrideOpacity?: number) => {
    const map = mapRef.current?.getMap();
    if (!map || !map.isStyleLoaded()) return;

    try {
      // Rebuild cache if needed (e.g. after style change)
      if (!waterLayersCached.current) {
        cacheWaterLayerIds(map);
      }

      const waterColor = isLight ? '#38bdf8' : '#00E5FF';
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

  // Read through a ref so that opening or closing the menu does not re-run camera flights
  const isSidebarOpenRef = useRef(isSidebarOpen);
  isSidebarOpenRef.current = isSidebarOpen;
  const isFlying = useRef(false);
  const pendingRotation = useRef<(() => void) | null>(null);
  const pendingBounds = useRef<(() => void) | null>(null);

  const getPadding = useCallback(
    () => ({ left: isSidebarOpenRef.current ? 320 : 0, right: 0, top: 0, bottom: 0 }),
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

  const activeSede = SEDES_DATA.find(s => s.id === activeSedeId);



  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: isLight ? '#e8eef5' : '#000' }}>
      <MapGL
        ref={mapRef}
        initialViewState={initialViewState}
        mapStyle={mapStyle}
        onTouchStart={stopRotation}
        onMouseDown={stopRotation}
        terrain={{ source: 'terrain-source', exaggeration: 1.5 }}
        onClick={(e) => {
          if (isLocal) {
            setActiveInstitutionId(null);
            return;
          }
          setActiveInstitutionId(null);
          if (!e.defaultPrevented && activeSedeId) {
            setActiveSedeId(null);
            setSidebarOpen(true);
            flyToGlobal();
          }
        }}
      >

        <Source
          id="terrain-source"
          type="raster-dem"
          tiles={['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png']}
          encoding="terrarium"
          tileSize={256}
          maxzoom={14}
        />

        {/* --- SATELLITE OVERLAY --- */}
        <Source id="satellite-tiles" type="raster" tiles={['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}']} tileSize={256}>
          <Layer id="satellite-layer" type="raster" paint={satellitePaint as any} />
        </Source>

        {!isLocal && (
          <Source id="caldas-boundary-source" type="geojson" data={caldasBoundary as any}>
            <Layer id="admin-1-highlight" type="line" paint={ADMIN_PAINT as any} />
            <Layer id="caldas-glow" type="line" paint={GLOW_PAINT as any} />
          </Source>
        )}

        {!isLocal && SEDES_DATA.map((sede) => {
          const isActive = activeSedeId === sede.id;
          const isFaded = !!activeSedeId && activeSedeId !== sede.id;

          return (
            <SedeMarker
              key={sede.id}
              sede={sede}
              isActive={isActive}
              isFaded={isFaded}
              isLight={isLight}
              onToggle={(willBeActive: boolean) => {
                setActiveSedeId(willBeActive ? sede.id : null);
                setSidebarOpen(!willBeActive);
              }}
            />
          );
        })}

        {!isLocal && activeSede && <SedeDetailPanel sede={activeSede} isLight={isLight} />}

        {!isLocal && !isVideoModalOpen && (
          <div className="absolute bottom-8 left-[calc(50%+160px)] -translate-x-1/2 z-[100] flex items-center gap-4">
            <div 
              className="flex flex-col items-center px-6 py-3 rounded-full shadow-2xl backdrop-blur-md border border-white/20"
              style={{ background: isLight ? '#ea580c' : '#22d3ee' }}
            >
              <label
                className="text-[9px] font-mono tracking-[0.3em] uppercase mb-2 drop-shadow-md flex items-center gap-2"
                style={{ color: isLight ? '#ffffff' : '#000000' }}
              >
                Te rodea el agua <Droplet className="w-3 h-3" style={{ color: isLight ? '#ffffff' : '#000000' }} />
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isPulsingWater ? 0.5 : waterOpacity}
                onChange={(e) => {
                  setIsPulsingWater(false);
                  setWaterOpacity(parseFloat(e.target.value));

                  if (pulseTimeoutRef.current) {
                    clearTimeout(pulseTimeoutRef.current);
                  }
                  pulseTimeoutRef.current = setTimeout(() => {
                    setIsPulsingWater(true);
                  }, 30000);
                }}
                className={`w-48 h-1 rounded-lg appearance-none cursor-pointer ${isLight ? 'accent-white' : 'accent-black'}`}
                style={{ background: isLight ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)' }}
              />
            </div>
            
            <button 
              onClick={() => setVideoModalOpen(true)}
              className="p-4 rounded-full shadow-2xl transition-all active:scale-95 group flex items-center justify-center backdrop-blur-md border border-white/20"
              style={{
                background: isLight ? '#ea580c' : '#22d3ee',
                color: isLight ? '#ffffff' : '#000000',
              }}
              title="Repositorio de Anécdotas"
            >
              <PlayCircle className="w-6 h-6" />
            </button>
          </div>
        )}
      </MapGL>
    </div>
  );
}

// =============================================
// Sub-components
// =============================================

interface SedeMarkerProps {
  key?: string;
  sede: typeof SEDES_DATA[0];
  isActive: boolean;
  isFaded: boolean;
  isLight: boolean;
  onToggle: (willBeActive: boolean) => void;
}

function SedeMarker({ sede, isActive, isFaded, isLight, onToggle }: SedeMarkerProps) {
  const [showImpacts, setShowImpacts] = useState(false);

  // OPTIMIZACIÓN: Retrasar el renderizado en el DOM de los marcadores de zonas impactadas 
  // hasta que termine la animación WebGL flyTo (1500ms). Esto evita caídas de frames al hacer clic.
  useEffect(() => {
    if (isActive) {
      const t = setTimeout(() => setShowImpacts(true), 1500);
      return () => clearTimeout(t);
    } else {
      setShowImpacts(false);
    }
  }, [isActive]);

  return (
    <>
      <Marker
        longitude={sede.coordinates[0]}
        latitude={sede.coordinates[1]}
        anchor="center"
        style={{ zIndex: isActive ? 50 : 10 }}
      >
        <div
          className={`relative group cursor-pointer flex flex-col items-center transition-all duration-500 ease-out ${
            isFaded ? 'opacity-30 scale-90' : 'opacity-100 scale-100'
          } ${isActive ? 'scale-110' : 'active:scale-95'}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggle(!isActive);
          }}
        >
          {/* Neon pulse ring for active sede */}
          {isActive && (
            <div
              className="absolute rounded-full animate-ping opacity-50"
              style={{
                backgroundColor: isLight ? '#ea580c' : '#22d3ee',
                width: '40px',
                height: '40px',
                top: '50%',
                left: '50%',
                marginLeft: '-20px',
                marginTop: '-20px',
              }}
            />
          )}

          <div
            className="p-2 rounded-full border backdrop-blur-md transition-all"
            style={{
              backgroundColor: isActive
                ? (isLight ? 'rgba(234,88,12,0.3)' : 'rgba(34,211,238,0.4)')
                : (isLight ? 'rgba(234,88,12,0.15)' : 'rgba(34,211,238,0.2)'),
              borderColor: isActive
                ? (isLight ? '#ea580c' : '#67e8f9')
                : (isLight ? 'rgba(234,88,12,0.4)' : 'rgba(34,211,238,0.5)'),
              boxShadow: isActive
                ? (isLight ? '0 0 20px rgba(234,88,12,0.5)' : '0 0 30px rgba(0,229,255,0.8)')
                : (isLight ? '0 0 10px rgba(234,88,12,0.3)' : '0 0 15px rgba(0,229,255,0.4)'),
            }}
          >
            <Landmark className="w-6 h-6" style={{ color: isActive ? (isLight ? '#c2410c' : '#fff') : (isLight ? '#ea580c' : '#67e8f9') }} />
          </div>

          {!isActive && (
            <div
              className="mt-2 px-2 py-1 glass rounded text-[9px] font-mono shadow-md"
              style={{ color: isLight ? '#ea580c' : '#67e8f9' }}
            >
              {sede.name}
            </div>
          )}
        </div>
      </Marker>

      {/* Impact zone markers */}
      {isActive && showImpacts &&
        sede.impacted.map((mpioName, i) => {
          const coords = getMpioCoordinates(mpioName);
          if (!coords) return null;
          const isSedeLocation = coords[0] === sede.coordinates[0] && coords[1] === sede.coordinates[1];
          return (
            <Marker
              key={`${sede.id}-${mpioName}`}
              longitude={coords[0]}
              latitude={coords[1]}
              anchor={isSedeLocation ? "top" : "center"}
              style={{ zIndex: isSedeLocation ? 60 : 10 }}
            >
              <div
                className="relative flex flex-col items-center animate-in fade-in zoom-in duration-500"
                style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-orange-500/20 rounded-full blur-[40px] pointer-events-none" />
                {!isSedeLocation && (
                  <div
                    className="w-4 h-4 rounded-full animate-pulse border"
                    style={{
                      backgroundColor: '#fb923c',
                      borderColor: isLight ? '#ea580c' : '#fff',
                      boxShadow: '0 0 25px 8px rgba(255,123,0,0.8)',
                    }}
                  />
                )}
                <div
                  className={`${isSedeLocation ? 'mt-7' : 'mt-2'} px-2 py-1 backdrop-blur-md border rounded-md text-[11px] font-bold tracking-widest uppercase shadow-xl relative z-10`}
                  style={{
                    backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.8)',
                    borderColor: isLight ? 'rgba(234,88,12,0.4)' : 'rgba(255,123,0,0.5)',
                    color: isLight ? '#1a1a2e' : '#fff',
                  }}
                >
                  {mpioName}
                </div>
              </div>
            </Marker>
          );
        })}
    </>
  );
}

interface SedeDetailPanelProps {
  sede: typeof SEDES_DATA[0];
  isLight: boolean;
}

function SedeDetailPanel({ sede, isLight }: SedeDetailPanelProps) {
  const { setActiveSedeId, setSidebarOpen } = useAppStore();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <div className="absolute top-8 right-8 z-[100] w-[400px] pointer-events-none">
        <div className="glass neon-border border-2 p-8 rounded-2xl animate-in slide-in-from-right-4 fade-in duration-500 shadow-2xl relative overflow-hidden pointer-events-auto">
          <button
            onClick={() => {
              setActiveSedeId(null);
              setSidebarOpen(true);
            }}
            className="absolute top-6 right-6 z-20 p-2 rounded-full glass border transition-all active:scale-95 shadow-lg cursor-pointer"
            style={{
              color: isLight ? '#1a1a2e' : '#fff',
              borderColor: isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)',
            }}
            title="Cerrar detalles de sede"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full" style={{ background: isLight ? 'rgba(234,88,12,0.1)' : 'rgba(34,211,238,0.2)' }} />
          <div className="absolute bottom-0 left-0 w-32 h-32 blur-3xl rounded-full" style={{ background: isLight ? 'rgba(139,92,246,0.1)' : 'rgba(168,85,247,0.2)' }} />

          <div className="relative z-10">
            <div
              className="inline-block px-3 py-1 text-[10px] font-mono tracking-[0.2em] uppercase rounded-full mb-4"
              style={{
                backgroundColor: isLight ? 'rgba(234,88,12,0.1)' : 'rgba(0,229,255,0.2)',
                color: isLight ? '#ea580c' : '#22d3ee',
                border: `1px solid ${isLight ? 'rgba(234,88,12,0.3)' : 'rgba(0,229,255,0.5)'}`,
              }}
            >
              Detalles de Sede
            </div>

            <h3 className="font-serif text-4xl mb-2 drop-shadow-md" style={{ color: isLight ? '#1a1a2e' : '#fff' }}>
              {sede.name}
            </h3>

            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: isLight ? '#ea580c' : '#22d3ee' }} />
              <h4 className="font-mono text-sm tracking-widest uppercase" style={{ color: isLight ? '#c2410c' : '#cffafe' }}>
                {sede.subregion}
              </h4>
            </div>

            {sede.image && (
              <div
                onClick={() => setIsExpanded(true)}
                className="mb-6 rounded-2xl overflow-hidden border shadow-lg relative h-44 bg-slate-900/10 cursor-pointer transition-all duration-300 active:scale-[0.99]"
                style={{
                  borderColor: isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.15)',
                }}
                title="Toca para ampliar la fotografía"
              >
                <img
                  src={sede.image}
                  alt={sede.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />

                {/* Always visible: touch screens have no hover */}
                <div className="absolute bottom-2 right-2 pointer-events-none">
                  <div className="px-3.5 py-2 rounded-full bg-black/60 border border-white/40 flex items-center gap-2 text-white text-xs font-mono shadow-2xl">
                    <Maximize2 className="w-4 h-4" />
                    <span>Ampliar foto</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-6">
              <div className="rounded-xl p-5" style={{ backgroundColor: isLight ? 'rgba(0,0,0,0.03)' : 'rgba(0,0,0,0.4)', border: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)'}` }}>
                <p className="font-mono text-[10px] uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: isLight ? '#ea580c' : '#22d3ee' }}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Zonas Impactadas
                </p>
                <div className="flex flex-wrap gap-2">
                  {sede.impacted.map(z => (
                    <span
                      key={z}
                      className="px-2 py-1 rounded text-xs font-mono"
                      style={{
                        backgroundColor: isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)'}`,
                        color: isLight ? '#374151' : '#e5e7eb',
                      }}
                    >
                      {z}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="rounded-xl p-5 flex items-center justify-between"
                style={{
                  background: isLight
                    ? 'linear-gradient(135deg, rgba(234,88,12,0.1) 0%, rgba(139,92,246,0.1) 100%)'
                    : 'linear-gradient(135deg, rgba(34,211,238,0.2) 0%, rgba(168,85,247,0.2) 100%)',
                  border: `1px solid ${isLight ? 'rgba(234,88,12,0.2)' : 'rgba(0,229,255,0.3)'}`,
                }}
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest mb-1" style={{ color: isLight ? '#ea580c' : '#67e8f9' }}>Impacto Total</p>
                  <p className="font-sans text-xs" style={{ color: isLight ? '#6b7280' : '#9ca3af' }}>Estudiantes beneficiados</p>
                </div>
                <p className="font-serif text-5xl drop-shadow-lg" style={{ color: isLight ? '#1a1a2e' : '#fff' }}>{sede.impact}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Lightbox Modal for Photo Expansion */}
      <AnimatePresence>
        {isExpanded && sede.image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-10 backdrop-blur-2xl bg-black/75 pointer-events-auto"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl max-h-[90vh] glass rounded-3xl p-6 sm:p-8 border shadow-2xl overflow-hidden flex flex-col items-center"
              style={{
                borderColor: isLight ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.2)',
                backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(15,23,42,0.9)',
              }}
            >
              {/* Close Button */}
              <button
                onClick={() => setIsExpanded(false)}
                className="absolute top-4 right-4 z-20 p-3 rounded-full glass border transition-all active:scale-95 shadow-xl"
                style={{
                  color: isLight ? '#1a1a2e' : '#fff',
                  backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(30,41,59,0.9)',
                  borderColor: isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)',
                }}
                title="Cerrar vista ampliada"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="w-full flex flex-col items-center gap-4">
                <div
                  className="rounded-2xl overflow-hidden shadow-2xl border max-h-[72vh] flex items-center justify-center bg-black/20"
                  style={{ borderColor: isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)' }}
                >
                  <img
                    src={sede.image}
                    alt={sede.name}
                    className="max-h-[72vh] w-auto object-contain rounded-2xl"
                  />
                </div>
                <div className="text-center">
                  <h3 className="font-serif text-3xl font-bold" style={{ color: isLight ? '#1a1a2e' : '#fff' }}>
                    {sede.name}
                  </h3>
                  <p className="font-mono text-xs uppercase tracking-widest mt-1" style={{ color: isLight ? '#ea580c' : '#22d3ee' }}>
                    Subregión {sede.subregion}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
