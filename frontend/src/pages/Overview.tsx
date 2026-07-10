import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  fetchCities,
  fetchCityHotspots,
  fetchCityOverview,
  fetchCompareCities,
  fetchDemoScenario,
} from "@/api/queries";
import { Panel, Kpi, Badge, LoadingRows, AnimatedKpi, SectionHeader, StaggerContainer, StaggerItem } from "@/components/ui";
import { aqiColor, aqiLabel, formatNumber, sourceLabel } from "@/lib/aqi";
import type { CityCode } from "@/store/app";
import AIPipelineViz from "@/components/ai/AIPipelineViz";

const VALID_CODES: CityCode[] = ["DEL", "BLR", "BOM"];

export default function OverviewPage() {
  const { code } = useParams<{ code?: string }>();
  const selected: CityCode = (code && VALID_CODES.includes(code as CityCode)
    ? code
    : "DEL") as CityCode;

  const { data: cities } = useQuery({
    queryKey: ["cities"],
    queryFn: fetchCities,
  });

  const { data: overview, isLoading } = useQuery({
    queryKey: ["cityOverview", selected],
    queryFn: () => fetchCityOverview(selected),
  });

  const { data: hotspots } = useQuery({
    queryKey: ["cityHotspots", selected, 5],
    queryFn: () => fetchCityHotspots(selected, 5),
  });

  const { data: demo } = useQuery({
    queryKey: ["demoScenario", selected],
    queryFn: () => fetchDemoScenario(selected),
  });

  const { data: compare } = useQuery({
    queryKey: ["compareCities"],
    queryFn: () => fetchCompareCities("aqi"),
  });

  return (
    <StaggerContainer className="space-y-6">
      {/* Header with AI Pipeline */}
      <StaggerItem>
        <div className="glass-panel-dark p-5 rounded-2xl">
          <AIPipelineViz />
        </div>
      </StaggerItem>

      {/* Header */}
      <StaggerItem>
        <SectionHeader
          title="Multi-City Overview"
          subtitle="Real-time air quality intelligence across 3 Indian metropolitan cities"
          action={
            <div className="flex items-center gap-2">
              {VALID_CODES.map((c) => (
                <Link
                  key={c}
                  to={`/dashboard/city/${c}`}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200 ${
                    c === selected
                      ? "bg-accent-500/15 border-accent-500/40 text-accent-400 shadow-lg shadow-accent-500/10"
                      : "bg-ink-800 border-ink-600 text-slate-300 hover:bg-ink-700 hover:border-slate-500"
                  }`}
                >
                  {c}
                </Link>
              ))}
            </div>
          }
        />
      </StaggerItem>

      {/* Cross-city strip */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cities?.map((c, i) => (
            <motion.div
              key={c.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Link
                to={`/dashboard/city/${c.code}`}
                className={`block glass-panel-dark p-5 rounded-xl hover:border-accent-500/40 transition-all duration-300 card-hover ${
                  c.code === selected ? "border-accent-500/40 ring-1 ring-accent-500/20" : ""
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-slate-500">{c.code}</div>
                    <div className="text-lg font-semibold text-slate-100 mt-0.5">{c.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{c.state} · {c.population_millions}M</div>
                  </div>
                  <div className="text-right">
                    <motion.div
                      className="text-3xl font-bold font-mono"
                      style={{ color: aqiColor(c.mean_aqi ?? 0) }}
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 + 0.2 }}
                    >
                      {formatNumber(c.mean_aqi ?? 0)}
                    </motion.div>
                    <div className="text-[10px] uppercase text-slate-500 tracking-wider mt-0.5">
                      mean AQI
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3 text-[10px] text-slate-500">
                  <span>{c.wards_count} wards</span>
                  <span>·</span>
                  <span>default {c.primary_language}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </StaggerItem>

      {/* City KPIs */}
      {overview && (
        <StaggerItem>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <AnimatedKpi
              label="Mean AQI"
              value={overview.kpis.mean_aqi}
              hint={`${overview.kpis.wards_count} wards monitored`}
              tone={overview.kpis.mean_aqi > 300 ? "bad" : overview.kpis.mean_aqi > 200 ? "warn" : "info"}
              delay={0}
            />
            <AnimatedKpi label="Top-10 Mean" value={overview.kpis.top10_mean_aqi} tone="bad" delay={0.05} />
            <AnimatedKpi label="Max AQI" value={overview.kpis.max_aqi} tone="bad" delay={0.1} />
            <Kpi label="Vuln. Index (avg)" value="—" hint="see Compare tab" delay={0.15} />
            <AnimatedKpi
              label="Wind Speed"
              value={overview.weather.wind_speed_kmh ?? 0}
              suffix=" km/h"
              hint={overview.weather.stability_class ? `Stability ${overview.weather.stability_class}` : undefined}
              tone="info"
              delay={0.2}
            />
          </div>
        </StaggerItem>
      )}

      {/* Hotspots + Headline + Sources */}
      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel
            title={`Top Hotspots · ${selected}`}
            subtitle="Highest-AQI wards requiring immediate attention"
            className="lg:col-span-2"
          >
            {isLoading ? (
              <LoadingRows rows={5} />
            ) : hotspots && hotspots.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-wider text-slate-400 border-b border-ink-600">
                      <th className="text-left py-2.5">Ward</th>
                      <th className="text-right">AQI</th>
                      <th className="text-right">Category</th>
                      <th className="text-right">Vuln.</th>
                      <th className="text-right">Population</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hotspots.map((w, i) => (
                      <motion.tr
                        key={w.id}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b border-ink-600/40 hover:bg-ink-700/40 cursor-pointer transition-colors"
                        onClick={() => (window.location.href = `/#/ward/${w.id}`)}
                      >
                        <td className="py-2.5">
                          <div className="font-medium text-slate-100">{w.name}</div>
                          <div className="text-xs text-slate-500">{w.ward_code}</div>
                        </td>
                        <td className="text-right font-mono font-semibold" style={{ color: aqiColor(w.current_aqi) }}>
                          {formatNumber(w.current_aqi)}
                        </td>
                        <td className="text-right">
                          <Badge
                            tone={
                              w.current_aqi > 300 ? "bad" : w.current_aqi > 200 ? "warn" : "info"
                            }
                          >
                            {aqiLabel(w.current_aqi)}
                          </Badge>
                        </td>
                        <td className="text-right text-slate-300">
                          {formatNumber(w.vulnerability_index)}
                        </td>
                        <td className="text-right text-slate-300">{formatNumber(w.population)}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-sm text-slate-500">No hotspots</div>
            )}
          </Panel>

          {/* Headline scenario */}
          <div className="space-y-4">
            <Panel title="Headline Scenario" subtitle={`Worst ward in ${selected}`} glass>
              {demo ? (
                <div className="space-y-4">
                  <motion.div
                    className="text-lg font-medium leading-snug text-slate-100"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                  >
                    {demo.scenario.headline}
                  </motion.div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-panel-dark p-3 rounded-lg">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider">Ward</div>
                      <div className="font-medium text-sm mt-0.5 text-slate-100">{demo.scenario.ward.name}</div>
                    </div>
                    <div className="glass-panel-dark p-3 rounded-lg">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider">AQI</div>
                      <motion.div
                        className="font-mono text-xl font-bold mt-0.5"
                        style={{ color: aqiColor(demo.scenario.ward.current_aqi) }}
                        initial={{ opacity: 0, scale: 0.5 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", stiffness: 200 }}
                      >
                        {formatNumber(demo.scenario.ward.current_aqi)}
                      </motion.div>
                    </div>
                    <div className="glass-panel-dark p-3 rounded-lg">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider">Top Source</div>
                      <div className="font-medium text-sm mt-0.5 text-slate-100">
                        {demo.attribution ? sourceLabel(demo.attribution.top_source) : "—"}
                      </div>
                    </div>
                    <div className="glass-panel-dark p-3 rounded-lg">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider">Confidence</div>
                      <div className="font-mono text-sm mt-0.5 text-accent-400">
                        {demo.attribution ? `${(demo.attribution.confidence * 100).toFixed(0)}%` : "—"}
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/ward/${demo.scenario.ward.id}`}
                    className="block text-center text-xs py-2.5 px-4 rounded-xl bg-accent-500/20 hover:bg-accent-500/30 text-accent-400 border border-accent-500/40 transition-all duration-300 font-medium"
                  >
                    Open Ward Detail →
                  </Link>
                </div>
              ) : (
                <LoadingRows rows={4} />
              )}
            </Panel>

            {/* Quick stats */}
            {overview && (
              <div className="grid grid-cols-2 gap-2">
                <div className="glass-panel-dark p-3 rounded-lg text-center">
                  <div className="text-xs text-slate-400">Institutions</div>
                  <div className="text-lg font-bold text-sky-300">{overview.kpis.institutions_count}</div>
                </div>
                <div className="glass-panel-dark p-3 rounded-lg text-center">
                  <div className="text-xs text-slate-400">Construction</div>
                  <div className="text-lg font-bold text-amber-300">{overview.kpis.construction_sites_count}</div>
                </div>
                <div className="glass-panel-dark p-3 rounded-lg text-center">
                  <div className="text-xs text-slate-400">Industrial</div>
                  <div className="text-lg font-bold text-fuchsia-300">{overview.kpis.industrial_sites_count}</div>
                </div>
                <div className="glass-panel-dark p-3 rounded-lg text-center">
                  <div className="text-xs text-slate-400">Thermal</div>
                  <div className="text-lg font-bold text-red-300">{overview.kpis.thermal_anomalies_count}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </StaggerItem>

      {/* Cross-city comparison */}
      <StaggerItem>
        <Panel title="Cross-City Comparison" subtitle="Sorted by mean AQI (worst first)" glass>
          {compare ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-slate-400 border-b border-ink-600">
                    <th className="text-left py-2.5">City</th>
                    <th className="text-right">Mean AQI</th>
                    <th className="text-right">Max AQI</th>
                    <th className="text-left">Dominant Source</th>
                    <th className="text-right">Interventions</th>
                    <th className="text-right">Mean Δ</th>
                  </tr>
                </thead>
                <tbody>
                  {compare.map((c, i) => (
                    <motion.tr
                      key={c.code}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                      className="border-b border-ink-600/40 hover:bg-ink-700/40 transition-colors"
                    >
                      <td className="py-2.5">
                        <div className="font-medium text-slate-100">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.code} · {c.state}</div>
                      </td>
                      <td className="text-right font-mono font-semibold" style={{ color: aqiColor(c.mean_aqi) }}>
                        {formatNumber(c.mean_aqi)}
                      </td>
                      <td className="text-right font-mono text-slate-300">
                        {formatNumber(c.max_aqi)}
                      </td>
                      <td className="text-slate-300 text-xs">{sourceLabel(c.dominant_source)}</td>
                      <td className="text-right text-slate-300">{c.interventions_count}</td>
                      <td className="text-right font-mono text-emerald-300">
                        {c.interventions_mean_delta != null ? formatNumber(c.interventions_mean_delta, 1) : "—"}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <LoadingRows rows={3} />
          )}
        </Panel>
      </StaggerItem>
    </StaggerContainer>
  );
}
