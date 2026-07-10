import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { fetchHealthOverlay, fetchCityOverview } from "@/api/queries";
import { Panel, LoadingRows, Badge, SectionHeader, StaggerContainer, StaggerItem, AnimatedKpi } from "@/components/ui";
import { aqiColor, formatNumber } from "@/lib/aqi";
import type { CityCode } from "@/store/app";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ZAxis,
  Cell,
} from "recharts";

const VALID_CODES: CityCode[] = ["DEL", "BLR", "BOM"];

export default function HealthOverlayPage() {
  const { code } = useParams<{ code?: string }>();
  const selected: CityCode = (code && VALID_CODES.includes(code as CityCode)
    ? code
    : "DEL") as CityCode;

  const { data: overlay, isLoading } = useQuery({
    queryKey: ["healthOverlay", selected],
    queryFn: () => fetchHealthOverlay(selected),
  });

  const { data: overview } = useQuery({
    queryKey: ["cityOverview", selected],
    queryFn: () => fetchCityOverview(selected),
  });

  const highRiskWards = overlay
    ?.filter((w) => w.current_aqi > 200 && w.vulnerability_index > 50)
    .sort((a, b) => b.current_aqi * (b.vulnerability_index / 50) - a.current_aqi * (a.vulnerability_index / 50))
    .slice(0, 15) ?? [];

  const totalHospitals = overlay?.reduce((s, w) => s + w.nearby_institutions, 0) ?? 0;
  const totalPopulation = overlay?.reduce((s, w) => s + w.population, 0) ?? 0;
  const highRiskPopulation = highRiskWards.reduce((s, w) => s + w.population, 0);

  return (
    <StaggerContainer className="space-y-4">
      <StaggerItem>
        <SectionHeader
          title="Public Health Risk Overlay"
          subtitle={`${overview?.city?.name ?? selected} · Vulnerability × AQI analysis`}
          action={
            <div className="flex items-center gap-2">
              {VALID_CODES.map((c) => (
                <Link
                  key={c}
                  to={`/health/${c}`}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200 ${
                    c === selected
                      ? "bg-accent-500/15 border-accent-500/40 text-accent-400"
                      : "bg-ink-800 border-ink-600 text-slate-300 hover:bg-ink-700"
                  }`}
                >
                  {c}
                </Link>
              ))}
            </div>
          }
        />
      </StaggerItem>

      {/* Health KPIs */}
      {overlay && (
        <StaggerItem>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <AnimatedKpi label="Hospitals/Schools" value={totalHospitals} tone="info" delay={0} />
            <AnimatedKpi label="Total Population" value={totalPopulation} delay={0.05} />
            <AnimatedKpi label="High-Risk Wards" value={highRiskWards.length} tone="bad" delay={0.1} />
            <AnimatedKpi label="At-Risk Population" value={highRiskPopulation} tone="warn" delay={0.15} />
          </div>
        </StaggerItem>
      )}

      {/* Scatter chart */}
      <StaggerItem>
        <Panel title="Vulnerability × AQI Scatter" subtitle="Each dot is a ward. Size = population, color = AQI severity.">
          {overlay ? (
            <div className="h-[380px]">
              <ResponsiveContainer>
                <ScatterChart margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
                  <CartesianGrid stroke="#1f2742" strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    dataKey="vulnerability_index"
                    name="Vulnerability"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    label={{ value: "Vulnerability Index", position: "insideBottom", offset: -4, fill: "#94a3b8", fontSize: 11 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="current_aqi"
                    name="AQI"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    label={{ value: "Current AQI", angle: -90, position: "insideLeft", fill: "#94a3b8", fontSize: 11 }}
                  />
                  <ZAxis type="number" dataKey="population" range={[40, 500]} name="Population" />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={{
                      background: "#0f1424",
                      border: "1px solid #222a44",
                      borderRadius: "8px",
                      fontSize: 11,
                    }}
                    labelStyle={{ color: "#f1f5f9", fontWeight: 600 }}
                    itemStyle={{ color: "#7dd3fc" }}
                    formatter={(v: number, k: string) => {
                      if (k === "population") return [formatNumber(v), "Population"];
                      if (k === "vulnerability_index") return [formatNumber(v, 1), "Vulnerability"];
                      if (k === "current_aqi") return [formatNumber(v), "AQI"];
                      return [v, k];
                    }}
                    labelFormatter={(_, p: any) => p?.[0]?.payload?.ward_name ?? ""}
                  />
                  <Scatter data={overlay}>
                    {overlay.map((d, i) => (
                      <Cell key={i} fill={aqiColor(d.current_aqi)} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <LoadingRows rows={3} />
          )}
        </Panel>
      </StaggerItem>

      {/* High-risk wards */}
      <StaggerItem>
        <Panel title="High-Risk Wards" subtitle="AQI > 200 AND Vulnerability > 50 — Sorted by risk score">
          {overlay ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wider text-slate-400 border-b border-ink-600">
                    <th className="text-left py-2.5">Ward</th>
                    <th className="text-right">AQI</th>
                    <th className="text-right">Vulnerability</th>
                    <th className="text-right">Population</th>
                    <th className="text-right">Institutions</th>
                    <th className="text-right">Risk Score</th>
                  </tr>
                </thead>
                <tbody>
                  {highRiskWards.length > 0 ? (
                    highRiskWards.map((w, i) => {
                      const risk = +(w.current_aqi * (w.vulnerability_index / 50)).toFixed(0);
                      return (
                        <motion.tr
                          key={w.ward_id}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.04 }}
                          className="border-b border-ink-600/40 hover:bg-ink-700/40 transition-colors"
                        >
                          <td className="py-2.5">
                            <Link to={`/ward/${w.ward_id}`} className="font-medium text-slate-100 hover:text-accent-400 transition-colors">
                              {w.ward_name}
                            </Link>
                            <div className="text-[10px] text-slate-500">{w.ward_code}</div>
                          </td>
                          <td className="text-right font-mono font-semibold" style={{ color: aqiColor(w.current_aqi) }}>
                            {formatNumber(w.current_aqi)}
                          </td>
                          <td className="text-right font-mono text-slate-300">
                            {formatNumber(w.vulnerability_index, 1)}
                          </td>
                          <td className="text-right text-slate-300">
                            {formatNumber(w.population)}
                          </td>
                          <td className="text-right">
                            <Badge tone="info" pulse={w.nearby_institutions > 5}>
                              {w.nearby_institutions}
                            </Badge>
                          </td>
                          <td className="text-right font-mono font-bold text-accent-400">
                            <motion.span
                              initial={{ opacity: 0, scale: 0.5 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              viewport={{ once: true }}
                              transition={{ type: "spring", stiffness: 300, delay: i * 0.04 + 0.2 }}
                            >
                              {formatNumber(risk)}
                            </motion.span>
                          </td>
                        </motion.tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center text-slate-500 py-8 text-sm">
                        No high-risk wards match the threshold. 🎉
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <LoadingRows rows={5} />
          )}
        </Panel>
      </StaggerItem>
    </StaggerContainer>
  );
}
