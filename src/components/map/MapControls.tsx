import { Droplet, PlayCircle } from 'lucide-react';

interface MapControlsProps {
  isLight: boolean;
  waterLevel: number;
  onWaterLevelChange: (level: number) => void;
  onOpenVideos: () => void;
}

/** Water slider and video repository button. */
export default function MapControls({ isLight, waterLevel, onWaterLevelChange, onOpenVideos }: MapControlsProps) {
  return (
    <div className="absolute bottom-8 left-[calc(50%+var(--sidebar-width)/2)] -translate-x-1/2 z-[100] flex items-center gap-4">
      <div 
        className="flex flex-col items-center px-6 py-3 rounded-full shadow-2xl backdrop-blur-md border border-white/20"
        style={{ background: 'var(--ui-accent)' }}
      >
        <label
          className="text-micro font-mono tracking-[0.3em] uppercase mb-2 drop-shadow-md flex items-center gap-2"
          style={{ color: 'var(--ui-on-accent)' }}
        >
          Te rodea el agua <Droplet className="w-3 h-3" style={{ color: 'var(--ui-on-accent)' }} />
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={waterLevel}
          onChange={(e) => onWaterLevelChange(parseFloat(e.target.value))}
          className={`w-48 h-1 rounded-lg appearance-none cursor-pointer ${isLight ? 'accent-white' : 'accent-black'}`}
          style={{ background: 'var(--ui-on-accent-track)' }}
        />
      </div>

      <button 
        onClick={onOpenVideos}
        className="p-4 rounded-full shadow-2xl transition-all active:scale-95 group flex items-center justify-center backdrop-blur-md border border-white/20"
        style={{
          background: 'var(--ui-accent)',
          color: 'var(--ui-on-accent)',
        }}
        title="Repositorio de Anécdotas"
      >
        <PlayCircle className="w-6 h-6" />
      </button>
    </div>
  );
}
