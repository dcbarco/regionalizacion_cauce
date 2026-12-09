import { useMemo, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Droplets, MapPinned, School, Users } from 'lucide-react';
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

  const stats = [
    { icon: Users, label: 'Estudiantes', value: activeMunicipality.totalStudents.toLocaleString('es-CO') },
    { icon: School, label: 'Inst. educativas', value: activeMunicipality.institutions.length },
  ];

  return (
    <>
      {/* Floating card for the selected institution */}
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
        {/* The right padding travels with the card, so collapsing hides it completely */}
        <motion.div
          key="local-panel"
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: isCollapsed ? '100%' : 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="absolute top-0 right-0 h-full pt-20 pb-8 pr-8 z-20 pointer-events-none"
        >
          {/* Collapse/expand: stays on screen when the card is hidden */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="card-smoke absolute top-1/2 -left-14 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center pointer-events-auto cursor-pointer transition-transform active:scale-95"
            style={{ color: 'var(--ui-card-accent)' }}
            title={isCollapsed ? "Ver datos de municipio" : "Ocultar panel"}
          >
            {isCollapsed ? <ChevronLeft className="w-6 h-6 animate-pulse" /> : <ChevronRight className="w-6 h-6" />}
          </button>

          <article className="card-smoke h-full w-(--mpio-panel-width) rounded-3xl flex flex-col overflow-hidden pointer-events-auto">
            {/* Header */}
            <header className="p-6 pb-5 shrink-0">
              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'var(--ui-accent)', color: 'var(--ui-on-accent)' }}
                >
                  <MapPinned className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif text-3xl font-bold leading-tight break-words">
                    {activeMunicipality.name}
                  </h2>
                  <p
                    className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold"
                    style={{ backgroundColor: 'var(--ui-card-fill)' }}
                  >
                    <Droplets className="w-3.5 h-3.5" style={{ color: 'var(--ui-card-accent)' }} />
                    Zona {activeMunicipality.zona.toLowerCase()}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {stats.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-2xl p-4" style={{ backgroundColor: 'var(--ui-card-fill)' }}>
                    <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--ui-card-text-soft)' }}>
                      <Icon className="w-4 h-4" style={{ color: 'var(--ui-card-accent)' }} />
                      {label}
                    </div>
                    <p className="mt-1 font-serif text-3xl font-bold leading-none">{value}</p>
                  </div>
                ))}
              </div>
            </header>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto touch-pan-y px-6">
              <section className="py-5 border-t" style={{ borderColor: 'var(--ui-card-line)' }}>
                <StrategyChart municipality={activeMunicipality} />
              </section>

              <section className="py-5 border-t" style={{ borderColor: 'var(--ui-card-line)' }}>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-base font-bold">Instituciones ({activeMunicipality.institutions.length})</h3>
                  <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--ui-card-text-soft)' }}>
                    <Users className="w-4 h-4" />
                    Estudiantes
                  </span>
                </div>
                <ul>
                  {activeMunicipality.institutions.map(inst => {
                    const isActive = activeInstitutionId === inst.id;
                    return (
                      <li key={inst.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--ui-card-line)' }}>
                        <button
                          onClick={() => setActiveInstitutionId(isActive ? null : inst.id)}
                          className="w-full min-h-14 my-1 px-3 py-3 rounded-xl flex justify-between items-center gap-4 text-left border-l-4 cursor-pointer transition-transform active:scale-[0.98]"
                          style={{
                            borderLeftColor: isActive ? 'var(--ui-card-accent)' : 'transparent',
                            backgroundColor: isActive ? 'var(--ui-card-fill)' : undefined,
                          }}
                        >
                          <span className="text-base font-semibold leading-snug">{inst.name}</span>
                          <span
                            className="shrink-0 min-w-12 px-2.5 py-1 rounded-full text-sm font-bold text-center"
                            style={{ backgroundColor: 'var(--ui-card-fill)', color: 'var(--ui-card-accent)' }}
                          >
                            {inst.total}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>

            {/* Footer */}
            <footer className="p-6 pt-4 shrink-0 text-center border-t" style={{ borderColor: 'var(--ui-card-line)' }}>
              <button
                onClick={() => {
                  setActiveMunicipality(null);
                  setActiveInstitutionId(null);
                  setSidebarOpen(true);
                }}
                className="w-full h-14 rounded-full text-white text-base font-bold uppercase tracking-wider flex items-center justify-center gap-3 shadow-lg cursor-pointer transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--ui-brand)' }}
              >
                <ArrowLeft className="w-5 h-5" />
                Cerrar municipio
              </button>
              <p className="mt-4 font-serif italic text-sm" style={{ color: 'var(--ui-card-text-soft)' }}>
                "El agua como camino de conocimiento"
              </p>
            </footer>
          </article>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
