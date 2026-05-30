import { useState, useEffect } from "react";
import api                     from "../utils/api";
import Avatar                  from "../components/Avatar";
import { DEPARTMENTS, MEAL_COLORS, formatDate } from "../utils/helpers";

export default function AttendancePage() {
  const [logs,     setLogs]     = useState([]);
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [filter,   setFilter]   = useState({ date: formatDate(), meal: "All", dept: "All" });
  const [view,     setView]     = useState("log"); // "log" | "grid"

  useEffect(() => {
    api.get("/students", { params: { limit: 300 } })
      .then(({ data }) => setStudents(data.students))
      .catch(console.error);
  }, []);

  useEffect(() => { fetchLogs(); }, [filter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = { date: filter.date };
      if (filter.meal !== "All") params.meal = filter.meal;
      if (filter.dept !== "All") params.dept = filter.dept;
      const { data } = await api.get("/attendance", { params });
      setLogs(data.logs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const studentMeals = (studentId) => {
    const studentLogs = logs.filter((l) => l.studentInfo?._id === studentId || l.student === studentId);
    return {
      Morning:   studentLogs.some((l) => l.meal === "Morning"),
      Afternoon: studentLogs.some((l) => l.meal === "Afternoon"),
      Night:     studentLogs.some((l) => l.meal === "Night"),
    };
  };

  const hostelers = students.filter((s) => s.isHosteler && (filter.dept === "All" || s.department === filter.dept));

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="font-rajdhani font-bold text-2xl sm:text-3xl text-accent mb-6">📋 Attendance</h1>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 mb-6 bg-card border border-border rounded-2xl p-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted">Date</label>
          <input type="date" value={filter.date}
            onChange={(e) => setFilter((p) => ({ ...p, date: e.target.value }))}
            className="bg-black border border-border rounded-xl px-3 py-2 text-sm text-white"/>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted">Meal</label>
          <div className="flex gap-2">
            {["All","Morning","Afternoon","Night"].map((m) => (
              <button key={m} onClick={() => setFilter((p) => ({ ...p, meal: m }))}
                className={`px-4 py-2 rounded-xl text-sm border transition-colors ${
                  filter.meal === m
                    ? "bg-accent/20 text-accent border-accent/50"
                    : "border-border text-muted hover:text-white"
                }`}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted">Department</label>
          <select value={filter.dept} onChange={(e) => setFilter((p) => ({ ...p, dept: e.target.value }))}
            className="bg-black border border-border rounded-xl px-3 py-2 text-sm text-white">
            <option>All</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>

        {/* View toggle */}
        <div className="flex flex-col gap-1 ml-auto">
          <label className="text-xs text-muted">View</label>
          <div className="flex gap-2">
            {[["log","📋 Log"],["grid","🗓 Grid"]].map(([v, label]) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-4 py-2 rounded-xl text-sm border transition-colors ${
                  view === v ? "bg-purple/20 text-purple border-purple/50" : "border-border text-muted hover:text-white"
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="text-sm text-muted mb-4">
        {loading ? "Loading…" : `${logs.length} record(s) for ${filter.date}`}
      </div>

      {/* Log view */}
      {view === "log" && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="table-scroll">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-border bg-accent/5">
                  {["#","Student","Roll No","Dept","Meal","Time"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-accent">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-muted py-12">No records found.</td></tr>
                )}
                {logs.map((log, i) => {
                  const s = log.studentInfo;
                  const mc = MEAL_COLORS[log.meal] || {};
                  return (
                    <tr key={i} className="border-b border-border/50 hover:bg-white/2 transition-colors">
                      <td className="px-4 py-3 text-muted text-sm">{i + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {s && <Avatar student={s} size={28} />}
                          <span className="text-sm font-medium">{s?.name ?? "—"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-muted">{s?.rollNo}</td>
                      <td className="px-4 py-3 text-sm text-muted">{s?.department}</td>
                      <td className="px-4 py-3">
                        <span className="badge border text-xs" style={{
                          color: mc.text, background: mc.bg, borderColor: mc.border
                        }}>{log.meal}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-muted">
                        {new Date(log.scannedAt).toLocaleTimeString("en-IN")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grid view — per-student meal checklist */}
      {view === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {hostelers.map((s) => {
            const meals = studentMeals(s._id);
            return (
              <div key={s._id} className="bg-card border border-border rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar student={s} size={36} />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{s.name}</div>
                    <div className="text-xs text-muted">{s.rollNo}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.entries(meals).map(([meal, ate]) => {
                    const mc = MEAL_COLORS[meal] || {};
                    return (
                      <div key={meal} className="rounded-lg py-2 text-center border"
                        style={{
                          background:   ate ? mc.bg : "#ffffff06",
                          borderColor:  ate ? mc.border : "transparent",
                        }}>
                        <div className="text-xs font-semibold" style={{ color: ate ? mc.text : "#6b7a99" }}>
                          {meal.slice(0, 3).toUpperCase()}
                        </div>
                        <div className="text-base mt-0.5" style={{ color: ate ? mc.text : "#3a4561" }}>
                          {ate ? "✓" : "·"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
