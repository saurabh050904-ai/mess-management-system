import { useState }    from "react";
import { Outlet }       from "react-router-dom";
import Sidebar          from "../components/Sidebar";
import Header           from "../components/Header";
import Toast            from "../components/Toast";
import { useToast }     from "../hooks";

// We expose the toast globally via a module-level setter
// so any page can call showToast() without prop drilling
let _showToast = () => {};
export const showToast = (msg, type) => _showToast(msg, type);

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toasts, show } = useToast();

  // Expose globally
  _showToast = show;

  return (
    <div className="flex h-screen overflow-hidden bg-base text-white">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      {/* Global toast */}
      <Toast toasts={toasts} />
    </div>
  );
}
