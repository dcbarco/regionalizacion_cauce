import { useAppStore } from '../store/appStore';
import { ChevronLeft, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import SedeGrid from './sidebar/SedeGrid';
import MunicipalityItem from './sidebar/MunicipalityItem';

export default function Sidebar() {
  const { data, activeMunicipality, setActiveMunicipality, setActiveSedeId, isSidebarOpen, setSidebarOpen } = useAppStore();

  const mpios = data.municipalities;

  return (
    <>
      <button
        onClick={() => setSidebarOpen(!isSidebarOpen)}
        className={cn(
          "absolute top-6 z-20 glass p-3 rounded-r-xl border-l-0 shadow-2xl transition-all duration-500",
          isSidebarOpen ? "left-(--sidebar-width)" : "left-0"
        )}
        style={{ color: 'var(--ui-title)' }}
      >
        {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute top-0 left-0 h-full w-(--sidebar-width) glass border-r flex flex-col z-10 shadow-2xl overflow-hidden"
            style={{ borderColor: 'var(--ui-line)' }}
          >
            {/* Compact Header / Logo */}
            <div className="px-4 py-3 shrink-0 flex items-center gap-3" style={{ borderBottom: '1px solid var(--ui-line)' }}>
              <img
                src="/logo/logo cauce naranja completo.png"
                alt="CAUCE Logo"
                className="h-12 w-auto object-contain shrink-0"
              />
              <div>
                <p
                  className="font-serif text-lg font-bold tracking-wide uppercase leading-tight"
                  style={{ color: 'var(--ui-accent-soft)' }}
                >
                  Regionalización
                </p>
                <p className="text-caption font-mono uppercase tracking-widest" style={{ color: 'var(--ui-text-muted)' }}>
                  U. de Caldas
                </p>
              </div>
            </div>

            {/* Compact Sedes 2x2 Grid */}
            <SedeGrid />

            {/* Articulación Header */}
            <div className="px-4 py-2 shrink-0 border-b flex items-center justify-between" style={{ borderColor: 'var(--ui-line)' }}>
              <p className="text-caption font-bold font-mono uppercase tracking-wider" style={{ color: 'var(--ui-accent-soft)' }}>
                ARTICULACIÓN
              </p>
              <p className="text-micro font-mono uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--ui-accent-wash)', color: 'var(--ui-accent-soft)' }}>
                {mpios.length} municipios
              </p>
            </div>

            {/* Scrollable Municipalities List */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 space-y-1 touch-pan-y scroll-smooth pointer-events-auto">
              <AnimatePresence>
                {mpios.map((m) => {
                  const isActive = activeMunicipality?.name === m.name;
                  return (
                    <MunicipalityItem
                      key={m.name}
                      municipality={m}
                      isActive={isActive}
                      onSelect={() => {
                        if (isActive) window.dispatchEvent(new CustomEvent('app:refocus'));
                        setActiveMunicipality(m);
                        setActiveSedeId(null);
                        setSidebarOpen(false);
                      }}
                    />
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
