import { useState, useRef, useEffect } from "react";
import { Html5QrcodeScanner }          from "html5-qrcode";
import api                             from "../utils/api";
import Avatar                          from "../components/Avatar";
import { STATUS_STYLES, getMealSlot }  from "../utils/helpers";

const RESULT_BG = {
  ALLOWED:         "#00e67611",
  ALREADY_SCANNED: "#ff980011",
  NOT_HOSTELER:    "#ffd74011",
  NO_SLOT:         "#ffd74011",
  NOT_FOUND:       "#ff4f4f11",
};

export default function ScannerPage() {
  const [result,     setResult]     = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [manualQR,   setManualQR]   = useState("");
  const [recentLogs, setRecentLogs] = useState([]);
  const [cameraMode, setCameraMode] = useState(false);
  const scannerRef   = useRef(null);
  const scannerInst  = useRef(null);

  // Start / stop camera scanner
  useEffect(() => {
    if (!cameraMode) {
      scannerInst.current?.clear().catch(() => {});
      return;
    }
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );
    scanner.render(
      (decodedText) => { handleScan(decodedText); scanner.clear(); setCameraMode(false); },
      (err) => {}
    );
    scannerInst.current = scanner;
    return () => scanner.clear().catch(() => {});
  }, [cameraMode]);

  const handleScan = async (qrCode) => {
    if (!qrCode?.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post("/scan", { qrCode: qrCode.trim() });
      setResult(data);
      if (data.success) {
        setRecentLogs((p) => [{ ...data, time: new Date() }, ...p].slice(0, 10));
      }
    } catch (e) {
      setResult({ success: false, status: "NOT_FOUND", message: "Server error. Please try again." });
    } finally {
      setLoading(false);
      setManualQR("");
    }
  };

  const slot = getMealSlot();
  const slotColors = { Morning: "#ffd740", Afternoon: "#ff9800", Night: "#a78bfa" };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="font-rajdhani font-bold text-2xl sm:text-3xl text-accent mb-6">
        ⬛ QR Scanner
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Left: Scanner controls ───────────────────────── */}
        <div className="space-y-5">

          {/* Meal slot indicator */}
          <div className={`rounded-xl px-5 py-4 border flex items-center gap-3 ${
            slot ? "animate-glow" : ""
          }`} style={{
            background:   slot ? `${slotColors[slot]}11` : "#ffffff08",
            borderColor:  slot ? `${slotColors[slot]}44` : "#ffffff15",
          }}>
            <div className="text-2xl">{slot ? "🍽" : "⏸"}</div>
            <div>
              <div className="font-semibold text-sm" style={{ color: slot ? slotColors[slot] : "#6b7a99" }}>
                {slot ? `${slot} Meal — Active` : "No Active Meal Slot"}
              </div>
              <div className="text-xs text-muted mt-0.5">
                {slot
                  ? { Morning: "8:00–10:00 AM", Afternoon: "1:00–3:00 PM", Night: "8:00–10:00 PM" }[slot]
                  : "Scanning allowed only during meal hours"}
              </div>
            </div>
          </div>

          {/* Camera viewfinder / scanner */}
          {cameraMode ? (
            <div className="rounded-xl border border-border overflow-hidden bg-black">
              <div id="qr-reader" className="w-full" />
              <button
                onClick={() => setCameraMode(false)}
                className="w-full py-3 text-sm text-danger/80 hover:text-danger transition-colors"
              >
                Cancel Camera
              </button>
            </div>
          ) : (
            <div
              className="scan-viewfinder rounded-xl border border-border bg-black flex flex-col items-center justify-center"
              style={{ height: 200 }}
            >
              <div className="grid-bg absolute inset-0 opacity-15" />
              {/* Corner marks */}
              {[["top-3 left-3","border-t border-l"],["top-3 right-3","border-t border-r"],
                ["bottom-3 left-3","border-b border-l"],["bottom-3 right-3","border-b border-r"]
              ].map(([pos, border], i) => (
                <div key={i} className={`absolute ${pos} w-7 h-7 ${border} border-accent`} />
              ))}
              <div className="text-center text-muted text-sm z-10 relative">
                <div className="text-4xl mb-2 opacity-40">⬛</div>
                Point camera at QR code
              </div>
            </div>
          )}

          {/* Camera toggle */}
          <button
            onClick={() => setCameraMode(!cameraMode)}
            className="w-full py-3 rounded-xl border border-accent/30 text-accent text-sm font-medium hover:bg-accent/10 transition-colors"
          >
            📷 {cameraMode ? "Stop Camera" : "Use Device Camera"}
          </button>

          {/* Manual input */}
          <div className="bg-accent/5 border border-accent/20 rounded-xl p-4">
            <div className="text-xs text-accent font-semibold mb-3">🔧 Manual / Demo Mode</div>
            <div className="flex gap-2">
              <input
                value={manualQR}
                onChange={(e) => setManualQR(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleScan(manualQR)}
                placeholder="Paste or type QR code…"
                className="
                  flex-1 min-w-0 bg-black border border-border rounded-lg
                  px-3 py-2.5 text-sm text-white font-mono placeholder-muted
                "
              />
              <button
                onClick={() => handleScan(manualQR)}
                disabled={loading || !manualQR.trim()}
                className="
                  px-5 py-2.5 rounded-lg bg-accent text-black
                  font-bold text-sm disabled:opacity-50
                  hover:bg-accent/90 transition-colors shrink-0
                "
              >
                {loading ? "…" : "SCAN"}
              </button>
            </div>
          </div>
        </div>

        {/* ── Right: Scan result + recent log ─────────────── */}
        <div className="space-y-5">
          {/* Result card */}
          {result ? (
            <div
              className="rounded-xl border p-5 animate-slide-in"
              style={{
                background:   RESULT_BG[result.status] || "#ffffff08",
                borderColor:  `${STATUS_STYLES[result.status]?.color || "#6b7a99"}55`,
              }}
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="text-3xl">{STATUS_STYLES[result.status]?.icon}</div>
                <div>
                  <div className="font-semibold text-sm mb-1" style={{ color: STATUS_STYLES[result.status]?.color }}>
                    {STATUS_STYLES[result.status]?.label}
                  </div>
                  <div className="text-xs text-white/70 leading-relaxed">{result.message}</div>
                </div>
              </div>

              {result.student && (
                <div className="bg-card/80 rounded-xl p-4 flex items-center gap-4">
                  <Avatar student={result.student} size={56} />
                  <div className="min-w-0">
                    <div className="font-semibold text-base truncate">{result.student.name}</div>
                    <div className="text-muted text-xs mt-0.5">
                      {result.student.rollNo} · {result.student.department} Year {result.student.year}
                    </div>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={`badge ${result.student.isHosteler ? "bg-success/10 text-success border border-success/30" : "bg-danger/10 text-danger border border-danger/30"}`}>
                        {result.student.isHosteler ? "✓ Hosteler" : "✗ Day Scholar"}
                      </span>
                      {result.meal && (
                        <span className="badge bg-warn/10 text-warn border border-warn/30">
                          🍽 {result.meal}
                        </span>
                      )}
                      {result.student.roomNo && (
                        <span className="badge bg-accent/10 text-accent border border-accent/30">
                          Room {result.student.roomNo}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border flex flex-col items-center justify-center py-16 text-muted">
              <div className="text-5xl opacity-20 mb-3">⬛</div>
              <div className="text-sm">Awaiting scan…</div>
            </div>
          )}

          {/* Recent scans */}
          <div>
            <div className="text-sm font-semibold text-white/80 mb-3">Recent Scans</div>
            {recentLogs.length === 0 ? (
              <div className="text-muted text-sm text-center py-6">No scans yet this session.</div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {recentLogs.map((log, i) => (
                  <div key={i} className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3">
                    {log.student && <Avatar student={log.student} size={32} />}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{log.student?.name ?? "Unknown"}</div>
                      <div className="text-xs text-muted">{log.student?.rollNo}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-warn font-semibold">{log.meal}</div>
                      <div className="text-xs text-muted font-mono">
                        {log.time?.toLocaleTimeString("en-IN")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
