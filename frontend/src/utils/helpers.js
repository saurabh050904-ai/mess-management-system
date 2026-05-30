/**
 * Returns the current meal slot name (IST) or null.
 * Mirrors the backend logic exactly.
 */
export const getMealSlot = (date = new Date()) => {
  const ist  = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  const h    = ist.getUTCHours();
  const m    = ist.getUTCMinutes();
  const mins = h * 60 + m;

  if (mins >= 480  && mins < 600)  return "Morning";
  if (mins >= 780  && mins < 900)  return "Afternoon";
  if (mins >= 1200 && mins < 1320) return "Night";
  return null;
};

export const pad = (n) => String(n).padStart(2, "0");

export const formatTime = (date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

export const formatDate = (date = new Date()) => {
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(ist.getUTCDate())}`;
};

export const MEAL_COLORS = {
  Morning:   { text: "#ffd740", bg: "#ffd74011", border: "#ffd74033" },
  Afternoon: { text: "#ff9800", bg: "#ff980011", border: "#ff980033" },
  Night:     { text: "#a78bfa", bg: "#a78bfa11", border: "#a78bfa33" },
};

export const DEPARTMENTS = ["CSE", "ECE", "ME", "CE", "EE", "IT"];

export const STATUS_STYLES = {
  ALLOWED:         { color: "#00e676", icon: "✅", label: "Entry Granted" },
  ALREADY_SCANNED: { color: "#ff9800", icon: "🔁", label: "Duplicate Scan" },
  NOT_HOSTELER:    { color: "#ffd740", icon: "⚠️", label: "Not a Hosteler" },
  NO_SLOT:         { color: "#ffd740", icon: "⏸",  label: "Outside Meal Hours" },
  NOT_FOUND:       { color: "#ff4f4f", icon: "❌", label: "Unknown QR" },
};
