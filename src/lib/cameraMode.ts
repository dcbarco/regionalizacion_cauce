/**
 * Camera mode, for choosing the default view: open the app with ?camara in the
 * address. It shows the camera position on screen and turns off the inactivity
 * reset, which would otherwise fly the map away while the position is being read.
 */
const params = new URLSearchParams(window.location.search);

export const IS_CAMERA_MODE = params.has('camara');

/** Caldas in 3D: a solid volume, or only the border wall with ?muro (to compare). */
export const CALDAS_SHAPE: 'volumen' | 'muro' = params.has('muro') ? 'muro' : 'volumen';
