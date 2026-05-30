/**
 * StatCard — used in Dashboard to show counts/metrics
 */
export default function StatCard({ icon, label, value, color = "#00d4ff", sub }) {
  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-2 card-hover"
      style={{
        background:   "#111827",
        border:       `1px solid ${color}33`,
      }}
    >
      <div className="text-3xl">{icon}</div>
      <div
        className="font-rajdhani font-bold text-4xl leading-none"
        style={{ color }}
      >
        {value ?? "—"}
      </div>
      <div className="text-muted text-sm">{label}</div>
      {sub && <div className="text-xs text-white/40">{sub}</div>}
    </div>
  );
}
