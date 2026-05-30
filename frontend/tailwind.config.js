/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        rajdhani: ["'Rajdhani'", "sans-serif"],
        mono:     ["'JetBrains Mono'", "monospace"],
        inter:    ["'Inter'", "sans-serif"],
      },
      colors: {
        base:    "#0a0f1e",
        card:    "#111827",
        border:  "#1e2d45",
        accent:  "#00d4ff",
        success: "#00e676",
        danger:  "#ff4f4f",
        warn:    "#ffd740",
        orange:  "#ff9800",
        purple:  "#a78bfa",
        muted:   "#6b7a99",
      },
      keyframes: {
        slideIn:  { from: { transform: "translateY(-12px)", opacity: 0 }, to: { transform: "translateY(0)", opacity: 1 } },
        pulse2:   { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
        scanLine: { "0%": { top: "0%" }, "100%": { top: "100%" } },
        glow:     { "0%,100%": { boxShadow: "0 0 8px #00d4ff44" }, "50%": { boxShadow: "0 0 24px #00d4ff99" } },
      },
      animation: {
        slideIn:  "slideIn 0.3s ease",
        pulse2:   "pulse2 2s infinite",
        scanLine: "scanLine 1.8s ease-in-out infinite",
        glow:     "glow 2s infinite",
      },
    },
  },
  plugins: [],
};
