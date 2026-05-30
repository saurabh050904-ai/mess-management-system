/**
 * Avatar — shows student initials with a colored background.
 * Falls back to initials if no photo is available.
 */
export default function Avatar({ student, size = 40, className = "" }) {
  if (!student) return null;
  const initials = student.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Generate a consistent hue from the student's name
  const hue = student.name
    .split("")
    .reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;

  const style = {
    width:          size,
    height:         size,
    minWidth:       size,
    borderRadius:   "50%",
    background:     `hsl(${hue}, 60%, 50%)`,
    border:         `2px solid hsl(${hue}, 60%, 50%, 0.5)`,
    display:        "flex",
    alignItems:     "center",
    justifyContent: "center",
    fontSize:       size * 0.36,
    fontWeight:     700,
    color:          "#fff",
    fontFamily:     "'Rajdhani', sans-serif",
    flexShrink:     0,
  };

  return (
    <div style={style} className={className} title={student.name}>
      {initials}
    </div>
  );
}
