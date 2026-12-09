import type { FeatureCollection, Polygon } from 'geojson';
import caldasSimplified from '../../data/caldasSimplified.json';

const outline = () => caldasSimplified.coordinates[0] as [number, number][];

/** Ray casting: whether a point falls inside the Caldas outline. */
function isInside(x: number, y: number, ring: [number, number][]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Wall thickness, in degrees of latitude (about 130 m). */
const WALL_WIDTH = 0.0012;

/** Side of the volume cells, in degrees of latitude (about 900 m). */
const CELL_SIZE = 0.008;

/**
 * The Caldas outline as a band of small quads, one per segment, to be extruded
 * into a wall. Each quad is its own feature, so MapLibre seats each one on the
 * terrain under it and the wall follows the mountains.
 */
export function buildCaldasWall(): FeatureCollection<Polygon> {
  const ring = outline();
  const half = WALL_WIDTH / 2;
  const features: FeatureCollection<Polygon>['features'] = [];

  for (let i = 0; i < ring.length - 1; i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[i + 1];
    // Work in a local frame where a degree of longitude and of latitude are the same length
    const k = Math.cos((ay * Math.PI) / 180);
    const dx = (bx - ax) * k;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    if (len === 0) continue;
    const ux = dx / len, uy = dy / len;
    // Stretch each quad by half the width at both ends so the corners close
    const sx = (ux * half) / k, sy = uy * half;
    const nx = (-uy * half) / k, ny = ux * half;
    const a: [number, number] = [ax - sx, ay - sy];
    const b: [number, number] = [bx + sx, by + sy];
    features.push({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [a[0] + nx, a[1] + ny],
          [b[0] + nx, b[1] + ny],
          [b[0] - nx, b[1] - ny],
          [a[0] - nx, a[1] - ny],
          [a[0] + nx, a[1] + ny],
        ]],
      },
    });
  }
  return { type: 'FeatureCollection', features };
}

/**
 * The whole department as a solid: a grid of cells inside Caldas, closed by the
 * border wall. A single polygon would sit at one height and the mountains would
 * pierce it, so each cell sits on the terrain under it and the top follows the relief.
 */
export function buildCaldasVolume(): FeatureCollection<Polygon> {
  const ring = outline();
  const lngs = ring.map((p) => p[0]);
  const lats = ring.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...lngs), Math.max(...lngs), Math.min(...lats), Math.max(...lats)];
  const stepY = CELL_SIZE;
  const stepX = CELL_SIZE / Math.cos((((minY + maxY) / 2) * Math.PI) / 180);
  const cells: FeatureCollection<Polygon>['features'] = [];

  for (let y = minY; y < maxY; y += stepY) {
    for (let x = minX; x < maxX; x += stepX) {
      if (!isInside(x + stepX / 2, y + stepY / 2, ring)) continue;
      cells.push({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [[[x, y], [x + stepX, y], [x + stepX, y + stepY], [x, y + stepY], [x, y]]],
        },
      });
    }
  }
  return { type: 'FeatureCollection', features: [...cells, ...buildCaldasWall().features] };
}
