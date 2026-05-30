import { useState }   from "react";
import { QRCodeSVG }  from "qrcode.react";
import api            from "../utils/api";
import Avatar         from "../components/Avatar";
import { useStudents } from "../hooks";
import { DEPARTMENTS } from "../utils/helpers";
import { showToast }   from "../components/Layout";

const INITIAL_FORM = {
  name: "", rollNo: "", department: "CSE", year: 1,
  phone: "", email: "", isHosteler: true, roomNo: "",
};

export default function StudentsPage() {
  const { students, loading, total, refetch } = useStudents();
  const [search,     setSearch]     = useState("");
  const [dept,       setDept]       = useState("All");
  const [hosteler,   setHosteler]   = useState("All");
  const [form,       setForm]       = useState(INITIAL_FORM);
  const [adding,     setAdding]     = useState(false);
  const [showForm,   setShowForm]   = useState(false);
  const [qrModal,    setQrModal]    = useState(null);   // student object

  const applyFilters = () => {
    const params = {};
    if (search)            params.search   = search;
    if (dept !== "All")    params.dept     = dept;
    if (hosteler !== "All") params.hosteler = hosteler === "Yes";
    refetch(params);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await api.post("/students", form);
      showToast(`${form.name} added successfully!`, "success");
      setForm(INITIAL_FORM);
      setShowForm(false);
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add student.", "error");
    } finally {
      setAdding(false);
    }
  };

  const toggleHosteler = async (student) => {
    try {
      await api.patch(`/students/${student._id}`, { isHosteler: !student.isHosteler });
      showToast(`${student.name} updated.`, "success");
      refetch();
    } catch {
      showToast("Update failed.", "error");
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="font-rajdhani font-bold text-2xl sm:text-3xl text-accent">
          👤 Students ({total})
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-accent text-black rounded-xl text-sm font-bold hover:bg-accent/90 transition-colors"
        >
          + Add Student
        </button>
      </div>

      {/* Add student form */}
      {showForm && (
        <form onSubmit={handleAdd} className="bg-card border border-border rounded-2xl p-5 mb-6 animate-slide-in">
          <div className="text-sm font-semibold text-accent mb-4">New Student Details</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[["name","Full Name","text"],["rollNo","Roll No","text"],["phone","Phone","tel"],["email","Email","email"]].map(([k,ph,type])=>(
              <input key={k} type={type} value={form[k]} onChange={(e)=>setForm(p=>({...p,[k]:e.target.value}))}
                placeholder={ph} required={["name","rollNo","phone"].includes(k)}
                className="bg-black border border-border rounded-xl px-4 py-2.5 text-sm text-white placeholder-muted"/>
            ))}
            <select value={form.department} onChange={(e)=>setForm(p=>({...p,department:e.target.value}))}
              className="bg-black border border-border rounded-xl px-4 py-2.5 text-sm text-white">
              {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
            </select>
            <select value={form.year} onChange={(e)=>setForm(p=>({...p,year:Number(e.target.value)}))}
              className="bg-black border border-border rounded-xl px-4 py-2.5 text-sm text-white">
              {[1,2,3,4].map(y=><option key={y} value={y}>Year {y}</option>)}
            </select>
            <input value={form.roomNo} onChange={(e)=>setForm(p=>({...p,roomNo:e.target.value}))}
              placeholder="Room No (if hosteler)"
              className="bg-black border border-border rounded-xl px-4 py-2.5 text-sm text-white placeholder-muted"/>
            <label className="flex items-center gap-3 px-4 py-2.5 bg-black border border-border rounded-xl cursor-pointer">
              <input type="checkbox" checked={form.isHosteler} onChange={(e)=>setForm(p=>({...p,isHosteler:e.target.checked}))}
                className="w-4 h-4 accent-cyan-400"/>
              <span className="text-sm">Registered Hosteler</span>
            </label>
            <div className="flex gap-3">
              <button type="submit" disabled={adding}
                className="flex-1 py-2.5 bg-accent text-black rounded-xl text-sm font-bold disabled:opacity-60 hover:bg-accent/90 transition-colors">
                {adding ? "Adding…" : "Add →"}
              </button>
              <button type="button" onClick={()=>setShowForm(false)}
                className="px-4 py-2.5 border border-border rounded-xl text-sm text-muted hover:text-white transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input value={search} onChange={(e)=>setSearch(e.target.value)}
          onKeyDown={(e)=>e.key==="Enter"&&applyFilters()}
          placeholder="Search name or roll no…"
          className="flex-1 min-w-40 bg-card border border-border rounded-xl px-4 py-2 text-sm text-white placeholder-muted"/>
        <select value={dept} onChange={(e)=>setDept(e.target.value)}
          className="bg-card border border-border rounded-xl px-4 py-2 text-sm text-white">
          <option>All</option>
          {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
        </select>
        <select value={hosteler} onChange={(e)=>setHosteler(e.target.value)}
          className="bg-card border border-border rounded-xl px-4 py-2 text-sm text-white">
          <option>All</option><option>Yes</option><option>No</option>
        </select>
        <button onClick={applyFilters}
          className="px-5 py-2 bg-accent/10 border border-accent/30 text-accent rounded-xl text-sm hover:bg-accent/20 transition-colors">
          Filter
        </button>
      </div>

      {/* Student cards grid */}
      {loading ? (
        <div className="text-center text-muted py-16">Loading students…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {students.map((s) => (
            <div key={s._id} className="card-hover bg-card border border-border rounded-2xl p-4">
              <div className="flex items-start gap-3 mb-3">
                <Avatar student={s} size={48} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{s.name}</div>
                  <div className="text-muted text-xs mt-0.5">{s.rollNo} · {s.department} Y{s.year}</div>
                  <div className="font-mono text-accent/60 text-xs mt-1 truncate">{s.qrCode}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={()=>toggleHosteler(s)}
                  className={`badge border cursor-pointer hover:opacity-80 transition-opacity ${
                    s.isHosteler
                      ? "bg-success/10 text-success border-success/30"
                      : "bg-danger/10 text-danger border-danger/30"
                  }`}>
                  {s.isHosteler ? "✓ Hosteler" : "✗ Day Scholar"}
                </button>
                {s.roomNo && (
                  <span className="badge bg-accent/10 text-accent border-accent/30">Room {s.roomNo}</span>
                )}
                <button onClick={()=>setQrModal(s)}
                  className="ml-auto text-xs text-muted hover:text-accent transition-colors border border-border rounded-lg px-3 py-1">
                  View QR
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Modal */}
      {qrModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-xs w-full animate-slide-in">
            <div className="flex items-center gap-3 mb-5">
              <Avatar student={qrModal} size={40} />
              <div>
                <div className="font-semibold">{qrModal.name}</div>
                <div className="text-muted text-xs">{qrModal.rollNo}</div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 flex items-center justify-center mb-4">
              <QRCodeSVG value={qrModal.qrCode} size={200} />
            </div>
            <div className="font-mono text-xs text-muted text-center break-all mb-4">{qrModal.qrCode}</div>
            <button onClick={()=>setQrModal(null)}
              className="w-full py-2.5 border border-border rounded-xl text-sm text-muted hover:text-white transition-colors">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
