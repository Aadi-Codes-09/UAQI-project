import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchHealth } from "@/api/queries";
import { useAppStore } from "@/store/app";
import { PageTransition } from "@/components/ui";

const NAV = [
  { to: "/dashboard", label: "Overview" },
  { to: "/map", label: "Map" },
  { to: "/enforcement", label: "Enforcement" },
  { to: "/compare", label: "Compare" },
  { to: "/health", label: "Health" },
  { to: "/story", label: "Story" },
];

export default function Layout() {
  const location = useLocation();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const toggleAiAssistant = useAppStore((s) => s.toggleAiAssistant);
  const setAlertsOpen = useAppStore((s) => s.setAlertsOpen);
  const setReportDialogOpen = useAppStore((s) => s.setReportDialogOpen);

  const { data: health } = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
    refetchInterval: 30_000,
  });

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-ink-600/60 bg-ink-900/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 py-2.5 flex items-center gap-4">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2 shrink-0 group">
            <motion.div
              className="w-8 h-8 rounded-lg premium-gradient flex items-center justify-center font-bold text-ink-950 text-sm"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              U
            </motion.div>
            <div className="flex flex-col leading-none max-sm:hidden">
              <span className="font-semibold tracking-tight text-slate-100">UAQI</span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400">
                Urban Air Quality Intelligence
              </span>
            </div>
          </NavLink>

          {/* Nav */}
          <nav className="flex items-center gap-0.5 overflow-x-auto scrollbar-none">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/dashboard"}
                className={({ isActive }) =>
                  `nav-link whitespace-nowrap ${
                    isActive ? "nav-link-active" : "nav-link-inactive"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-2">
            {/* Report */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setReportDialogOpen(true)}
              className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-ink-700/50 text-slate-300 hover:bg-ink-600/50 hover:text-slate-100 border border-ink-600/30 transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export
            </motion.button>

            {/* Alerts */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setAlertsOpen(true)}
              className="relative w-8 h-8 rounded-lg hover:bg-ink-600/50 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-400 animate-ping-slow" />
            </motion.button>

            {/* AI Assistant */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleAiAssistant}
              className="w-8 h-8 rounded-lg premium-gradient flex items-center justify-center text-ink-950 font-bold text-xs hover:opacity-90 transition-opacity"
            >
              AI
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="w-8 h-8 rounded-lg hover:bg-ink-600/50 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
            >
              {theme === "dark" ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </motion.button>

            {/* Health indicator */}
            <div className="hidden md:flex items-center gap-2 text-xs ml-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  health?.database_ok ? "bg-emerald-400 animate-pulse" : "bg-red-400"
                }`}
              />
              <span className="text-slate-500">
                {health?.status ?? "…"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1600px] px-4 sm:px-6 py-6">
        <PageTransition>
          <Outlet key={location.pathname} />
        </PageTransition>
      </main>

    </div>
  );
}
