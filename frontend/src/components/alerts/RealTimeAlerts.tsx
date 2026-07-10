import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/app";

interface Alert {
  id: number;
  type: "critical" | "forecast" | "health" | "construction" | "traffic";
  title: string;
  message: string;
  time: string;
  icon: string;
  color: string;
}

const ALERTS: Alert[] = [
  {
    id: 1,
    type: "critical",
    title: "Critical AQI Alert",
    message: "Ward 7A (Delhi) has crossed Severe+ threshold at AQI 452",
    time: "2 min ago",
    icon: "🚨",
    color: "#ef4444",
  },
  {
    id: 2,
    type: "forecast",
    title: "Forecast Alert",
    message: "AQI predicted to rise 15% in next 24 hours due to weather inversion",
    time: "15 min ago",
    icon: "📈",
    color: "#f97316",
  },
  {
    id: 3,
    type: "health",
    title: "Health Warning",
    message: "High-risk advisory issued for 3 wards: schools and elderly homes notified",
    time: "32 min ago",
    icon: "🏥",
    color: "#a21caf",
  },
  {
    id: 4,
    type: "construction",
    title: "Construction Spike",
    message: "PM2.5 levels rising near 4 active construction sites in East Zone",
    time: "1h ago",
    icon: "🏗️",
    color: "#eab308",
  },
  {
    id: 5,
    type: "traffic",
    title: "Traffic Increase",
    message: "Peak hour congestion increasing AQI by 22% on major corridors",
    time: "2h ago",
    icon: "🚦",
    color: "#38bdf8",
  },
];

export default function RealTimeAlerts() {
  const isOpen = useAppStore((s) => s.alertsOpen);
  const setOpen = useAppStore((s) => s.setAlertsOpen);
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [latestAlert, setLatestAlert] = useState<Alert | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomAlert = ALERTS[Math.floor(Math.random() * ALERTS.length)];
      if (!dismissed.has(randomAlert.id)) {
        setLatestAlert(randomAlert);
        setTimeout(() => setLatestAlert(null), 5000);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [dismissed]);

  const visibleAlerts = ALERTS.filter((a) => !dismissed.has(a.id));

  return (
    <>
      {/* Toast notifications */}
      <div className="fixed bottom-4 right-4 z-40 space-y-2">
        <AnimatePresence>
          {latestAlert && (
            <motion.div
              key={latestAlert.id + "toast"}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="glass-panel-dark p-4 rounded-xl border-l-4 max-w-sm cursor-pointer"
              style={{ borderLeftColor: latestAlert.color }}
              onClick={() => setOpen(true)}
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">{latestAlert.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-100">{latestAlert.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{latestAlert.message}</div>
                  <div className="text-[10px] text-slate-500 mt-1">{latestAlert.time}</div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDismissed((prev) => new Set(prev).add(latestAlert.id));
                    setLatestAlert(null);
                  }}
                  className="text-slate-500 hover:text-slate-300"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Alerts Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 w-[380px] max-w-full h-full z-50 flex flex-col"
            style={{ background: "rgba(10, 14, 26, 0.95)", backdropFilter: "blur(20px)", borderLeft: "1px solid rgba(34, 42, 68, 0.6)" }}
          >
            <div className="flex items-center justify-between p-4 border-b border-ink-600/60">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                <span className="font-semibold text-sm">Real-time Alerts</span>
                <span className="text-xs text-slate-400">({visibleAlerts.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDismissed(new Set())}
                  className="text-[10px] text-slate-400 hover:text-slate-200 px-2 py-1 rounded bg-ink-700/50"
                >
                  Restore all
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-slate-400 hover:text-slate-200"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {visibleAlerts.length === 0 ? (
                <div className="text-sm text-slate-500 text-center py-8">All alerts dismissed</div>
              ) : (
                visibleAlerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-panel-dark p-3.5 rounded-xl border-l-4"
                    style={{ borderLeftColor: alert.color }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="text-lg">{alert.icon}</span>
                        <div>
                          <div className="text-sm font-semibold text-slate-100">{alert.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{alert.message}</div>
                          <div className="text-[10px] text-slate-500 mt-1">{alert.time}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => setDismissed((prev) => new Set(prev).add(alert.id))}
                        className="text-slate-500 hover:text-slate-300 shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
