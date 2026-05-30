import { NavLink } from "react-router-dom";
import { useAuth }  from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/scanner",    icon: "⬛", label: "QR Scanner",  roles: ["admin","warden","handler"] },
  { to: "/students",   icon: "👤", label: "Students",    roles: ["admin","warden"] },
  { to: "/attendance", icon: "📋", label: "Attendance",  roles: ["admin","warden","handler"] },
  { to: "/dashboard",  icon: "📊", label: "Dashboard",   roles: ["admin","warden"] },
  { to: "/admin",      icon: "🛡", label: "Admin Panel", roles: ["admin"] },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  const allowed = NAV_ITEMS.filter((n) => !user || n.roles.includes(user.role));

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="sidebar-overlay lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-50 flex flex-col
          w-64 bg-card border-r border-border
          transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
          <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center text-lg flex-shrink-0">
            🍱
          </div>
          <div>
            <div className="font-rajdhani font-bold text-accent text-base leading-tight">
              MESS MANAGER
            </div>
            <div className="text-muted text-xs">B.Tech CSE Project</div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="ml-auto lg:hidden text-muted hover:text-white transition-colors p-1"
          >
            ✕
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
          {allowed.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                transition-all duration-200
                ${isActive
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "text-muted hover:text-white hover:bg-white/5"}
              `}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User info + logout */}
        {user && (
          <div className="px-4 py-4 border-t border-border">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-purple/20 border border-purple/30 flex items-center justify-center text-xs font-bold text-purple">
                {user.name?.[0] ?? "U"}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{user.name}</div>
                <div className="text-xs text-muted capitalize">{user.role}</div>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full text-sm text-danger/80 hover:text-danger border border-danger/20 hover:border-danger/40 rounded-lg py-2 transition-colors"
            >
              Sign Out
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
