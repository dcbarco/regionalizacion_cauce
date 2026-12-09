import { BOUNDARY_COLOR } from '../../theme/palette';

export const CALDAS_CENTER: [number, number] = [-75.26642, 5.24105];
export const GLOBAL_ZOOM = 9.06;
export const GLOBAL_PITCH = 60.0;
export const GLOBAL_BEARING = -14.7;

export const STYLE_DARK = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
export const STYLE_LIGHT = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';

export const ADMIN_PAINT = {
  'line-color': BOUNDARY_COLOR,
  'line-width': 3,
  'line-opacity': 0.8,
  // Removed dasharray to fix the "destroyed" contour appearance
};

export const GLOW_PAINT = {
  'line-color': BOUNDARY_COLOR,
  'line-width': 10,
  'line-opacity': 0.1,
  'line-blur': 10,
};

export const TERRAIN_TILES = ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'];
export const SATELLITE_TILES = ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'];

/** Translucent Caldas volume (or border wall). Height in metres above the terrain. */
export const WALL_HEIGHT = 2200;
export const WALL_PAINT = {
  'fill-extrusion-color': BOUNDARY_COLOR,
  'fill-extrusion-height': WALL_HEIGHT,
  'fill-extrusion-base': 0,
  'fill-extrusion-opacity': 0.42,
  'fill-extrusion-vertical-gradient': true,
};
