import { Sun, Moon } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { motion } from 'motion/react';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useAppStore();
  const isLight = theme === 'light';

  return (
    <button
      onClick={toggleTheme}
      className="relative flex items-center w-18 h-9 rounded-full p-1 transition-all duration-500 cursor-pointer group active:scale-95"
      style={{
        background: 'var(--ui-toggle-track)',
        border: '1px solid var(--ui-line-medium)',
        boxShadow: 'var(--ui-toggle-track-shadow)',
      }}
      title={isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
    >
      {/* Background icons (static, fade in/out) */}
      <div className="absolute inset-0 flex items-center justify-between px-2.5 pointer-events-none">
        <Sun
          className="w-4 h-4 transition-all duration-500"
          style={{
            color: 'var(--ui-toggle-sun)',
            opacity: isLight ? 0.4 : 0.2,
          }}
        />
        <Moon
          className="w-4 h-4 transition-all duration-500"
          style={{
            color: 'var(--ui-toggle-moon)',
            opacity: isLight ? 0.2 : 0.4,
          }}
        />
      </div>

      {/* Sliding thumb */}
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center"
        style={{
          background: 'var(--ui-toggle-thumb)',
          boxShadow: 'var(--ui-toggle-thumb-shadow)',
          marginLeft: isLight ? '0px' : 'auto',
        }}
      >
        {isLight ? (
          <Sun className="w-4 h-4 text-white" strokeWidth={2.5} />
        ) : (
          <Moon className="w-4 h-4 text-white" strokeWidth={2.5} />
        )}
      </motion.div>
    </button>
  );
}
