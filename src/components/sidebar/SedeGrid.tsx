import { useAppStore } from '../../store/appStore';
import { SEDES_DATA } from '../../data/sedesData';
import { cn } from '../../lib/utils';

/** Buttons for the four regional sedes. */
export default function SedeGrid() {
  const { setActiveMunicipality, activeSedeId, setActiveSedeId, setSidebarOpen } = useAppStore();

  return (
    <div className="px-3 py-2.5 shrink-0 border-b" style={{ borderColor: 'var(--ui-line)' }}>
      <p className="text-caption font-bold font-mono uppercase tracking-wider mb-1.5 ml-1" style={{ color: 'var(--ui-accent-soft)' }}>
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
                  : "active:scale-95"
              )}
              style={{
                backgroundColor: isActive
                  ? 'var(--ui-sede-button-bg-active)'
                  : 'var(--ui-sede-button-bg)',
                borderColor: isActive
                  ? 'var(--ui-accent)'
                  : 'var(--ui-sede-button-border)',
              }}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className="font-serif text-[0.8125rem] truncate"
                  style={{ color: isActive ? 'var(--ui-accent-soft)' : 'var(--ui-sede-button-text)' }}
                >
                  {shortName}
                </span>
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0 ml-1"
                  style={{
                    backgroundColor: isActive ? 'var(--ui-accent)' : 'var(--ui-sede-button-dot)',
                  }}
                />
              </div>
              <span className="font-mono text-micro" style={{ color: 'var(--ui-text-faint)' }}>
                {sede.impact} est.
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
