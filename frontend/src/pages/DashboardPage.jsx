import { useDashboard } from "../hooks";
import StatCard         from "../components/StatCard";

const MEAL_COLORS = { Morning: "#ffd740", Afternoon: "#ff9800", Night: "#a78bfa" };

function ProgressBar({ label, value, max, color }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex justify-between text-sm mb-2">
        <span style={{ color }}>{label}</span>
        <span className="font-semibold">{value} <span className="text-muted font-normal">/ {max}</span></span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="text-right text-xs text-muted mt-1">{pct}%</div>
    </div>
  );
}

export default function DashboardPage() {
  const { stats, loading } = useDashboard();

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-muted">Loading dashboard…</div>
  );

  if (!stats) return null;

  const { stats: s, todayMeals, deptBreakdown } = stats;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="font-rajdhani font-bold text-2xl sm:text-3xl text-accent mb-6">📊 Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="👥" label="Total Students"  value={s.totalStudents}  color="#00d4ff" />
        <StatCard icon="🏠" label="Hostelers"        value={s.totalHostelers} color="#00e676" />
        <StatCard icon="🍱" label="Today's Meals"   value={s.todayLogs}      color="#ffd740" sub={s.today} />
        <StatCard icon="📋" label="All-Time Meals"  value={s.totalLogs}      color="#a78bfa" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Today's meal breakdown */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="font-semibold text-white mb-5">Today's Meal Distribution</div>
          {Object.entries(todayMeals).map(([meal, count]) => (
            <ProgressBar
              key={meal}
              label={`${meal} (${meal === "Morning" ? "8–10 AM" : meal === "Afternoon" ? "1–3 PM" : "8–10 PM"})`}
              value={count}
              max={s.totalHostelers}
              color={MEAL_COLORS[meal]}
            />
          ))}
        </div>

        {/* Department breakdown */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="font-semibold text-white mb-5">Hostelers by Department</div>
          {deptBreakdown.map(({ _id: dept, count }) => (
            <div key={dept} className="flex items-center gap-3 mb-3 last:mb-0">
              <div className="w-10 text-accent text-sm font-semibold shrink-0">{dept}</div>
              <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-accent"
                  style={{ width: `${(count / s.totalHostelers) * 100}%` }} />
              </div>
              <div className="text-sm text-muted w-8 text-right">{count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* System info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-card border border-success/30 rounded-2xl p-6">
          <div className="text-success font-semibold mb-3">✓ Permanent Database (MongoDB)</div>
          <p className="text-muted text-sm leading-relaxed">
            Stores all student profiles, QR codes, hostel status, and full attendance history.
            Never wiped. Accessible by warden and principal for monthly reviews.
          </p>
          <div className="mt-4 text-sm">
            <span className="text-white font-medium">{s.totalStudents}</span>
            <span className="text-muted"> students · </span>
            <span className="text-white font-medium">{s.totalLogs}</span>
            <span className="text-muted"> meal logs</span>
          </div>
        </div>

        <div className="bg-card border border-orange/30 rounded-2xl p-6">
          <div className="text-orange font-semibold mb-3">⏱ Temporary Cache (Redis — 3hr TTL)</div>
          <p className="text-muted text-sm leading-relaxed">
            Holds scan events for the last 3 hours. Prevents any student's QR from being scanned
            again within the cooldown window. Keys auto-expire after 3 hours.
          </p>
          <div className="mt-4 text-sm">
            <span className="text-orange font-medium">10800s</span>
            <span className="text-muted"> key TTL · </span>
            <span className="text-white font-medium">O(1)</span>
            <span className="text-muted"> lookup</span>
          </div>
        </div>
      </div>
    </div>
  );
}
