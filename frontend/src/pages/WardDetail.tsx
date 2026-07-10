import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  fetchAttribution,
  fetchForecast,
  fetchWard,
  fetchWardEnforcement,
  fetchAdvisory,
} from "@/api/queries";
import { Panel, Kpi, Badge, LoadingRows, AnimatedKpi, StaggerContainer, StaggerItem } from "@/components/ui";
import {
  aqiColor,
  aqiLabel,
  formatNumber,
  sourceLabel,
  SOURCE_CHART_COLORS,
  actionIcon,
  priorityTone,
  urgencyColor,
  languageLabel,
} from "@/lib/aqi";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { useState } from "react";
import ExplainableAIPanel from "@/components/ai/ExplainableAIPanel";

export default function WardDetailPage() {
  const { wardId: wardIdStr } = useParams<{ wardId: string }>();
  const wardId = Number(wardIdStr);
  const navigate = useNavigate();
  const [lang, setLang] = useState<string>("en");

  const { data: ward, isLoading } = useQuery({
    queryKey: ["ward", wardId],
    queryFn: () => fetchWard(wardId),
    enabled: Number.isFinite(wardId),
  });

  const { data: attribution } = useQuery({
    queryKey: ["attribution", wardId],
    queryFn: () => fetchAttribution(wardId),
    enabled: Number.isFinite(wardId),
  });

  const { data: forecast } = useQuery({
    queryKey: ["forecast", wardId],
    queryFn: () => fetchForecast(wardId),
    enabled: Number.isFinite(wardId),
  });

  const { data: enforcement } = useQuery({
    queryKey: ["enforcement", ward?.city_code, wardId],
    queryFn: () => fetchWardEnforcement(ward!.city_code!, wardId),
    enabled: !!ward?.city_code,
  });

  const advisoryQ = useQuery({
    queryKey: ["advisory", wardId, lang],
    queryFn: () => fetchAdvisory(wardId, lang),
    enabled: Number.isFinite(wardId),
  });

  if (isLoading) {
    return (
      <div className="glass-panel-dark p-8 rounded-2xl">
        <LoadingRows rows={6} />
      </div>
    );
  }
  if (!ward) {
    return (
      <div className="glass-panel-dark p-8 rounded-2xl text-center">
        <div className="text-sm text-slate-400">Ward {wardId} not found.</div>
        <Link to="/dashboard" className="text-accent-400 text-sm hover:underline mt-2 inline-block">
          ← Back to overview
        </Link>
      </div>
    );
  }

  const sourceBreakdownData = attribution
    ? Object.entries(attribution.source_breakdown)
        .map(([k, v]) => ({
          name: sourceLabel(k),
          key: k,
          value: Number(((v as number) * 100).toFixed(1)),
        }))
        .sort((a, b) => b.value - a.value)
    : [];

  const forecastData = forecast
    ? forecast.forecasts.map((f) => ({
        horizon: `+${f.horizon_hours}h`,
        predicted: f.predicted_aqi,
        baseline: f.baseline_aqi,
        low: f.confidence_low,
        high: f.confidence_high,
      }))
    : [];

  const seriesData = ward.aqi_series_48h?.map((s) => ({
    t: new Date(s.timestamp).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
    }),
    aqi: s.aqi,
    pm25: s.pm25,
  }));

  return (
    <StaggerContainer className="space-y-4">
      {/* Header */}
      <StaggerItem>
        <div className="flex flex-wrap items-center gap-3">
          <motion.button
            whileHover={{ x: -3 }}
            onClick={() => navigate(-1)}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </motion.button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">{ward.name}</h1>
          <span className="text-xs text-slate-500">
            {ward.city_name ?? ward.city_code} · {ward.ward_code}
          </span>
          <Badge
            tone={ward.current_aqi > 300 ? "bad" : ward.current_aqi > 200 ? "warn" : "info"}
            className="ml-auto"
            pulse={ward.current_aqi > 300}
          >
            {aqiLabel(ward.current_aqi)}
          </Badge>
        </div>
      </StaggerItem>

      {/* KPIs */}
      <StaggerItem>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <AnimatedKpi
            label="Current AQI"
            value={ward.current_aqi}
            tone={ward.current_aqi > 300 ? "bad" : "warn"}
            delay={0}
          />
          <AnimatedKpi label="Vulnerability Index" value={ward.vulnerability_index} decimals={1} tone="info" delay={0.05} />
          <AnimatedKpi label="Population" value={ward.population} delay={0.1} />
          <AnimatedKpi label="Area (km²)" value={ward.area_km2 ?? 0} decimals={1} delay={0.15} />
          <Kpi
            label="Priority Score"
            value={enforcement ? formatNumber(enforcement.priority_score, 1) : "—"}
            hint={enforcement?.urgency}
            tone={enforcement?.urgency === "critical" ? "bad" : enforcement?.urgency === "high" ? "warn" : "info"}
          />
        </div>
      </StaggerItem>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Attribution */}
        <StaggerItem className="lg:col-span-2">
          <ExplainableAIPanel attribution={attribution} forecast={forecast} />
        </StaggerItem>

        {/* Advisory */}
        <StaggerItem>
          <Panel
            title="Multilingual Advisory"
            subtitle="Severity × audience × language"
            actions={
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-ink-900 border border-ink-600 text-xs rounded-lg px-2.5 py-1.5 text-slate-200"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="kn">ಕನ್ನಡ</option>
                <option value="ta">தமிழ்</option>
              </select>
            }
          >
            {advisoryQ.data ? (
              <motion.div
                className="space-y-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={lang}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone="info">{languageLabel(advisoryQ.data.language)}</Badge>
                  <Badge tone="bad">{advisoryQ.data.severity.replace("_", " ")}</Badge>
                  <Badge tone="slate">{advisoryQ.data.audience.replace("_", " ")}</Badge>
                </div>
                <div className="text-sm font-semibold text-slate-100">{advisoryQ.data.title}</div>
                <div className="text-sm text-slate-200 leading-relaxed">
                  {advisoryQ.data.body}
                </div>
                <div className="text-[11px] text-slate-500 pt-3 border-t border-ink-600/40">
                  Valid: {new Date(advisoryQ.data.valid_from).toLocaleString()} →{" "}
                  {new Date(advisoryQ.data.valid_until).toLocaleString()}
                </div>
              </motion.div>
            ) : (
              <LoadingRows rows={3} />
            )}
          </Panel>
        </StaggerItem>
      </div>

      {/* Forecast + enforcement */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StaggerItem className="lg:col-span-2">
          <Panel title="Hyperlocal AQI Forecast" subtitle="24 / 48 / 72h AI predictions">
            {forecast && forecast.forecasts.length > 0 ? (
              <div className="h-[280px]">
                <ResponsiveContainer>
                  <AreaChart data={forecastData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="predictedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7dd3fc" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#7dd3fc" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1f2742" strokeDasharray="3 3" />
                    <XAxis dataKey="horizon" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#0f1424",
                        border: "1px solid #222a44",
                        borderRadius: "8px",
                        fontSize: 11,
                      }}
                      labelStyle={{ color: "#f1f5f9", fontWeight: 600 }}
                      itemStyle={{ color: "#7dd3fc" }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area
                      type="monotone"
                      dataKey="high"
                      stroke="transparent"
                      fill="#7dd3fc"
                      fillOpacity={0.05}
                      name="Confidence band"
                    />
                    <Area
                      type="monotone"
                      dataKey="low"
                      stroke="transparent"
                      fill="#7dd3fc"
                      fillOpacity={0.05}
                    />
                    <Line
                      type="monotone"
                      dataKey="baseline"
                      stroke="#475569"
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                      name="Persistence baseline"
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="#7dd3fc"
                      strokeWidth={3}
                      name="Model prediction"
                      dot={{ r: 4, fill: "#7dd3fc" }}
                      activeDot={{ r: 6 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="predicted"
                      stroke="none"
                      fill="url(#predictedGrad)"
                      name="Prediction area"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-sm text-slate-500">No forecast data</div>
            )}
            {forecast && forecast.forecasts.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mt-4">
                {forecast.forecasts.map((f, i) => (
                  <motion.div
                    key={f.horizon_hours}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-panel-dark p-3 rounded-xl text-center"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">+{f.horizon_hours}h</div>
                    <div
                      className="font-mono text-2xl font-bold mt-1"
                      style={{ color: aqiColor(f.predicted_aqi) }}
                    >
                      {formatNumber(f.predicted_aqi)}
                    </div>
                    <div className="text-[10px] text-emerald-300 mt-1">
                      −{formatNumber(f.baseline_aqi - f.predicted_aqi)} vs baseline
                    </div>
                    <div className="text-[9px] text-slate-500 mt-0.5">
                      CI: {formatNumber(f.confidence_low)}–{formatNumber(f.confidence_high)}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </Panel>
        </StaggerItem>

        <StaggerItem>
          <Panel title="Enforcement Priority" subtitle="Multi-component urgency score">
            {enforcement ? (
              <div className="space-y-4">
                <motion.div
                  className="text-center"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                >
                  <div
                    className="text-5xl font-bold font-mono"
                    style={{ color: urgencyColor(enforcement.urgency) }}
                  >
                    {formatNumber(enforcement.priority_score, 1)}
                  </div>
                  <span
                    className={`chip border mt-2 inline-block ${priorityTone({
                      ward_id: enforcement.ward_id,
                      priority_score: enforcement.priority_score,
                      urgency: enforcement.urgency as "low" | "medium" | "high" | "critical",
                      components: enforcement.components,
                    })}`}
                  >
                    {enforcement.urgency}
                  </span>
                </motion.div>
                <div className="space-y-2">
                  {Object.entries(enforcement.components).map(([k, v], i) => (
                    <motion.div
                      key={k}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-400 capitalize">{k.replace("_", " ")}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-ink-700 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${(Number(v) / 100) * 100}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: i * 0.05 }}
                            style={{ background: urgencyColor(enforcement.urgency) }}
                          />
                        </div>
                        <span className="font-mono text-slate-200 w-10 text-right">{formatNumber(Number(v), 2)}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              <LoadingRows rows={3} />
            )}
          </Panel>
        </StaggerItem>
      </div>

      {/* Recommended actions */}
      {enforcement && (
        <StaggerItem>
          <Panel title="Recommended Actions" subtitle={`Targeting ${sourceLabel(enforcement.top_source)}`}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {enforcement.recommended_actions.map((a, i) => {
                const est = a.estimated_aqi_delta ?? a.expected_aqi_delta;
                return (
                  <motion.div
                    key={a.action_code}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    className="glass-panel-dark p-4 rounded-xl"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xl">{actionIcon(a.action_code)}</span>
                      <Badge tone={a.priority === "primary" ? "bad" : "slate"}>
                        {a.priority}
                      </Badge>
                    </div>
                    <div className="font-semibold text-sm text-slate-100">{a.title}</div>
                    <div className="text-xs text-slate-400 leading-snug mt-1 mb-3">
                      {a.description}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-emerald-300 font-mono text-lg">
                        {est != null ? formatNumber(est, 1) : "—"}
                      </span>
                      <span className="text-[10px] text-slate-500">Δ AQI est.</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      ₹{a.estimated_cost_inr.toLocaleString("en-IN")} · {a.lead_time_hours}h lead
                    </div>
                    {a.estimation_method && (
                      <div className="text-[10px] text-slate-500 italic mt-1">
                        {a.estimation_method}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </Panel>
        </StaggerItem>
      )}

      {/* 48h series + vulnerability */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StaggerItem className="lg:col-span-2">
          <Panel title="48-Hour AQI Series" subtitle="Latest hourly readings with PM2.5 overlay">
            {seriesData && seriesData.length > 0 ? (
              <div className="h-[260px]">
                <ResponsiveContainer>
                  <AreaChart data={seriesData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7dd3fc" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#7dd3fc" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1f2742" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="t"
                      tick={{ fill: "#94a3b8", fontSize: 10 }}
                      interval={Math.floor(seriesData.length / 6)}
                    />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#0f1424",
                        border: "1px solid #222a44",
                        borderRadius: "8px",
                        fontSize: 11,
                      }}
                      labelStyle={{ color: "#f1f5f9", fontWeight: 600 }}
                      itemStyle={{ color: "#7dd3fc" }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area
                      type="monotone"
                      dataKey="aqi"
                      stroke="#7dd3fc"
                      strokeWidth={2}
                      fill="url(#aqiGrad)"
                      name="AQI"
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="pm25"
                      stroke="#f97316"
                      strokeWidth={1.5}
                      dot={false}
                      name="PM2.5"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-sm text-slate-500">No series data</div>
            )}
          </Panel>
        </StaggerItem>

        <StaggerItem>
          <Panel title="Vulnerable Population">
            {ward.vulnerable_population ? (
              <div className="space-y-3 text-sm">
                {([
                  ["Children under 5", ward.vulnerable_population.children_under_5],
                  ["Elderly (65+)", ward.vulnerable_population.elderly_65_plus],
                  ["Outdoor workers", ward.vulnerable_population.outdoor_workers],
                  ["Asthma prevalence", `${ward.vulnerable_population.asthma_prev_pct}%`],
                  ["Pregnant women", ward.vulnerable_population.pregnant_women],
                ] as const).map(([label, v], i) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between py-1 border-b border-ink-600/30 last:border-0"
                  >
                    <span className="text-slate-400 text-xs">{label}</span>
                    <span className="font-mono text-slate-200 font-medium">{typeof v === "number" ? formatNumber(v) : v}</span>
                  </motion.div>
                ))}
                <div className="pt-2 mt-2 border-t border-ink-600/40 flex items-center justify-between">
                  <span className="text-xs text-accent-400 font-medium">Vulnerability Index</span>
                  <span className="font-mono text-accent-400 font-semibold">
                    {formatNumber(ward.vulnerable_population.vulnerability_index, 1)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-500">No vulnerable population data</div>
            )}
          </Panel>
        </StaggerItem>
      </div>
    </StaggerContainer>
  );
}
