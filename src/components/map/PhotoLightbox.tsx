import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type { SedeConfig } from '../../data/sedesData';

/** Full-screen view of a sede photo. */
export default function PhotoLightbox({ sede, onClose }: { sede: SedeConfig; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-10 backdrop-blur-2xl bg-black/75 pointer-events-auto"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl max-h-[90vh] glass rounded-3xl p-6 sm:p-8 border shadow-2xl overflow-hidden flex flex-col items-center"
        style={{
          borderColor: 'var(--ui-lightbox-border)',
          backgroundColor: 'var(--ui-lightbox-bg)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-3 rounded-full glass border transition-all active:scale-95 shadow-xl"
          style={{
            color: 'var(--ui-title)',
            backgroundColor: 'var(--ui-lightbox-button-bg)',
            borderColor: 'var(--ui-line-strong)',
          }}
          title="Cerrar vista ampliada"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="w-full flex flex-col items-center gap-4">
          <div
            className="rounded-2xl overflow-hidden shadow-2xl border max-h-[72vh] flex items-center justify-center bg-black/20"
            style={{ borderColor: 'var(--ui-line-medium)' }}
          >
            <img
              src={sede.image}
              alt={sede.name}
              className="max-h-[72vh] w-auto object-contain rounded-2xl"
            />
          </div>
          <div className="text-center">
            <h3 className="font-serif text-3xl font-bold" style={{ color: 'var(--ui-title)' }}>
              {sede.name}
            </h3>
            <p className="font-mono text-xs uppercase tracking-widest mt-1" style={{ color: 'var(--ui-accent)' }}>
              Subregión {sede.subregion}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
