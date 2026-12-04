import { useMemo, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Building, ArrowLeft, Droplets, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import InstitutionPopup from './municipality/InstitutionPopup';
import StrategyChart from './municipality/StrategyChart';

export default function MunicipalityPanel() {
  const {
    activeMunicipality,
    setActiveMunicipality,
    activeInstitutionId,
    setActiveInstitutionId,
    setSidebarOpen,
    isPanelCollapsed: isCollapsed,
    setPanelCollapsed: setIsCollapsed,
  } = useAppStore();


  useEffect(() => {
    setIsCollapsed(false);
  }, [activeMunicipality?.name, setIsCollapsed]);

  const activeInstitution = useMemo(() => {
    if (!activeMunicipality || !activeInstitutionId) return null;
    return activeMunicipality.institutions.find(i => i.id === activeInstitutionId);
  }, [activeMunicipality, activeInstitutionId]);

  if (!activeMunicipality) return null;

  return (
    <>
      {/* Floating Tooltip for Active Institution */}
      <AnimatePresence>
        {activeInstitution && (
          <InstitutionPopup
            key="tooltip-inst"
            institution={activeInstitution}
            onClose={() => setActiveInstitutionId(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        <motion.div
        key="local-panel"
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: isCollapsed ? '100%' : 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="absolute top-0 right-0 h-full w-(--mpio-panel-width) glass border-l z-20 flex flex-col pointer-events-auto"
        style={{ borderColor: 'var(--ui-line)' }}
      >
        {/* Collapse/Expand Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-1/2 -left-12 -translate-y-1/2 glass p-3 rounded-l-xl border-r-0 shadow-2xl transition-all active:scale-95 flex items-center justify-center"
          style={{ color: 'var(--ui-accent)' }}
          title={isCollapsed ? "Ver datos de municipio" : "Ocultar panel"}
        >
          {isCollapsed ? <ChevronLeft className="w-5 h-5 animate-pulse" /> : <ChevronRight className="w-5 h-5" />}
        </button>
        {/* Header */}
        <div className="p-8 shrink-0" style={{ borderBottom: '1px solid var(--ui-line)' }}>
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <h2 className="font-serif text-4xl leading-tight break-words pr-4" style={{ color: 'var(--ui-title)' }}>
                {activeMunicipality.name}
              </h2>
              <div className="font-mono text-xs mt-1 uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--ui-accent)' }}>
                <Droplets className="w-3 h-3" />
                Sede Central / Zona {activeMunicipality.zona}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 glass rounded-xl">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: 'var(--ui-accent)' }} />
                <p className="font-mono text-caption uppercase tracking-widest opacity-50" style={{ color: 'var(--ui-label)' }}>Estudiantes</p>
              </div>
              <div className="font-mono text-2xl font-bold mt-1" style={{ color: 'var(--ui-title)' }}>
                {activeMunicipality.totalStudents.toLocaleString('es-CO')}
              </div>
            </div>
            <div className="p-4 glass rounded-xl">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4" style={{ color: 'var(--ui-secondary)' }} />
                <p className="font-mono text-caption uppercase tracking-widest opacity-50" style={{ color: 'var(--ui-label)' }}>Inst. Educativas</p>
              </div>
              <div className="font-mono text-2xl font-bold mt-1" style={{ color: 'var(--ui-title)' }}>
                {activeMunicipality.institutions.length}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 touch-pan-y">
          {/* Stacked bar chart by strategy */}
          <StrategyChart municipality={activeMunicipality} />

          {/* Institutions list */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-4">
              <h3 className="font-mono text-caption uppercase opacity-50 tracking-widest" style={{ color: 'var(--ui-label-bright)' }}>
                Instituciones ({activeMunicipality.institutions.length})
              </h3>
              <div className="flex items-center gap-1 opacity-50" style={{ color: 'var(--ui-label-bright)' }} title="Estudiantes">
                <Users className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="space-y-3">
              {activeMunicipality.institutions.map(inst => {
                const isActive = activeInstitutionId === inst.id;
                return (
                  <button
                    key={inst.id}
                    onClick={() => setActiveInstitutionId(isActive ? null : inst.id)}
                    className={cn(
                      "w-full text-left p-4 rounded-lg transition-all duration-300 active:scale-95 group",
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
                    <div className="flex justify-between items-start gap-4">
                      <h4
                        className="font-serif text-xl leading-tight"
                        style={{ color: isActive ? 'var(--ui-accent-soft)' : 'var(--ui-title)' }}
                      >
                        {inst.name}
                      </h4>
                      <span
                        className="font-mono text-sm font-bold shrink-0 px-2 py-1 rounded-md"
                        style={{
                          color: 'var(--ui-accent)',
                          backgroundColor: 'var(--ui-fill-subtle)',
                        }}
                      >
                        {inst.total}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 shrink-0 text-center" style={{ borderTop: '1px solid var(--ui-line)' }}>
          <button
            onClick={() => {
              setActiveMunicipality(null);
              setActiveInstitutionId(null);
              setSidebarOpen(true);
            }}
            className="w-full py-4 glass rounded-xl font-mono text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 active:scale-95"
            style={{ color: 'var(--ui-title)' }}
          >
            <ArrowLeft className="w-4 h-4 opacity-50" />
            Cerrar Municipio
          </button>
          <p className="mt-6 font-serif italic opacity-40 text-sm" style={{ color: 'var(--ui-label-bright)' }}>"El agua como camino de conocimiento"</p>
        </div>
      </motion.div>
    </AnimatePresence>
    </>
  );
}
