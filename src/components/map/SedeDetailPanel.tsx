import { useState, type ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import { Check, Landmark, MapPin, MapPinned, Maximize2, Users, X, type LucideIcon } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import type { SedeConfig } from '../../data/sedesData';
import PhotoLightbox from './PhotoLightbox';

/** Card section: icon column aligned with the header badge, thin divider on top. */
function Row({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex gap-4 px-1 py-4 border-t" style={{ borderColor: 'var(--ui-card-line)' }}>
      <div className="w-14 shrink-0 flex justify-center pt-1">
        <Icon className="w-6 h-6" style={{ color: 'var(--ui-card-text-soft)' }} />
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

export default function SedeDetailPanel({ sede }: { sede: SedeConfig }) {
  const { setActiveSedeId, setSidebarOpen } = useAppStore();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <div className="absolute top-20 right-8 z-[100] w-(--sede-panel-width) pointer-events-none">
        <article className="card-smoke max-h-[calc(100vh-7rem)] overflow-y-auto touch-pan-y rounded-3xl p-4 pointer-events-auto animate-in slide-in-from-right-4 fade-in duration-500">
          {/* Photo, with close and expand controls on top of it */}
          <div className="relative h-52 rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--ui-card-fill)' }}>
            <button
              onClick={() => setIsExpanded(true)}
              className="block w-full h-full cursor-pointer transition-transform active:scale-[0.99]"
              title="Toca para ampliar la fotografía"
            >
              <img
                src={sede.image}
                alt={sede.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = 'none';
                }}
              />
              {/* Always visible: touch screens have no hover */}
              <span className="absolute bottom-3 right-3 h-12 px-4 rounded-full bg-black/65 flex items-center gap-2 text-white text-sm font-semibold">
                <Maximize2 className="w-4 h-4" />
                Ampliar foto
              </span>
            </button>

            <button
              onClick={() => {
                setActiveSedeId(null);
                setSidebarOpen(true);
              }}
              className="absolute top-3 right-3 w-12 h-12 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              title="Cerrar detalles de sede"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Header */}
          <div className="flex items-center gap-4 px-1 py-4">
            <div
              className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--ui-accent)', color: 'var(--ui-on-accent)' }}
            >
              <Landmark className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-2xl font-bold leading-tight">{sede.name}</h3>
              <p
                className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold"
                style={{ backgroundColor: 'var(--ui-card-fill)' }}
              >
                <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--ui-card-accent)' }} />
                {sede.subregion}
              </p>
            </div>
          </div>

          <Row icon={Users}>
            <p className="font-serif text-4xl font-bold leading-none">{sede.impact.toLocaleString('es-CO')}</p>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--ui-card-text-soft)' }}>
              Estudiantes beneficiados
            </p>
          </Row>

          <Row icon={MapPinned}>
            <h4 className="text-base font-bold">Zonas impactadas</h4>
            <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {sede.impacted.map((zone) => (
                <li key={zone} className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--ui-card-text-soft)' }}>
                  <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--ui-card-accent)' }} />
                  {zone}
                </li>
              ))}
            </ul>
          </Row>
        </article>
      </div>

      <AnimatePresence>
        {isExpanded && sede.image && <PhotoLightbox sede={sede} onClose={() => setIsExpanded(false)} />}
      </AnimatePresence>
    </>
  );
}
