import { motion } from "framer-motion";
import { Panel, ProgressBar } from "@/components/ui";
import { sourceLabel, SOURCE_CHART_COLORS, formatNumber } from "@/lib/aqi";
import type { AttributionResult, WardForecast } from "@/api/types";

interface Props {
  attribution: AttributionResult | null;
  forecast: WardForecast | null;
}

export default function ExplainableAIPanel({ attribution, forecast }: Props) {
  if (!attribution) return null;

  const sourceEntries = Object.entries(attribution.source_breakdown)
    .map(([k, v]) => ({ key: k, share: Number(v) * 100 }))
    .sort((a, b) => b.share - a.share);

  const topSource = sourceEntries[0];
  const confidence = attribution.confidence * 100;

  return (
    <Panel title="Explainable AI" subtitle="Why AI reached this conclusion" glass>
      <div className="space-y-5">
        {/* Confidence Score */}
        <div className="text-center">
          <motion.div
            className="text-5xl font-bold font-mono premium-gradient-text"
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {confidence.toFixed(0)}%
          </motion.div>
          <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Confidence Score</div>
        </div>

        {/* Primary Source */}
        <div className="glass-panel-dark p-4 rounded-xl text-center">
          <div className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Primary Pollution Source</div>
          <div
            className="text-2xl font-bold"
            style={{ color: SOURCE_CHART_COLORS[attribution.top_source] || "#7dd3fc" }}
          >
            {sourceLabel(attribution.top_source)}
          </div>
        </div>

        {/* Source Breakdown */}
        <div className="space-y-3">
          <div className="text-xs uppercase tracking-wider text-slate-400">Source Breakdown</div>
          {sourceEntries.slice(0, 6).map((entry, i) => (
            <motion.div
              key={entry.key}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded"
                    style={{ background: SOURCE_CHART_COLORS[entry.key] || "#7dd3fc" }}
                  />
                  {sourceLabel(entry.key)}
                </span>
                <span className="font-mono text-slate-300">{entry.share.toFixed(1)}%</span>
              </div>
              <ProgressBar
                value={entry.share}
                color={SOURCE_CHART_COLORS[entry.key] || "#7dd3fc"}
                showValue={false}
                delay={i * 0.1}
              />
            </motion.div>
          ))}
        </div>

        {/* AI Reasoning */}
        <div className="glass-panel-dark p-4 rounded-xl">
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">AI Reasoning</div>
          <p className="text-sm text-slate-200 leading-relaxed">{attribution.explanation}</p>
        </div>

        {/* Agent Evidence */}
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">Agent Contributions</div>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(attribution.agent_evidence).map(([agent, ev], i) => (
              <motion.div
                key={agent}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel-dark p-2.5 rounded-lg text-xs"
              >
                <div className="font-medium capitalize text-slate-200 mb-1">{agent}</div>
                <pre className="text-[10px] text-slate-400 whitespace-pre-wrap font-mono leading-snug">
                  {JSON.stringify(ev, null, 1).slice(0, 150)}
                </pre>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Forecast Certainty */}
        {forecast && forecast.forecasts.length > 0 && (
          <div className="glass-panel-dark p-4 rounded-xl">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">Forecast Certainty</div>
            <div className="space-y-2">
              {forecast.forecasts.map((f, i) => {
                const range = f.confidence_high - f.confidence_low;
                const certainty = Math.max(0, 100 - (range / f.predicted_aqi) * 50);
                return (
                  <div key={f.horizon_hours} className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">+{f.horizon_hours}h</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-ink-700 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${certainty}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: i * 0.1 }}
                          style={{
                            background: certainty > 70 ? "#22c55e" : certainty > 50 ? "#eab308" : "#ef4444",
                          }}
                        />
                      </div>
                      <span className="font-mono text-slate-300 w-10 text-right">
                        {certainty.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
