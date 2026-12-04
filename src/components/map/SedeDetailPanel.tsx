import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Maximize2, X } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import type { SedeConfig } from '../../data/sedesData';
import PhotoLightbox from './PhotoLightbox';

export default function SedeDetailPanel({ sede }: { sede: SedeConfig }) {
  const { setActiveSedeId, setSidebarOpen } = useAppStore();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <div className="absolute top-8 right-8 z-[100] w-(--sede-panel-width) pointer-events-none">
        <div className="glass neon-border border-2 p-8 rounded-2xl animate-in slide-in-from-right-4 fade-in duration-500 shadow-2xl relative overflow-hidden pointer-events-auto">
          <button
            onClick={() => {
              setActiveSedeId(null);
              setSidebarOpen(true);
            }}
            className="absolute top-6 right-6 z-20 p-2 rounded-full glass border transition-all active:scale-95 shadow-lg cursor-pointer"
            style={{
              color: 'var(--ui-title)',
              borderColor: 'var(--ui-line-strong)',
            }}
            title="Cerrar detalles de sede"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full" style={{ background: 'var(--ui-glow-primary)' }} />
          <div className="absolute bottom-0 left-0 w-32 h-32 blur-3xl rounded-full" style={{ background: 'var(--ui-glow-secondary)' }} />

          <div className="relative z-10">
            <div
              className="inline-block px-3 py-1 text-caption font-mono tracking-[0.2em] uppercase rounded-full mb-4"
              style={{
                backgroundColor: 'var(--ui-badge-bg)',
                color: 'var(--ui-accent)',
                border: '1px solid var(--ui-badge-border)',
              }}
            >
              Detalles de Sede
            </div>

            <h3 className="font-serif text-4xl mb-2 drop-shadow-md" style={{ color: 'var(--ui-title)' }}>
              {sede.name}
            </h3>

            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--ui-accent)' }} />
              <h4 className="font-mono text-sm tracking-widest uppercase" style={{ color: 'var(--ui-subtitle)' }}>
                {sede.subregion}
              </h4>
            </div>

            {sede.image && (
              <div
                onClick={() => setIsExpanded(true)}
                className="mb-6 rounded-2xl overflow-hidden border shadow-lg relative h-44 bg-slate-900/10 cursor-pointer transition-all duration-300 active:scale-[0.99]"
                style={{
                  borderColor: 'var(--ui-photo-border)',
                }}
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />

                {/* Always visible: touch screens have no hover */}
                <div className="absolute bottom-2 right-2 pointer-events-none">
                  <div className="px-3.5 py-2 rounded-full bg-black/60 border border-white/40 flex items-center gap-2 text-white text-xs font-mono shadow-2xl">
                    <Maximize2 className="w-4 h-4" />
                    <span>Ampliar foto</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-6">
              <div className="rounded-xl p-5" style={{ backgroundColor: 'var(--ui-box-bg)', border: '1px solid var(--ui-line)' }}>
                <p className="font-mono text-caption uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: 'var(--ui-accent)' }}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Zonas Impactadas
                </p>
                <div className="flex flex-wrap gap-2">
                  {sede.impacted.map(z => (
                    <span
                      key={z}
                      className="px-2 py-1 rounded text-xs font-mono"
                      style={{
                        backgroundColor: 'var(--ui-fill-subtle)',
                        border: '1px solid var(--ui-box-border)',
                        color: 'var(--ui-chip-text)',
                      }}
                    >
                      {z}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="rounded-xl p-5 flex items-center justify-between"
                style={{
                  background: 'var(--ui-total-gradient)',
                  border: '1px solid var(--ui-total-border)',
                }}
              >
                <div>
                  <p className="font-mono text-caption uppercase tracking-widest mb-1" style={{ color: 'var(--ui-accent-soft)' }}>Impacto Total</p>
                  <p className="font-sans text-xs" style={{ color: 'var(--ui-text-muted)' }}>Estudiantes beneficiados</p>
                </div>
                <p className="font-serif text-5xl drop-shadow-lg" style={{ color: 'var(--ui-title)' }}>{sede.impact}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && sede.image && <PhotoLightbox sede={sede} onClose={() => setIsExpanded(false)} />}
      </AnimatePresence>
    </>
  );
}
