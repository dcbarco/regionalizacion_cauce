import { motion } from 'motion/react';
import { Info, X } from 'lucide-react';
import type { Institution } from '../../lib/dataParser';

/** Draggable card with the programs of one institution. */
export default function InstitutionPopup({ institution, onClose }: { institution: Institution; onClose: () => void }) {
  return (
    <motion.div
      drag
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.9, y: "-50%", x: "-50%" }}
      animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
      exit={{ opacity: 0, scale: 0.9, y: "-50%", x: "-50%" }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="fixed top-1/2 left-[calc(50%-var(--mpio-panel-width)/2)] z-50 w-(--popup-width) p-6 rounded-3xl flex flex-col pointer-events-auto backdrop-blur-2xl border"
      style={{
        backgroundColor: 'var(--ui-popup-bg)',   // Frosted dark glass in dark mode
        borderColor: 'var(--ui-popup-border)',
        boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.15)',
      }}
    >
      <div className="flex items-start gap-3 mb-4 relative pb-4" style={{ borderBottom: '1px solid var(--ui-popup-line)' }}>
        <div
          className="p-3.5 rounded-2xl shrink-0 flex items-center justify-center border"
          style={{
            backgroundColor: '#ffffff',
            borderColor: 'rgba(255, 255, 255, 0.9)',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
          }}
        >
          <Info className="w-6 h-6" style={{ color: 'var(--ui-brand)' }} />
        </div>
        <div className="pr-12">
          <h4
            className="font-sans font-bold text-xl leading-tight text-slate-800 dark:text-white"
          >
            {institution.name}
          </h4>
          <p className="font-sans text-label font-semibold mt-0.5 tracking-wider uppercase text-slate-600 dark:text-white">
            {institution.zona}
          </p>
        </div>
        <button 
          onClick={onClose}
          className="absolute top-0 right-0 p-2 rounded-full border flex items-center justify-center shadow-lg transition-all duration-300 active:scale-90"
          style={{
            color: 'var(--ui-brand)',
            backgroundColor: 'var(--ui-popup-button-bg)',
            borderColor: 'var(--ui-popup-button-border)',
            boxShadow: '0 4px 14px rgba(234, 88, 12, 0.3)',
          }}
          title="Cerrar detalle"
        >
          <X className="w-4 h-4" strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[50vh] space-y-3 pr-2 custom-scrollbar">
        <h5
          className="font-sans text-label font-bold uppercase tracking-wider mb-2 text-orange-600 dark:text-orange-400"
        >
          Programas Ofertados ({institution.programas.length})
        </h5>
        {institution.programas.map((p, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-4 rounded-2xl border transition-all"
            style={{
              backgroundColor: 'var(--ui-popup-row-bg)',
              borderColor: 'var(--ui-popup-row-border)',
            }}
          >
            <div className="flex flex-col gap-1 flex-1 pr-4">
              <span className="font-sans font-bold text-label tracking-wider uppercase text-slate-800 dark:text-slate-200">{p.estrategia}</span>
              <span className="text-xs leading-relaxed font-sans text-slate-600 dark:text-white">{p.programa}</span>
            </div>
            <span
              className="font-mono text-sm font-bold px-3 py-1.5 rounded-xl text-white flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--ui-brand-bright)',
                boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)',
              }}
            >
              {p.total}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
