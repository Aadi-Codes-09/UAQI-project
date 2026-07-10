import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store/app";

const FORMATS = [
  { id: "pdf" as const, label: "PDF Report", icon: "📄", desc: "Full report with charts and analysis" },
  { id: "csv" as const, label: "CSV Data", icon: "📊", desc: "Raw data export in CSV format" },
  { id: "excel" as const, label: "Excel", icon: "📗", desc: "Structured data for Excel" },
  { id: "geojson" as const, label: "GeoJSON", icon: "🗺️", desc: "Geospatial data for GIS tools" },
];

export default function ReportGenerator() {
  const isOpen = useAppStore((s) => s.reportDialogOpen);
  const reportData = useAppStore((s) => s.reportData);
  const setOpen = useAppStore((s) => s.setReportDialogOpen);
  const setReportData = useAppStore((s) => s.setReportData);

  const handleExport = (format: typeof FORMATS[number]) => {
    const filename = `uaqi-export-${format.id}-${Date.now()}`;
    const content = `UAQI Export\nFormat: ${format.id}\nTimestamp: ${new Date().toISOString()}\nCity: ${reportData?.cityCode ?? "ALL"}\nWard: ${reportData?.wardId ?? "ALL"}\n\nThis is a simulated ${format.id} export. In production, this would trigger a real backend download.`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.${format.id}`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
    setReportData(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => {
            setOpen(false);
            setReportData(null);
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-panel-dark p-8 rounded-2xl max-w-lg w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">Export Report</h2>
                <p className="text-sm text-slate-400 mt-1">Choose your export format</p>
              </div>
              <button
                onClick={() => {
                  setOpen(false);
                  setReportData(null);
                }}
                className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {FORMATS.map((f, i) => (
                <motion.button
                  key={f.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleExport(f)}
                  className="glass-panel-dark p-4 rounded-xl text-left hover:border-accent-500/30 transition-all duration-200 group"
                >
                  <div className="text-2xl mb-2">{f.icon}</div>
                  <div className="text-sm font-semibold text-slate-100 group-hover:text-accent-400 transition-colors">
                    {f.label}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{f.desc}</div>
                </motion.button>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-ink-600/40 text-[10px] text-slate-500 text-center">
              {reportData?.cityCode && `City: ${reportData.cityCode}`}
              {reportData?.wardId && ` · Ward: ${reportData.wardId}`}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
