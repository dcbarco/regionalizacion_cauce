import { BOUNDARY_COLOR } from '../../theme/palette';

export const CALDAS_CENTER: [number, number] = [-75.46392, 5.25465];
export const GLOBAL_ZOOM = 9.20;
export const GLOBAL_PITCH = 55.0;
export const GLOBAL_BEARING = -16.5;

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
