import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { fetchDemoStory, fetchDemoScenario } from "@/api/queries";
import { Panel, Badge, Kpi, LoadingRows, SectionHeader, StaggerContainer, StaggerItem } from "@/components/ui";
import {
  aqiColor,
  formatNumber,
  sourceLabel,
  actionIcon,
  languageLabel,
} from "@/lib/aqi";
import type { CityCode } from "@/store/app";
import type { DemoScenario, DemoStory } from "@/api/types";
import AIPipelineViz from "@/components/ai/AIPipelineViz";

const VALID_CODES: CityCode[] = ["DEL", "BLR", "BOM"];

const STEPS_DATA = [
  { icon: "📡", color: "#38bdf8", blurb: "Where is the pollution worst?" },
  { icon: "🔍", color: "#f97316", blurb: "Why is it bad here?" },
  { icon: "📈", color: "#22c55e", blurb: "What will it be tomorrow?" },
  { icon: "⚡", color: "#a21caf", blurb: "What should authorities do?" },
];

const stepVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

export default function StoryPage() {
  const { code } = useParams<{ code?: string }>();
  const selected: CityCode = (code && VALID_CODES.includes(code as CityCode)
    ? code
    : "DEL") as CityCode;
  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState(0);

  const { data: story, isLoading: storyLoading } = useQuery({
    queryKey: ["demoStory", selected],
    queryFn: () => fetchDemoStory(selected),
  });

  const { data: scenario, isLoading: scenarioLoading } = useQuery({
    queryKey: ["demoScenario", selected],
    queryFn: () => fetchDemoScenario(selected),
  });

  const handleStepChange = (step: number) => {
    setDirection(step > activeStep ? 1 : -1);
    setActiveStep(step);
  };

  return (
    <StaggerContainer className="space-y-4">
      <StaggerItem>
        <SectionHeader
          title="Demo Story Mode"
          subtitle={storyLoading ? "Loading…" : story?.title}
          action={
            <div className="flex items-center gap-2">
              {VALID_CODES.map((c) => (
                <Link
                  key={c}
                  to={`/story/${c}`}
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

      {/* AI Pipeline */}
      <StaggerItem>
        <div className="glass-panel-dark p-5 rounded-2xl">
          <AIPipelineViz />
        </div>
      </StaggerItem>

      {/* Hero */}
      {scenario && (
        <StaggerItem>
          <motion.div
            className="glass-panel-dark p-6 rounded-2xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <div className="text-xs uppercase tracking-wider text-slate-400">
                  {scenario.scenario.city.name} · Worst ward
                </div>
                <div className="text-3xl font-bold mt-2 text-slate-100">
                  {scenario.scenario.ward.name}
                </div>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                  {scenario.scenario.headline}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <motion.div
                  className="glass-panel-dark p-4 rounded-xl text-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">AQI</div>
                  <div
                    className="text-3xl font-bold font-mono mt-1"
                    style={{ color: aqiColor(scenario.scenario.ward.current_aqi) }}
                  >
                    {formatNumber(scenario.scenario.ward.current_aqi)}
                  </div>
                </motion.div>
                <motion.div
                  className="glass-panel-dark p-4 rounded-xl text-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 }}
                >
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Vulnerability</div>
                  <div className="text-3xl font-bold font-mono mt-1 text-amber-300">
                    {formatNumber(scenario.scenario.ward.vulnerability_index, 1)}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </StaggerItem>
      )}

      {/* Step nav */}
      <StaggerItem>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {STEPS_DATA.map((s, i) => {
            const active = activeStep === i;
            return (
              <motion.button
                key={i}
                onClick={() => handleStepChange(i)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`text-left p-4 rounded-xl border transition-all duration-300 ${
                  active
                    ? "bg-accent-500/15 border-accent-500/40 shadow-lg shadow-accent-500/10"
                    : "glass-panel-dark hover:border-slate-600/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{s.icon}</span>
                  <span
                    className={`text-[10px] uppercase tracking-wider ${
                      active ? "text-accent-400" : "text-slate-500"
                    }`}
                  >
                    Step {i + 1}
                  </span>
                </div>
                <div className={`text-sm font-medium ${active ? "text-accent-400" : "text-slate-300"}`}>
                  {s.blurb}
                </div>
              </motion.button>
            );
          })}
        </div>
      </StaggerItem>

      {/* Content */}
      {story && scenario && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeStep}
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                {activeStep === 0 && <Step1Overview story={story} scenario={scenario} />}
                {activeStep === 1 && <Step2Attribution story={story} scenario={scenario} />}
                {activeStep === 2 && <Step3Forecast scenario={scenario} />}
                {activeStep === 3 && <Step4Enforcement scenario={scenario} story={story} />}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="space-y-4">
            {/* Advisory */}
            <Panel title="Live Citizen Advisory" subtitle="In ward's default language" glass>
              {(() => {
                const lang = scenario.advisory.default_language;
                type Sample = { language: string; severity: string; audience: string; title: string; body: string };
                const raw = scenario.advisory[`sample_${lang}` as keyof typeof scenario.advisory];
                const sample: Sample | undefined =
                  raw && typeof raw === "object" ? (raw as Sample) : scenario.advisory.sample_en;
                if (!sample) return <div className="text-sm text-slate-500">—</div>;
                return (
                  <motion.div className="space-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="flex flex-wrap gap-1">
                      <Badge tone="info">{languageLabel(sample.language)}</Badge>
                      <Badge tone="bad">{sample.severity.replace("_", " ")}</Badge>
                      <Badge tone="slate">{sample.audience.replace("_", " ")}</Badge>
                    </div>
                    <div className="font-semibold text-sm text-slate-100">{sample.title}</div>
                    <div className="text-xs text-slate-300 leading-relaxed">{sample.body}</div>
                  </motion.div>
                );
              })()}
            </Panel>

            {/* Interventions */}
            <Panel title="Recent Interventions" subtitle="On this ward" glass>
              {scenario.interventions.recent.length === 0 ? (
                <div className="text-xs text-slate-500">No past interventions.</div>
              ) : (
                <div className="space-y-2 text-xs">
                  {scenario.interventions.recent.map((r, i) => (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="glass-panel-dark p-2.5 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-200">
                          {actionIcon(r.action_type)} {r.action_type.replace(/_/g, " ")}
                        </span>
                        <Badge tone={r.status === "completed" ? "good" : "warn"}>{r.status}</Badge>
                      </div>
                      {r.measured_aqi_delta != null && (
                        <div className="text-emerald-300 mt-1 font-mono">
                          Δ AQI: {formatNumber(r.measured_aqi_delta, 1)}
                        </div>
                      )}
                      {r.notes && <div className="text-slate-500 mt-0.5 italic">{r.notes}</div>}
                    </motion.div>
                  ))}
                </div>
              )}
            </Panel>

            {/* Explore */}
            <Panel title="Continue Exploring">
              <div className="space-y-2 text-xs">
                <Link to={`/ward/${scenario.scenario.ward.id}`} className="block glass-panel-dark p-2.5 rounded-lg hover:border-accent-500/30 transition-all">
                  → Open ward detail page
                </Link>
                <Link to={`/map/${selected}`} className="block glass-panel-dark p-2.5 rounded-lg hover:border-accent-500/30 transition-all">
                  → See ward on the city map
                </Link>
                <Link to={`/enforcement/${selected}`} className="block glass-panel-dark p-2.5 rounded-lg hover:border-accent-500/30 transition-all">
                  → View full enforcement queue
                </Link>
                <Link to="/compare" className="block glass-panel-dark p-2.5 rounded-lg hover:border-accent-500/30 transition-all">
                  → Compare with other cities
                </Link>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {(storyLoading || scenarioLoading) && (
        <Panel>
          <LoadingRows rows={6} />
        </Panel>
      )}
    </StaggerContainer>
  );
}

function Step1Overview({ story, scenario }: { story: DemoStory; scenario: DemoScenario }) {
  const step1 = story.steps[0];
  return (
    <Panel title="Step 1 — Collect Data" subtitle={step1.title}>
      <p className="text-sm text-slate-300 leading-relaxed">{step1.description}</p>
      <div className="grid grid-cols-3 gap-3 mt-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="glass-panel-dark p-3 rounded-xl text-center">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Worst AQI</div>
          <div className="text-2xl font-bold font-mono mt-1" style={{ color: aqiColor(scenario.scenario.ward.current_aqi) }}>
            {formatNumber(scenario.scenario.ward.current_aqi)}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.15 }} className="glass-panel-dark p-3 rounded-xl text-center">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Category</div>
          <div className="text-lg font-bold mt-1 text-slate-100 capitalize">{scenario.scenario.ward.aqi_category.replace("_", " ")}</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="glass-panel-dark p-3 rounded-xl text-center">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Population</div>
          <div className="text-lg font-bold font-mono mt-1 text-slate-100">{formatNumber(scenario.context.population as number)}</div>
        </motion.div>
      </div>
      <div className="text-[11px] text-slate-500 mt-4 font-mono">Endpoint: {step1.endpoint}</div>
    </Panel>
  );
}

function Step2Attribution({ story, scenario }: { story: DemoStory; scenario: DemoScenario }) {
  const step2 = story.steps[1];
  return (
    <Panel title="Step 2 — AI Agents Analyze" subtitle={step2.title}>
      <p className="text-sm text-slate-300 leading-relaxed">{step2.description}</p>
      {scenario.attribution && (
        <div className="mt-4 space-y-3">
          <div className="text-xs uppercase tracking-wider text-slate-400">Source Breakdown</div>
          {Object.entries(scenario.attribution.source_breakdown)
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .map(([k, v], i) => {
              const pct = ((v as number) * 100).toFixed(1);
              return (
                <motion.div
                  key={k}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span>{sourceLabel(k)}</span>
                    <span className="font-mono text-slate-300">{pct}%</span>
                  </div>
                  <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-accent-500"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.min(100, Number(pct))}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: i * 0.08 }}
                    />
                  </div>
                </motion.div>
              );
            })}
          <div className="text-xs text-slate-300 mt-4 p-3 glass-panel-dark rounded-lg leading-relaxed">
            <strong className="text-slate-200">Explanation:</strong> {scenario.attribution.explanation}
          </div>
        </div>
      )}
      <div className="text-[11px] text-slate-500 mt-4 font-mono">Endpoint: {step2.endpoint}</div>
    </Panel>
  );
}

function Step3Forecast({ scenario }: { scenario: DemoScenario }) {
  const step3 = scenario.forecast;
  return (
    <Panel title="Step 3 — Source Attribution" subtitle="24 / 48 / 72h AI forecast">
      <div className="grid grid-cols-3 gap-3 mt-2">
        {step3.horizons.map((h, i) => (
          <motion.div
            key={h.horizon_hours}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel-dark p-4 rounded-xl text-center"
          >
            <div className="text-[10px] uppercase tracking-wider text-slate-400">+{h.horizon_hours}h</div>
            <div className="text-3xl font-bold font-mono mt-2" style={{ color: aqiColor(h.predicted_aqi) }}>
              {formatNumber(h.predicted_aqi)}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">baseline {formatNumber(h.baseline_aqi)}</div>
            <div className="text-xs text-emerald-300 font-mono mt-1">
              −{formatNumber(h.improvement_vs_baseline)} vs persistence
            </div>
            <div className="text-[10px] text-slate-500 mt-1">
              CI: {formatNumber(h.confidence_low)}–{formatNumber(h.confidence_high)}
            </div>
          </motion.div>
        ))}
      </div>
      <div className="text-[11px] text-slate-500 mt-4 font-mono">Model: {step3.model_version ?? "—"}</div>
    </Panel>
  );
}

function Step4Enforcement({ scenario, story }: { scenario: DemoScenario; story: DemoStory }) {
  const step4 = story.steps[3];
  const enf = scenario.enforcement;
  return (
    <Panel title="Step 4 — Enforcement & Advisory" subtitle={step4.title}>
      <p className="text-sm text-slate-300 leading-relaxed">{step4.description}</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        {enf.recommended_actions.map((a, i) => {
          const est = a.estimated_aqi_delta ?? a.expected_aqi_delta;
          return (
            <motion.div
              key={a.action_code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -3 }}
              className="glass-panel-dark p-3.5 rounded-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg">{actionIcon(a.action_code)}</span>
                <Badge tone={a.priority === "primary" ? "bad" : "slate"}>{a.priority}</Badge>
              </div>
              <div className="font-semibold text-sm text-slate-100">{a.title}</div>
              <div className="text-[10px] text-slate-400 leading-snug mt-1 mb-2">{a.description}</div>
              <div className="font-mono text-emerald-300 text-sm">{est != null ? formatNumber(est, 1) : "—"} Δ AQI</div>
              <div className="text-[10px] text-slate-500 mt-1">
                ₹{a.estimated_cost_inr.toLocaleString("en-IN")} · {a.lead_time_hours}h
              </div>
            </motion.div>
          );
        })}
      </div>
      <div className="text-[11px] text-slate-500 mt-4 font-mono">Endpoint: {step4.endpoint}</div>
    </Panel>
  );
}
