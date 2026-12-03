export interface SedeConfig {
  id: string;
  name: string;
  subregion: string;
  image: string;
  impacted: string[];
  impact: number;
  coordinates: [number, number];
  camera: {
    center: [number, number];
    zoom: number;
    pitch: number;
    bearing: number;
  };
}

export const SEDES_DATA: SedeConfig[] = [
  {
    id: 'manizales',
    name: 'Sede Manizales',
    subregion: 'Centro y Centro-sur',
    image: '/Sedes/Manizales.webp',
    impacted: ['Balboa', 'Chinchiná', 'Dosquebradas', 'Manizales', 'Marsella', 'Palestina', 'Villamaría', 'Neira'],
    impact: 2183,
    coordinates: [-75.5174, 5.0689],
    camera: {
      center: [-75.65492, 4.97727],
      zoom: 9.8,
      pitch: 0,
      bearing: -16.9
    }
  },
  {
    id: 'aguadas',
    name: 'Sede Aguadas',
    subregion: 'Norte',
    image: '/Sedes/Aguadas.webp',
    impacted: ['Aguadas', 'Pacora', 'Salamina', 'Filadelfia', 'La Merced', 'Aranzazu'],
    impact: 638,
    coordinates: [-75.4608, 5.6105],
    camera: {
      center: [-75.50198, 5.44937],
      zoom: 9.91,
      pitch: 0,
      bearing: -15.6
    }
  },
  {
    id: 'anserma',
    name: 'Sede Anserma',
    subregion: 'Occidente',
    image: '/Sedes/Anserma.webp',
    impacted: ['Marmato', 'Riosucio', 'Supia', 'Anserma', 'Belalcazar', 'Risaralda', 'San José', 'Viterbo'],
    impact: 900,
    coordinates: [-75.7836, 5.2392],
    camera: {
      center: [-75.71313, 5.22259],
      zoom: 9.74,
      pitch: 0,
      bearing: -19.3
    }
  },
  {
    id: 'ladorada',
    name: 'Sede Guarinocito',
    subregion: 'Oriente',
    image: '/Sedes/Dorada.webp',
    impacted: ['Manzanares', 'Marquetalia', 'Marulanda', 'Pensilvania', 'La Dorada', 'Norcasia', 'Samaná', 'Victoria'],
    impact: 1417,
    coordinates: [-74.6644, 5.4528],
    camera: {
      center: [-74.94321, 5.37266],
      zoom: 9.82,
      pitch: 0,
      bearing: -7.2
    }
  }
];
