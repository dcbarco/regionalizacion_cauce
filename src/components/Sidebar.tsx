import { useAppStore } from '../store/appStore';
import { ChevronRight, ChevronLeft, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { SEDES_DATA } from '../data/sedesData';

export default function Sidebar() {
  const { data, activeMunicipality, setActiveMunicipality, activeSedeId, setActiveSedeId, isSidebarOpen, setSidebarOpen, theme } = useAppStore();
  const isLight = theme === 'light';

  const mpios = data.municipalities;

  return (
    <>
      <button
        onClick={() => setSidebarOpen(!isSidebarOpen)}
        className={cn(
          "absolute top-6 z-20 glass p-3 rounded-r-xl border-l-0 shadow-2xl transition-all duration-500",
          isSidebarOpen ? "left-[320px]" : "left-0"
        )}
        style={{ color: isLight ? '#1a1a2e' : '#fff' }}
      >
        {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute top-0 left-0 h-full w-[320px] glass border-r flex flex-col z-10 shadow-2xl overflow-hidden"
            style={{ borderColor: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)' }}
          >
            {/* Compact Header / Logo */}
            <div className="px-4 py-3 shrink-0 flex items-center gap-3" style={{ borderBottom: `1px solid ${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)'}` }}>
              <img
                src="/logo/logo cauce naranja completo.png"
                alt="CAUCE Logo"
                className="h-12 w-auto object-contain shrink-0"
              />
              <div>
                <p
                  className="font-serif text-lg font-bold tracking-wide uppercase leading-tight"
                  style={{ color: isLight ? '#ea580c' : '#67e8f9' }}
                >
                  Regionalización
                </p>
                <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: isLight ? '#6b7280' : '#9ca3af' }}>
                  U. de Caldas
                </p>
              </div>
            </div>

            {/* Compact Sedes 2x2 Grid */}
            <div className="px-3 py-2.5 shrink-0 border-b" style={{ borderColor: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)' }}>
              <p className="text-[10px] font-bold font-mono uppercase tracking-wider mb-1.5 ml-1" style={{ color: isLight ? '#ea580c' : '#67e8f9' }}>
                SEDES REGIONALES
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {SEDES_DATA.map((sede) => {
                  const isActive = activeSedeId === sede.id;
                  const shortName = sede.name.replace('Sede ', '');
                  return (
                    <button
                      key={sede.id}
                      onClick={() => {
                        if (isActive) {
                          setActiveSedeId(null);
                          setSidebarOpen(true);
                        } else {
                          setActiveSedeId(sede.id);
                          setActiveMunicipality(null);
                          setSidebarOpen(false);
                        }
                      }}
                      className={cn(
                        "py-1.5 px-2.5 rounded-lg text-left transition-all duration-200 flex flex-col justify-between border cursor-pointer",
                        isActive
                          ? "shadow-[0_0_12px_rgba(234,88,12,0.25)] font-semibold"
                          : "hover:bg-black/5 dark:hover:bg-white/5"
                      )}
                      style={{
                        backgroundColor: isActive
                          ? (isLight ? 'rgba(234,88,12,0.12)' : 'rgba(34,211,238,0.15)')
                          : (isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.03)'),
                        borderColor: isActive
                          ? (isLight ? '#ea580c' : '#22d3ee')
                          : (isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'),
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className="font-serif text-[13px] truncate"
                          style={{ color: isActive ? (isLight ? '#ea580c' : '#67e8f9') : (isLight ? '#1a1a2e' : '#e2e8f0') }}
                        >
                          {shortName}
                        </span>
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0 ml-1"
                          style={{
                            backgroundColor: isActive ? (isLight ? '#ea580c' : '#22d3ee') : (isLight ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'),
                          }}
                        />
                      </div>
                      <span className="font-mono text-[9px]" style={{ color: isLight ? '#8888aa' : '#9ca3af' }}>
                        {sede.impact} est.
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Articulación Header */}
            <div className="px-4 py-2 shrink-0 border-b flex items-center justify-between" style={{ borderColor: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)' }}>
              <p className="text-[10px] font-bold font-mono uppercase tracking-wider" style={{ color: isLight ? '#ea580c' : '#67e8f9' }}>
                ARTICULACIÓN
              </p>
              <p className="text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ backgroundColor: isLight ? 'rgba(234,88,12,0.08)' : 'rgba(34,211,238,0.1)', color: isLight ? '#ea580c' : '#67e8f9' }}>
                {mpios.length} municipios
              </p>
            </div>

            {/* Scrollable Municipalities List */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 space-y-1 touch-pan-y scroll-smooth pointer-events-auto">
              <AnimatePresence>
                {mpios.map((m) => {
                  const isActive = activeMunicipality?.name === m.name;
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
                      key={m.name}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => {
                        setActiveMunicipality(m);
                        setActiveSedeId(null);
                        setSidebarOpen(false);
                      }}
                      className={cn(
                        "w-full text-left py-2 px-3 rounded-lg flex items-center justify-between group transition-all duration-300 active:scale-95 touch-manipulation",
                        isActive
                          ? "glass border-transparent border-l-4 shadow-[0_0_15px_rgba(0,229,255,0.1)]"
                          : "border border-transparent transition-colors"
                      )}
                      style={{
                        borderLeftColor: isActive ? (isLight ? '#ea580c' : '#22d3ee') : undefined,
                        backgroundColor: isActive
                          ? (isLight ? 'rgba(234,88,12,0.08)' : 'rgba(34,211,238,0.1)')
                          : undefined,
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.backgroundColor = isLight ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.05)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLElement).style.backgroundColor = '';
                        }
                      }}
                    >
                      <div>
                        <h3
                          className="font-serif text-[16px] transition-colors leading-tight"
                          style={{ color: isActive ? (isLight ? '#ea580c' : '#67e8f9') : (isLight ? '#1a1a2e' : '#fff') }}
                        >
                          {m.name}
                        </h3>
                        <div className="font-mono text-[9px] mt-0.5 uppercase tracking-wider flex flex-wrap gap-x-2 gap-y-0.5" style={{ color: isLight ? '#8888aa' : '#9ca3af' }}>
                          <span>{m.institutions.length} I.E.</span>
                          {uPueblo > 0 && (
                            <>
                              <span style={{ color: isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.3)' }}>•</span>
                              <span className="text-orange-500/90 font-semibold">U.Pueblo: {uPueblo}</span>
                            </>
                          )}
                          {uColegio > 0 && (
                            <>
                              <span style={{ color: isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.3)' }}>•</span>
                              <span className="text-cyan-500/90 font-semibold">U.Colegio: {uColegio}</span>
                            </>
                          )}
                          {uCampo > 0 && (
                            <>
                              <span style={{ color: isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.3)' }}>•</span>
                              <span className="text-green-500/90 font-semibold">U.Campo: {uCampo}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 transition-transform shrink-0"
                        style={{
                          color: isActive
                            ? (isLight ? '#ea580c' : '#22d3ee')
                            : (isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.2)'),
                          transform: isActive ? 'translateX(4px)' : undefined,
                        }}
                      />
                    </motion.button>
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
