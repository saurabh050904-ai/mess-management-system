const TYPE_STYLES = {
  success: { border: "#00e676", color: "#00e676", bg: "#00e67611" },
  error:   { border: "#ff4f4f", color: "#ff4f4f", bg: "#ff4f4f11" },
  warning: { border: "#ffd740", color: "#ffd740", bg: "#ffd74011" },
  info:    { border: "#00d4ff", color: "#00d4ff", bg: "#00d4ff11" },
};

const TYPE_ICONS = { success: "✅", error: "❌", warning: "⚠️", info: "ℹ️" };

export function Toast({ toasts }) {
  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-xs w-full sm:max-w-sm">
      {toasts.map((t) => {
        const s = TYPE_STYLES[t.type] || TYPE_STYLES.info;
        return (
          <div
            key={t.id}
            className="animate-slide-in rounded-xl px-4 py-3 text-sm flex items-center gap-3 shadow-lg"
            style={{ background: s.bg, border: `1px solid ${s.border}66`, color: s.color }}
          >
            <span>{TYPE_ICONS[t.type]}</span>
            <span className="flex-1 text-white/90">{t.msg}</span>
          </div>
        );
      })}
    </div>
  );
}

export default Toast;
