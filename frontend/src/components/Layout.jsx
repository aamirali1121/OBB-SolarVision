import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "Analyze", end: true },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/model", label: "Model Performance" },
];

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#0b1220] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.08),_transparent_60%)]" />

      <header className="relative border-b border-white/10 px-6 py-5 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-lg font-bold text-slate-900 shadow-lg shadow-amber-500/20">
              ☀
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                Solar Panel Segmentation
              </h1>
              <p className="text-xs text-slate-400">
                YOLO11s-seg instance segmentation for aerial PV imagery
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-amber-500 text-slate-900"
                      : "text-slate-300 hover:bg-white/10"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-6 py-10 sm:px-10">
        <Outlet />
      </main>

      <footer className="relative border-t border-white/10 px-6 py-5 text-center text-xs text-slate-500 sm:px-10">
        Solar Panel Instance Segmentation — FastAPI + YOLO11s-seg backend, React
        + Tailwind frontend.
      </footer>
    </div>
  );
}
