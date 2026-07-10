import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  fetchWardGeo,
  fetchLayer,
  fetchCityOverview,
  fetchCityAdvisory,
} from "@/api/queries";
import { Panel, LoadingRows, SectionHeader, StaggerContainer, StaggerItem } from "@/components/ui";
import { aqiColor } from "@/lib/aqi";
import type { CityCode } from "@/store/app";
import WardMap from "@/components/WardMap";

const VALID_CODES: CityCode[] = ["DEL", "BLR", "BOM"];

const LAYERS = [
  { id: "institutions", label: "Schools / Hospitals", color: "#7dd3fc" },
  { id: "industry", label: "Industrial sites", color: "#a21caf" },
  { id: "construction", label: "Construction sites", color: "#eab308" },
  { id: "thermal", label: "Thermal anomalies", color: "#ef4444" },
  { id: "traffic", label: "Traffic density", color: "#f97316" },
  { id: "weather", label: "Weather stations", color: "#22c55e" },
];

const AQI_LEGEND = [
  { label: "Good", range: "0–50", color: aqiColor(20) },
  { label: "Satisfactory", range: "51–100", color: aqiColor(80) },
  { label: "Moderate", range: "101–200", color: aqiColor(150) },
  { label: "Poor", range: "201–300", color: aqiColor(250) },
  { label: "Very Poor", range: "301–400", color: aqiColor(350) },
  { label: "Severe", range: "401+", color: aqiColor(450) },
];

