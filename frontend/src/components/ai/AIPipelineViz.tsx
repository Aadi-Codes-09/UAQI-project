import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useAppStore } from "@/store/app";

interface PipelineStep {
  label: string;
  icon: string;
  color: string;
}

const STEPS: PipelineStep[] = [
  { label: "Satellite", icon: "🛰️", color: "#38bdf8" },
  { label: "Traffic", icon: "🚦", color: "#f97316" },
  { label: "Weather", icon: "🌤️", color: "#eab308" },
  { label: "Land Use", icon: "🗺️", color: "#22c55e" },
  { label: "4 AI Agents", icon: "🤖", color: "#a21caf" },
  { label: "Fusion Engine", icon: "⚙️", color: "#7dd3fc" },
  { label: "Forecast", icon: "📊", color: "#f43f5e" },
  { label: "Recommendations", icon: "💡", color: "#22d3ee" },
];

export default function AIPipelineViz() {
  const [activeStep, setActiveStep] = useState(0);
  const theme = useAppStore((s) => s.theme);
  const isLight = theme === "light";

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-3">
      <div className="text-xs uppercase tracking-wider text-slate-400 mb-3">
        AI Pipeline — Real-time Data Flow
      </div>

      <div className="relative">
        {/* Pipeline track */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-400/20 via-accent-500/40 to-emerald-400/20 -translate-y-1/2" />

        {/* Active flow particle */}
        <motion.div
          className="absolute top-1/2 w-2 h-2 rounded-full bg-accent-400 -translate-y-1/2"
          style={{ left: `${(activeStep / (STEPS.length - 1)) * 100}%` }}
          transition={{ duration: 1.5, ease: "linear" }}
        />

        {/* Pipeline steps */}
        <div className="relative flex items-center justify-between">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.label}
              className="flex flex-col items-center gap-1.5"
              animate={{
                scale: i === activeStep ? 1.15 : 1,
              }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg relative cursor-pointer"
                style={{
                  background:
                    i <= activeStep
                      ? `linear-gradient(135deg, ${step.color}, ${step.color}88)`
                      : (isLight ? "rgba(226, 232, 240, 0.8)" : "rgba(30, 40, 70, 0.5)"),
                  border: `1px solid ${i <= activeStep ? step.color : (isLight ? "rgba(203, 213, 225, 0.8)" : "rgba(34, 42, 68, 0.6)")}`,
                }}
                whileHover={{ scale: 1.1 }}
              >
                {i === activeStep && (
                  <motion.div
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `${step.color}33` }}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
                <span className="relative z-10">{step.icon}</span>
              </motion.div>
              <span
                className="text-[10px] font-medium text-center max-w-[60px] leading-tight"
                style={{ color: i <= activeStep ? step.color : (isLight ? "#475569" : "#475569") }}
              >
                {step.label}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Moving particles along pipeline */}
        {[0, 1, 2].map((n) => (
          <motion.div
            key={n}
            className="absolute top-1/2 w-1.5 h-1.5 rounded-full bg-accent-400 -translate-y-1/2"
            animate={{
              left: ["0%", "100%"],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: n * 1,
              ease: "linear",
            }}
            style={{ filter: "blur(1px)" }}
          />
        ))}
      </div>
    </div>
  );
}
