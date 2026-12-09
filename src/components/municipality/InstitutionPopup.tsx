import { motion } from 'motion/react';
import { GraduationCap, School, X } from 'lucide-react';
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
      className="card-smoke fixed top-1/2 left-[calc(50%-var(--mpio-panel-width)/2)] z-50 w-(--popup-width) p-5 rounded-3xl flex flex-col pointer-events-auto"
    >
      {/* Header */}
      <div className="flex items-center gap-4 pb-4">
        <div
          className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'var(--ui-accent)', color: 'var(--ui-on-accent)' }}
        >
          <School className="w-7 h-7" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-serif text-xl font-bold leading-tight">{institution.name}</h4>
          <p
            className="mt-1.5 inline-flex rounded-full px-3 py-1 text-sm font-semibold"
            style={{ backgroundColor: 'var(--ui-card-fill)' }}
          >
            Zona {institution.zona.toLowerCase()}
          </p>
        </div>
        <button
          onClick={onClose}
          className="w-12 h-12 shrink-0 self-start rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-95"
          style={{ backgroundColor: 'var(--ui-card-fill)' }}
          title="Cerrar detalle"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Programs */}
      <div className="flex gap-4 pt-4 border-t" style={{ borderColor: 'var(--ui-card-line)' }}>
        <div className="w-14 shrink-0 flex justify-center pt-0.5">
          <GraduationCap className="w-6 h-6" style={{ color: 'var(--ui-card-text-soft)' }} />
        </div>
        <div className="flex-1 min-w-0">
          <h5 className="text-base font-bold">Programas ofertados ({institution.programas.length})</h5>
          <ul className="mt-2 max-h-[45vh] overflow-y-auto touch-pan-y pr-1 custom-scrollbar">
            {institution.programas.map((p, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between gap-3 py-3 border-b last:border-b-0"
                style={{ borderColor: 'var(--ui-card-line)' }}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-card-accent)' }}>
                    {p.estrategia}
                  </p>
                  <p className="mt-0.5 text-sm leading-snug" style={{ color: 'var(--ui-card-text-soft)' }}>{p.programa}</p>
                </div>
                <span
                  className="shrink-0 min-w-12 px-2.5 py-1 rounded-full text-sm font-bold text-center text-white"
                  style={{ backgroundColor: 'var(--ui-brand)' }}
                >
                  {p.total}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