export default function MapPage() {
  const { code } = useParams<{ code?: string }>();
  const selected: CityCode = (code && VALID_CODES.includes(code as CityCode)
    ? code
    : "DEL") as CityCode;

  const [activeLayers, setActiveLayers] = useState<Set<string>>(new Set());

  const { data: overview } = useQuery({
    queryKey: ["cityOverview", selected],
    queryFn: () => fetchCityOverview(selected),
  });

  const { data: wardGeo } = useQuery({
    queryKey: ["wardGeo", selected],
    queryFn: () => fetchWardGeo(selected),
  });

  const { data: cityAdvisory } = useQuery({
    queryKey: ["cityAdvisory", selected],
    queryFn: () => fetchCityAdvisory(selected),
  });

  const institutionsQ = useQuery({
    queryKey: ["layer", selected, "institutions"],
    queryFn: () => fetchLayer(selected, "institutions"),
    enabled: activeLayers.has("institutions"),
    staleTime: 60_000,
  });
  const industryQ = useQuery({
    queryKey: ["layer", selected, "industry"],
    queryFn: () => fetchLayer(selected, "industry"),
    enabled: activeLayers.has("industry"),
    staleTime: 60_000,
  });
  const constructionQ = useQuery({
    queryKey: ["layer", selected, "construction"],
    queryFn: () => fetchLayer(selected, "construction"),
    enabled: activeLayers.has("construction"),
    staleTime: 60_000,
  });
  const thermalQ = useQuery({
    queryKey: ["layer", selected, "thermal"],
    queryFn: () => fetchLayer(selected, "thermal"),
    enabled: activeLayers.has("thermal"),
    staleTime: 60_000,
  });
  const trafficQ = useQuery({
    queryKey: ["layer", selected, "traffic"],
    queryFn: () => fetchLayer(selected, "traffic"),
    enabled: activeLayers.has("traffic"),
    staleTime: 60_000,
  });
  const weatherQ = useQuery({
    queryKey: ["layer", selected, "weather"],
    queryFn: () => fetchLayer(selected, "weather"),
    enabled: activeLayers.has("weather"),
    staleTime: 60_000,
  });

  const layerOverlays = {
    institutions: activeLayers.has("institutions") ? institutionsQ.data : undefined,
    industry: activeLayers.has("industry") ? industryQ.data : undefined,
    construction: activeLayers.has("construction") ? constructionQ.data : undefined,
    thermal: activeLayers.has("thermal") ? thermalQ.data : undefined,
    traffic: activeLayers.has("traffic") ? trafficQ.data : undefined,
    weather: activeLayers.has("weather") ? weatherQ.data : undefined,
  };

  return (
    <StaggerContainer className="space-y-4">
      <StaggerItem>
        <SectionHeader
          title="Interactive Map"
          subtitle="Ward-level AQI choropleth with toggleable overlay layers"
          action={
            <div className="flex items-center gap-2">
              {VALID_CODES.map((c) => (
                <Link
                  key={c}
                  to={`/map/${c}`}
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

      <StaggerItem>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
          <Panel
            title="Ward AQI Choropleth"
            subtitle={
              overview
                ? `${overview.city?.name ?? selected} · ${wardGeo?.features?.length ?? 0} wards · click any ward to drill in`
                : "Loading…"
            }
            className="overflow-hidden"
          >
            <div className="h-[640px] -mx-4 -mb-4">
              {wardGeo && overview ? (
                <WardMap
                  cityCode={selected}
                  geojson={wardGeo}
                  center={[
                    overview.city?.center_lat ?? 28.6,
                    overview.city?.center_lon ?? 77.2,
                  ]}
                  zoom={11}
                  layerOverlays={layerOverlays}
                />
              ) : (
                <div className="h-full flex items-center justify-center">
                  <LoadingRows rows={5} />
                </div>
              )}
            </div>
          </Panel>

          <div className="space-y-4">
            {/* Layer toggles */}
            <Panel title="Map Layers" subtitle="Toggle data overlays">
              <div className="space-y-1">
                {LAYERS.map((l) => {
                  const checked = activeLayers.has(l.id);
                  return (
                    <motion.label
                      key={l.id}
                      className="flex items-center gap-3 text-sm cursor-pointer hover:bg-ink-700/40 px-2.5 py-2 rounded-lg transition-colors"
                      whileHover={{ x: 2 }}
                    >
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = new Set(activeLayers);
                            if (e.target.checked) next.add(l.id);
                            else next.delete(l.id);
                            setActiveLayers(next);
                          }}
                          className="sr-only"
                        />
                        <div
                          className={`w-4 h-4 rounded border-2 transition-all duration-200 ${
                            checked
                              ? "bg-accent-500 border-accent-500"
                              : "border-slate-600 bg-transparent"
                          }`}
                        >
                          {checked && (
                            <svg className="w-3 h-3 text-ink-950 mx-auto mt-px" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                      </div>
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
                        {l.label}
                      </span>
                    </motion.label>
                  );
                })}
              </div>
              <div className="mt-4 text-[11px] text-slate-500 leading-relaxed border-t border-ink-600/40 pt-3">
                Polygons coloured by current AQI values. Click a polygon for ward details.
              </div>
            </Panel>

            {/* Color Scale */}
            <Panel title="AQI Color Scale" subtitle="CPCB breakpoints">
              <div className="space-y-1.5">
                {AQI_LEGEND.map((s) => (
                  <motion.div
                    key={s.label}
                    className="flex items-center gap-2.5 text-xs"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                  >
                    <span
                      className="inline-block w-4 h-4 rounded-md"
                      style={{ background: s.color }}
                    />
                    <span className="font-medium text-slate-200">{s.label}</span>
                    <span className="text-slate-500 ml-auto">{s.range}</span>
                  </motion.div>
                ))}
              </div>
            </Panel>

            {/* Advisory */}
            {cityAdvisory && (
              <Panel title="Citizen Voice" subtitle={`Default ${cityAdvisory.default_language}`} glass>
                <div className="text-xs text-slate-400 mb-2">
                  Sample advisory for {cityAdvisory.sample_advisory?.ward_name}
                </div>
                {cityAdvisory.sample_advisory && (
                  <div className="space-y-2">
                    <div className="flex gap-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {cityAdvisory.sample_advisory.severity.replace("_", " ")}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-300 border border-slate-500/30">
                        {cityAdvisory.sample_advisory.audience.replace("_", " ")}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-100">
                      {cityAdvisory.sample_advisory.title}
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">
                      {cityAdvisory.sample_advisory.body}
                    </div>
                    <Link
                      to={`/ward/${cityAdvisory.sample_advisory.ward_id}`}
                      className="text-[11px] text-accent-400 hover:text-accent-300 transition-colors block mt-2 font-medium"
                    >
                      Open advisory →
                    </Link>
                  </div>
                )}
              </Panel>
            )}
          </div>
        </div>
      </StaggerItem>
    </StaggerContainer>
  );
}
