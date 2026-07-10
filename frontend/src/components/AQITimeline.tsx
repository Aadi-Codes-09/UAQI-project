import { motion } from "framer-motion";
import { Panel } from "@/components/ui";
import { aqiColor, formatNumber } from "@/lib/aqi";

interface TimelinePoint {
  label: string;
  aqi: number;
  isPrediction?: boolean;
}

interface Props {
  data: TimelinePoint[];
  title?: string;
  subtitle?: string;
}

export default function AQITimeline({ data, title = "AQI Timeline", subtitle = "Past · Present · Prediction" }: Props) {
  if (data.length === 0) return null;

  const maxAqi = Math.max(...data.map((d) => d.aqi), 500);

  return (
    <Panel title={title} subtitle={subtitle}>
      <div className="space-y-3">
        {data.map((point, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3"
          >
            {/* Label */}
            <div className="w-20 text-right">
              <span className="text-xs text-slate-400">{point.label}</span>
            </div>

            {/* Bar */}
            <div className="flex-1 relative">
              <div className="h-7 rounded-lg overflow-hidden" style={{ background: "rgba(15, 20, 36, 0.6)" }}>
                <motion.div
                  className="h-full rounded-lg flex items-center justify-end px-2"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(point.aqi / maxAqi) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: "easeOut" }}
                  style={{
                    background: point.isPrediction
                      ? `linear-gradient(90deg, ${aqiColor(point.aqi)}66, ${aqiColor(point.aqi)})`
                      : aqiColor(point.aqi),
                  }}
                >
                  <motion.span
                    className="text-xs font-mono font-bold"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 + 0.3 }}
                    style={{ color: point.aqi > 200 ? "#fff" : "#05070d" }}
                  >
                    {formatNumber(point.aqi)}
                  </motion.span>
                </motion.div>
              </div>
              {point.isPrediction && (
                <motion.div
                  className="absolute -top-1 -right-1"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                >
                  <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-accent-500/20 text-accent-400 border border-accent-500/30">
                    predicted
                  </span>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </Panel>
  );
}
