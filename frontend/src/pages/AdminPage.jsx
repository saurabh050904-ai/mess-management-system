import { useState, useEffect } from "react";
import api                     from "../utils/api";
import Avatar                  from "../components/Avatar";
import { formatDate }          from "../utils/helpers";

const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

export default function AdminPage() {
  const [students,  setStudents]  = useState([]);
  const [mealLogs,  setMealLogs]  = useState([]);
  const [month,     setMonth]     = useState(currentMonth());
  const [loading,   setLoading]   = useState(false);

  useEffect(() => {
    api.get("/students", { params: { hosteler: true, limit: 300 } })
      .then(({ data }) => setStudents(data.students))
      .catch(console.error);
  }, []);

  useEffect(() => { fetchMonthlyLogs(); }, [month]);

  const fetchMonthlyLogs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/attendance", { params: { date: month, limit: 5000 } });
      // We're using date as a month-prefix filter on backend; see attendance controller
      setMealLogs(data.logs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStudentLogs = (studentId) =>
    mealLogs.filter((l) => l.student === studentId || l.studentInfo?._id === studentId);

  const getStudentMealCount = (studentId, meal) =>
    getStudentLogs(studentId).filter((l) => l.meal === meal).length;

  // Generate all dates of the selected month
  const getDaysInMonth = () => {
    const [year, mon] = month.split("-").map(Number);
    const days = [];
    const dt = new Date(year, mon - 1, 1);
    while (dt.getMonth() === mon - 1) {
      days.push(formatDate(dt));
      dt.setDate(dt.getDate() + 1);
    }
    return days;
  };
  const days = getDaysInMonth();

  // Scan flow steps
  const FLOW_STEPS = [
    { label: "Scan QR",   desc: "Handler scans student card",        color: "#00d4ff" },
    { label: "Redis",     desc: "Scanned in last 3 hrs?",            color: "#ff9800" },
    { label: "MongoDB",   desc: "Is this person a hosteler?",        color: "#a78bfa" },
    { label: "Meal Slot", desc: "Is it meal time right now?",        color: "#ffd740" },
    { label: "✅ Grant",  desc: "Log entry + set Redis TTL 10800s",  color: "#00e676" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <h1 className="font-rajdhani font-bold text-2xl sm:text-3xl text-accent">🛡 Admin / Warden Panel</h1>

      {/* System architecture cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-card border border-success/30 rounded-2xl p-5">
          <div className="text-success font-bold mb-2">✓ Permanent DB — MongoDB</div>
          <ul className="text-muted text-sm space-y-1.5 list-disc list-inside">
            <li>Student profiles, photos, QR codes</li>
            <li>Full attendance history (never wiped)</li>
            <li>Used for warden / principal reports</li>
            <li>Indexed on student + date + meal</li>
          </ul>
        </div>
        <div className="bg-card border border-orange/30 rounded-2xl p-5">
          <div className="text-orange font-bold mb-2">⏱ Temporary DB — Redis (3hr TTL)</div>
          <ul className="text-muted text-sm space-y-1.5 list-disc list-inside">
            <li>Key: <code className="text-accent text-xs">scan:&lt;studentId&gt;</code></li>
            <li>Value: last scan time + meal name</li>
            <li>TTL: 10800 seconds (3 hours)</li>
            <li>Prevents duplicate scans in same window</li>
          </ul>
        </div>
      </div>

      {/* Decision flow */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <div className="font-semibold text-white mb-5">📌 QR Scan Decision Flow</div>
        <div className="flex flex-wrap gap-2 items-center">
          {FLOW_STEPS.map(({ label, desc, color }, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="rounded-xl border px-4 py-3 text-center min-w-[110px]"
                style={{ background: `${color}11`, borderColor: `${color}44` }}>
                <div className="font-bold text-sm" style={{ color }}>{label}</div>
                <div className="text-xs text-muted mt-1 leading-tight">{desc}</div>
              </div>
              {i < FLOW_STEPS.length - 1 && (
                <div className="text-border text-lg">→</div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
          <span>❌ Redis hit → <span className="text-orange">BLOCKED (duplicate)</span></span>
          <span>❌ Not hosteler → <span className="text-warn">DENIED</span></span>
          <span>❌ No meal slot → <span className="text-warn">DENIED</span></span>
          <span>✅ All pass → <span className="text-success">GRANTED + logged</span></span>
        </div>
      </div>

      {/* Monthly report table */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="font-semibold text-white">📅 Monthly Attendance Report</div>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)}
            className="bg-black border border-border rounded-xl px-4 py-2 text-sm text-white"/>
        </div>

        {loading ? (
          <div className="text-center text-muted py-8">Loading report…</div>
        ) : (
          <div className="table-scroll">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-accent text-xs font-semibold sticky left-0 bg-card z-10 w-40">
                    Student
                  </th>
                  <th className="px-3 py-3 text-warn text-xs font-semibold">☀ Morning</th>
                  <th className="px-3 py-3 text-orange text-xs font-semibold">🌤 Afternoon</th>
                  <th className="px-3 py-3 text-purple text-xs font-semibold">🌙 Night</th>
                  <th className="px-3 py-3 text-success text-xs font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const m = getStudentMealCount(s._id, "Morning");
                  const a = getStudentMealCount(s._id, "Afternoon");
                  const n = getStudentMealCount(s._id, "Night");
                  return (
                    <tr key={s._id} className={`border-b border-border/40 hover:bg-white/2 transition-colors ${i%2===0?"":"bg-white/[0.01]"}`}>
                      <td className="px-4 py-3 sticky left-0 bg-card z-10">
                        <div className="flex items-center gap-2.5">
                          <Avatar student={s} size={28} />
                          <div>
                            <div className="font-medium text-xs sm:text-sm">{s.name}</div>
                            <div className="text-muted text-xs hidden sm:block">{s.rollNo}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center text-warn font-bold">{m}</td>
                      <td className="px-3 py-3 text-center text-orange font-bold">{a}</td>
                      <td className="px-3 py-3 text-center text-purple font-bold">{n}</td>
                      <td className="px-3 py-3 text-center text-success font-bold">{m + a + n}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
