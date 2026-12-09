import { Droplets, PlayCircle, Type, type LucideIcon } from 'lucide-react';

interface RoundButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  /** Filled with the accent color. Toggles are filled only while on. */
  filled: boolean;
  pressed?: boolean;
}

function RoundButton({ icon: Icon, label, onClick, filled, pressed }: RoundButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-pressed={pressed}
      title={label}
      className="flex flex-col items-center gap-1.5 cursor-pointer group"
    >
      <span
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-transform group-active:scale-95 ${filled ? '' : 'card-smoke'}`}
        style={filled
          ? { background: 'var(--ui-accent)', color: 'var(--ui-on-accent)' }
          : { color: 'var(--ui-card-accent)' }}
      >
        <Icon className="w-6 h-6" />
      </span>
      <span
        className="text-xs font-bold uppercase tracking-wider [text-shadow:0_1px_3px_var(--ui-map-backdrop)]"
        style={{ color: 'var(--ui-title)' }}
      >
        {label}
      </span>
    </button>
  );
}

interface MapControlsProps {
  isWaterOn: boolean;
  onToggleWater: () => void;
  areLabelsOn: boolean;
  onToggleLabels: () => void;
  onOpenVideos: () => void;
}

/** Water and names toggles, and the video repository button. */
export default function MapControls({ isWaterOn, onToggleWater, areLabelsOn, onToggleLabels, onOpenVideos }: MapControlsProps) {
  return (
    <div className="absolute bottom-6 left-[calc(50%+var(--sidebar-width)/2)] -translate-x-1/2 z-[100] flex items-start gap-6">
      <RoundButton icon={Droplets} label="Agua" onClick={onToggleWater} filled={isWaterOn} pressed={isWaterOn} />
      <RoundButton icon={Type} label="Nombres" onClick={onToggleLabels} filled={areLabelsOn} pressed={areLabelsOn} />
      <RoundButton icon={PlayCircle} label="Videos" onClick={onOpenVideos} filled />
    </div>
  );
}
