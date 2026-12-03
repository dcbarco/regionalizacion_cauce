import Papa from 'papaparse';
import { rawCsvData } from '../data/csvRaw';
import { getMpioCoordinates } from '../data/coordinates';

export interface Program {
  programa: string;
  estrategia: string;
  total: number;
}

export interface Institution {
  id: string;
  name: string;
  programas: Program[];
  total: number;
  mpio: string;
  zona: string;
  coordinates: [number, number];
}

export interface Municipality {
  name: string;
  zona: string;
  totalStudents: number;
  institutions: Institution[];
  coordinates: [number, number];
}

export interface RegionData {
  municipalities: Municipality[];
  zonas: Record<string, {
    totalStudents: number;
    mpios: string[];
    coordinates: [number, number];
  }>;
}

/**
 * Deterministic jitter for institution markers so they don't overlap.
 * Uses golden-angle distribution for even spread.
 */
function getJitteredCoords(base: [number, number], index: number): [number, number] {
  const angle = index * 137.5 * (Math.PI / 180);
  const distance = 0.003 + (index * 0.0002);
  return [
    base[0] + Math.cos(angle) * distance,
    base[1] + Math.sin(angle) * distance,
  ];
}

const IE_PREFIX = /^i\.?\s*e\.?\s+/i;

/**
 * Comparison key that ignores spelling differences ("I.E. Renán Barco" / "IE RENAN BARCO").
 * Only compare keys within one municipality: equal names elsewhere are different schools.
 */
function institutionKey(name: string): string {
  return name
    .replace(IE_PREFIX, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Of two spellings, prefer the one with accents, then the one not written in all caps. */
function preferredName(a: string, b: string): string {
  const score = (s: string) =>
    (s.normalize('NFD').match(/[\u0300-\u036f]/g)?.length ?? 0) * 2 +
    (s.replace(IE_PREFIX, '') === s.replace(IE_PREFIX, '').toUpperCase() ? 0 : 1);
  return score(b) > score(a) ? b : a;
}

export function parseData(): RegionData {
  const parsed = Papa.parse(rawCsvData.trim(), {
    header: true,
    skipEmptyLines: true,
  });

  const mpiosMap: Record<string, Municipality> = {};
  const zonasMap: Record<string, Set<string>> = {};
  const ioMapCount: Record<string, number> = {};

  parsed.data.forEach((row: any) => {
    const mpio = row['MPIO']?.trim();
    // CSV header has trailing space: "I.E. "
    const ieName = (row['I.E. '] ?? row['I.E.'])?.trim().replace(IE_PREFIX, 'I.E. ');
    const total = parseInt(row['TOTAL'], 10);
    const zona = row['ZONA']?.trim();
    const estrategia = row['ESTRATEGIA']?.trim();
    const programa = row['PROGRAMA']?.trim();

    // Skip rows without municipality, institution name, or with zero/NaN total
    if (!mpio || !ieName || isNaN(total) || total === 0) return;

    if (!mpiosMap[mpio]) {
      mpiosMap[mpio] = {
        name: mpio,
        zona: zona || 'DESCONOCIDA',
        totalStudents: 0,
        institutions: [],
        coordinates: getMpioCoordinates(mpio),
      };
    }

    if (zona) {
      if (!zonasMap[zona]) zonasMap[zona] = new Set();
      zonasMap[zona].add(mpio);
    }

    mpiosMap[mpio].totalStudents += total;

    const ieKey = institutionKey(ieName);
    let inst = mpiosMap[mpio].institutions.find((i) => institutionKey(i.name) === ieKey);
    if (!inst) {
      if (!ioMapCount[mpio]) ioMapCount[mpio] = 0;
      ioMapCount[mpio] += 1;

      const baseCoords = getMpioCoordinates(mpio);
      const coords = getJitteredCoords(baseCoords, ioMapCount[mpio]);

      inst = {
        id: `${mpio}-${ieName}-${ioMapCount[mpio]}`,
        name: ieName,
        programas: [],
        total: 0,
        mpio,
        zona: zona || '',
        coordinates: coords,
      };
      mpiosMap[mpio].institutions.push(inst);
    }

    inst.name = preferredName(inst.name, ieName);
    inst.total += total;

    // One entry per program: several rows (cohorts, spellings) add up
    const existing = inst.programas.find(
      (p) => p.programa === (programa || '') && p.estrategia === (estrategia || ''),
    );
    if (existing) {
      existing.total += total;
    } else {
      inst.programas.push({
        programa: programa || '',
        estrategia: estrategia || '',
        total: total,
      });
    }
  });

  const municipalities = Object.values(mpiosMap).sort((a, b) =>
    a.name.localeCompare(b.name, 'es')
  );

  // Compute approximate zone centers from their municipalities
  const zonasParsed: Record<string, {
    totalStudents: number;
    mpios: string[];
    coordinates: [number, number];
  }> = {};

  for (const [zona, mpiosSet] of Object.entries(zonasMap)) {
    const mpiosList = Array.from(mpiosSet);
    let totalScore = 0;
    let sumLng = 0;
    let sumLat = 0;

    mpiosList.forEach(m => {
      const mpioData = mpiosMap[m];
      if (mpioData) {
        totalScore += mpioData.totalStudents;
        sumLng += mpioData.coordinates[0];
        sumLat += mpioData.coordinates[1];
      }
    });

    zonasParsed[zona] = {
      totalStudents: totalScore,
      mpios: mpiosList,
      coordinates: mpiosList.length > 0
        ? [sumLng / mpiosList.length, sumLat / mpiosList.length]
        : [-75.5, 5.0],
    };
  }

  return {
    municipalities,
    zonas: zonasParsed,
  };
}
