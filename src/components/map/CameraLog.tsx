import { useEffect, useState } from 'react';
import { useMap } from 'react-map-gl/maplibre';
import { Check, Copy } from 'lucide-react';

interface CameraState {
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
}

const format = (c: CameraState) =>
  `center: [${c.center[0].toFixed(5)}, ${c.center[1].toFixed(5)}], zoom: ${c.zoom.toFixed(2)}, pitch: ${c.pitch.toFixed(1)}, bearing: ${c.bearing.toFixed(1)}`;

/** Live camera position, shown only in camera mode (?camara). */
export default function CameraLog() {
  const { current: mapRef } = useMap();
  const [camera, setCamera] = useState<CameraState | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    let frame = 0;
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const c = map.getCenter();
        setCamera({ center: [c.lng, c.lat], zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() });
      });
    };
    read();
    map.on('move', read);
    return () => {
      cancelAnimationFrame(frame);
      map.off('move', read);
    };
  }, [mapRef]);

  if (!camera) return null;
  const text = format(camera);

  return (
    <div className="card-smoke absolute top-6 left-1/2 -translate-x-1/2 z-[120] rounded-2xl pl-4 pr-2 py-2 flex items-center gap-3 font-mono text-sm pointer-events-auto">
      <span className="flex flex-col">
        <span>
          <b style={{ color: 'var(--ui-card-accent)' }}>Cámara</b> {text}
        </span>
        {/* Camera mode turns the inactivity reset off: say so, or it looks broken */}
        <span className="font-sans text-xs" style={{ color: 'var(--ui-card-text-soft)' }}>
          Reinicio por inactividad apagado. Quita ?camara de la dirección para activarlo.
        </span>
      </span>
      <button
        onClick={() => {
          navigator.clipboard?.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="h-10 px-3 rounded-xl flex items-center gap-1.5 font-sans font-semibold cursor-pointer active:scale-95"
        style={{ backgroundColor: 'var(--ui-card-fill)' }}
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        {copied ? 'Copiado' : 'Copiar'}
      </button>
    </div>
  );
}
