import { useLiveClock } from "../hooks";
import { getMealSlot, formatTime } from "../utils/helpers";

const MEAL_COLORS = {
  Morning:   "#ffd740",
  Afternoon: "#ff9800",
  Night:     "#a78bfa",
};

export default function Header({ onMenuClick }) {
  const now  = useLiveClock();
  const slot = getMealSlot(now);

  return (
    <header className="
      sticky top-0 z-30 h-16
      bg-card/90 backdrop-blur-md
      border-b border-border
      flex items-center justify-between
      px-4 sm:px-6
    ">
      {/* Hamburger for mobile */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-muted hover:text-white hover:bg-white/5 transition-colors mr-2"
        aria-label="Open menu"
      >
        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <line x1="3" y1="6"  x2="21" y2="6"/>
          <line x1="3" y1="12" x2="21" y2="12"/>
          <line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      {/* Page title placeholder — filled by each page via document.title */}
      <div className="flex-1 lg:hidden">
        <span className="font-rajdhani font-bold text-accent text-lg">Mess Manager</span>
      </div>

      {/* Clock + slot badge */}
      <div className="flex items-center gap-3 ml-auto">
        <div className="text-right hidden sm:block">
          <div className="font-mono text-accent font-semibold text-lg leading-tight">
            {formatTime(now)} IST
          </div>
          <div className="text-muted text-xs">{now.toDateString()}</div>
        </div>

        {slot ? (
          <div
            className="px-3 py-1 rounded-full text-xs font-semibold border animate-glow hidden sm:block"
            style={{
              color:      MEAL_COLORS[slot],
              background: `${MEAL_COLORS[slot]}15`,
              borderColor:`${MEAL_COLORS[slot]}44`,
            }}
          >
            🍽 {slot} Active
          </div>
        ) : (
          <div className="px-3 py-1 rounded-full text-xs font-semibold border border-white/10 text-muted hidden sm:block">
            ⏸ Off Hours
          </div>
        )}
      </div>
    </header>
  );
}
