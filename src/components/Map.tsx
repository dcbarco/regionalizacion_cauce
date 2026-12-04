import { useMemo, useRef } from 'react';
import MapGL, { MapRef, Source, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useAppStore } from '../store/appStore';
import { SEDES_DATA } from '../data/sedesData';
import caldasBoundary from '../data/caldasBoundary.json';
import {
  CALDAS_CENTER, GLOBAL_ZOOM, GLOBAL_PITCH, GLOBAL_BEARING, STYLE_DARK, STYLE_LIGHT,
  ADMIN_PAINT, GLOW_PAINT, TERRAIN_TILES, SATELLITE_TILES,
} from './map/mapConfig';
import { useMapCamera } from './map/useMapCamera';
import { useWaterLayers } from './map/useWaterLayers';
import SedeMarker from './map/SedeMarker';
import SedeDetailPanel from './map/SedeDetailPanel';
import MapControls from './map/MapControls';

export default function AppMap() {
  const {
    activeMunicipality,
    setActiveInstitutionId,
    activeSedeId,
    setActiveSedeId,
    setSidebarOpen,
    isVideoModalOpen,
    setVideoModalOpen,
    theme,
  } = useAppStore();

  const mapRef = useRef<MapRef>(null);
  const isLocal = !!activeMunicipality;
  const isLight = theme === 'light';

  // Order matters: the camera effects must be registered before the water effects
  const { isRotating, stopRotation, flyToGlobal } = useMapCamera(mapRef);
  const water = useWaterLayers(mapRef, isRotating, { isLocal, isLight });

  const satellitePaint = useMemo(() => ({
    'raster-opacity': isLocal ? 1 : 0,
    'raster-opacity-transition': { duration: 1500 }
  }), [isLocal]);

  const mapStyle = isLight ? STYLE_LIGHT : STYLE_DARK;

  const initialViewState = useMemo(() => ({
    longitude: CALDAS_CENTER[0],
    latitude: CALDAS_CENTER[1],
    zoom: GLOBAL_ZOOM,
    pitch: GLOBAL_PITCH,
    bearing: GLOBAL_BEARING,
  }), []);

  const activeSede = SEDES_DATA.find(s => s.id === activeSedeId);

  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: 'var(--ui-map-backdrop)' }}>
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
          tiles={TERRAIN_TILES}
          encoding="terrarium"
          tileSize={256}
          maxzoom={14}
        />

        {/* --- SATELLITE OVERLAY --- */}
        <Source id="satellite-tiles" type="raster" tiles={SATELLITE_TILES} tileSize={256}>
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
              onToggle={(willBeActive: boolean) => {
                setActiveSedeId(willBeActive ? sede.id : null);
                setSidebarOpen(!willBeActive);
              }}
            />
          );
        })}

        {!isLocal && activeSede && <SedeDetailPanel sede={activeSede} />}

        {!isLocal && !isVideoModalOpen && (
          <MapControls
            isLight={isLight}
            waterLevel={water.sliderValue}
            onWaterLevelChange={water.setManualLevel}
            onOpenVideos={() => setVideoModalOpen(true)}
          />
        )}
      </MapGL>
    </div>
  );
}
