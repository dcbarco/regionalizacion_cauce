import { useMemo, useRef, useState } from 'react';
import MapGL, { MapRef, Source, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useAppStore } from '../store/appStore';
import { SEDES_DATA } from '../data/sedesData';
import caldasBoundary from '../data/caldasBoundary.json';
import {
  CALDAS_CENTER, GLOBAL_ZOOM, GLOBAL_PITCH, GLOBAL_BEARING, STYLE_DARK, STYLE_LIGHT,
  ADMIN_PAINT, GLOW_PAINT, WALL_PAINT, TERRAIN_TILES, SATELLITE_TILES,
} from './map/mapConfig';
import { useMapCamera } from './map/useMapCamera';
import { useWaterLayers } from './map/useWaterLayers';
import { useMapLabels } from './map/useMapLabels';
import SedeMarker from './map/SedeMarker';
import SedeDetailPanel from './map/SedeDetailPanel';
import MapControls from './map/MapControls';
import CameraLog from './map/CameraLog';
import { buildCaldasVolume, buildCaldasWall } from './map/caldasWall';
import { CALDAS_SHAPE, IS_CAMERA_MODE } from '../lib/cameraMode';
import { getSidebarWidthPx } from '../theme/layout';

const CALDAS_3D = CALDAS_SHAPE === 'muro' ? buildCaldasWall() : buildCaldasVolume();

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
  const [isMapReady, setIsMapReady] = useState(false);
  const isLocal = !!activeMunicipality;
  const isLight = theme === 'light';

  // Order matters: the camera effects must be registered before the map style effects
  const { stopRotation, flyToGlobal } = useMapCamera(mapRef);
  const water = useWaterLayers(mapRef, { isMapReady, isLocal, isLight });
  const labels = useMapLabels(mapRef, { isMapReady, isLocal });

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
    // The menu starts open: frame Caldas in the rest of the screen, as flyToGlobal does
    padding: { left: getSidebarWidthPx(), right: 0, top: 0, bottom: 0 },
  }), []);

  const activeSede = SEDES_DATA.find(s => s.id === activeSedeId);

  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: 'var(--ui-map-backdrop)' }}>
      <MapGL
        ref={mapRef}
        initialViewState={initialViewState}
        mapStyle={mapStyle}
        // As soon as the style exists, before the tiles arrive, so the labels never flash
        onStyleData={() => setIsMapReady(true)}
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

        {!isLocal && (
          <Source id="caldas-wall-source" type="geojson" data={CALDAS_3D}>
            <Layer id="caldas-wall" type="fill-extrusion" paint={WALL_PAINT as any} />
          </Source>
        )}

        {IS_CAMERA_MODE && <CameraLog />}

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
            isWaterOn={water.isHighlighted}
            onToggleWater={water.toggle}
            areLabelsOn={labels.showLabels}
            onToggleLabels={labels.toggle}
            onOpenVideos={() => setVideoModalOpen(true)}
          />
        )}
      </MapGL>
    </div>
  );
}
