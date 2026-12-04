import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import type { Municipality } from '../../lib/dataParser';
import { cn } from '../../lib/utils';

interface MunicipalityItemProps {
  municipality: Municipality;
  isActive: boolean;
  onSelect: () => void;
}

/** One municipality in the menu, with its students per strategy. */
export default function MunicipalityItem({ municipality: m, isActive, onSelect }: MunicipalityItemProps) {
  let uPueblo = 0;
  let uColegio = 0;
  let uCampo = 0;
  m.institutions.forEach(inst => {
    inst.programas.forEach(p => {
      const est = p.estrategia.trim().toUpperCase();
      if (est === 'U EN TU PUEBLO') uPueblo += p.total;
      if (est === 'U EN TU COLEGIO') uColegio += p.total;
      if (est === 'U EN EL CAMPO') uCampo += p.total;
    });
  });

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={onSelect}
      className={cn(
        "w-full text-left py-2 px-3 rounded-lg flex items-center justify-between group transition-all duration-300 active:scale-95 touch-manipulation",
        isActive
          ? "glass border-transparent border-l-4 shadow-[0_0_15px_rgba(0,229,255,0.1)]"
          : "border border-transparent transition-colors"
      )}
      style={{
        borderLeftColor: isActive ? 'var(--ui-accent)' : undefined,
        backgroundColor: isActive
          ? 'var(--ui-accent-wash)'
          : undefined,
      }}
    >
      <div>
        <h3
          className="font-serif text-[1rem] transition-colors leading-tight"
          style={{ color: isActive ? 'var(--ui-accent-soft)' : 'var(--ui-title)' }}
        >
          {m.name}
        </h3>
        <div className="font-mono text-micro mt-0.5 uppercase tracking-wider flex flex-wrap gap-x-2 gap-y-0.5" style={{ color: 'var(--ui-text-faint)' }}>
          <span>{m.institutions.length} I.E.</span>
          {uPueblo > 0 && (
            <>
              <span style={{ color: 'var(--ui-separator-dot)' }}>•</span>
              <span className="text-orange-500/90 font-semibold">U.Pueblo: {uPueblo}</span>
            </>
          )}
          {uColegio > 0 && (
            <>
              <span style={{ color: 'var(--ui-separator-dot)' }}>•</span>
              <span className="text-cyan-500/90 font-semibold">U.Colegio: {uColegio}</span>
            </>
          )}
          {uCampo > 0 && (
            <>
              <span style={{ color: 'var(--ui-separator-dot)' }}>•</span>
              <span className="text-green-500/90 font-semibold">U.Campo: {uCampo}</span>
            </>
          )}
        </div>
      </div>
      <ChevronRight
        className="w-4 h-4 transition-transform shrink-0"
        style={{
          color: isActive
            ? 'var(--ui-accent)'
            : 'var(--ui-chevron)',
          transform: isActive ? 'translateX(4px)' : undefined,
        }}
      />
    </motion.button>
  );
}
