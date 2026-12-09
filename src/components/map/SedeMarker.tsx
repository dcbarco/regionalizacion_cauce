import { useEffect, useState } from 'react';
import { Marker } from 'react-map-gl/maplibre';
import { Landmark } from 'lucide-react';
import type { SedeConfig } from '../../data/sedesData';
import { getMpioCoordinates } from '../../data/coordinates';

interface SedeMarkerProps {
  sede: SedeConfig;
  isActive: boolean;
  isFaded: boolean;
  onToggle: (willBeActive: boolean) => void;
}

export default function SedeMarker({ sede, isActive, isFaded, onToggle }: SedeMarkerProps) {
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
                backgroundColor: 'var(--ui-accent)',
                width: '2.5rem',
                height: '2.5rem',
                top: '50%',
                left: '50%',
                marginLeft: '-1.25rem',
                marginTop: '-1.25rem',
              }}
            />
          )}

          <div
            className="p-2 rounded-full border-2 transition-all"
            style={{
              background: isActive ? 'var(--ui-marker-bg-active)' : 'var(--ui-marker-bg)',
              borderColor: 'var(--ui-marker-border)',
              boxShadow: isActive ? 'var(--ui-marker-glow-active)' : 'var(--ui-marker-glow)',
            }}
          >
            <Landmark className="w-6 h-6" style={{ color: isActive ? 'var(--ui-marker-icon-active)' : 'var(--ui-marker-icon)' }} />
          </div>

          {!isActive && (
            <div
              className="mt-2 px-2 py-1 rounded text-micro font-mono font-semibold shadow-md"
              style={{ backgroundColor: 'var(--ui-accent)', color: 'var(--ui-on-accent)' }}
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
                {/* Heat halo: a radial gradient, much cheaper than a CSS blur on the integrated GPU */}
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full pointer-events-none"
                  style={{ background: 'var(--ui-impact-halo)' }}
                />
                {!isSedeLocation && (
                  <div
                    className="relative w-5 h-5 rounded-full animate-pulse border-[3px]"
                    style={{
                      backgroundColor: 'var(--ui-impact-dot)',
                      borderColor: 'var(--ui-impact-dot-border)',
                      boxShadow: 'var(--ui-impact-dot-shadow)',
                    }}
                  />
                )}
                <div
                  className={`${isSedeLocation ? 'mt-7' : 'mt-2'} px-2 py-1 backdrop-blur-md border rounded-md text-label font-bold tracking-widest uppercase shadow-xl relative z-10`}
                  style={{
                    backgroundColor: 'var(--ui-impact-label-bg)',
                    borderColor: 'var(--ui-impact-label-border)',
                    color: 'var(--ui-title)',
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
