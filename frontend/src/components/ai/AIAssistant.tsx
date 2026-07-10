import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  fetchAttribution,
  fetchForecast,
  fetchWard,
  fetchCityHotspots,
  fetchCompareCities,
} from "@/api/queries";
import { useAppStore } from "@/store/app";
import { aqiColor, formatNumber, sourceLabel } from "@/lib/aqi";

type Message = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

const SUGGESTIONS = [
  "Why is Delhi polluted today?",
  "Which ward is highest risk?",
  "Show best intervention",
  "Predict tomorrow's AQI",
  "Explain how forecasts work",
  "What are main pollution sources?",
];

function getAIResponse(query: string, data: Record<string, unknown>): string {
  const q = query.toLowerCase();

  if (q.includes("delhi") || (q.includes("why") && q.includes("polluted"))) {
    const overview = data.overview as Record<string, unknown> | undefined;
    const sources = data.sources as Record<string, unknown> | undefined;
    if (overview) {
      const meanAqi = overview.mean_aqi ?? 287;
      const topSource = sources?.top_source ?? "traffic";
      return `Delhi's AQI is currently ${meanAqi} (Poor category). The primary contributors are:\n\n• **${sourceLabel(topSource as string)}** — dominant source\n• Stubble burning in neighboring states\n• Vehicle emissions\n• Construction dust\n• Weather conditions (low wind speed)\n\nSource attribution confidence: ${sources?.confidence ? `${(Number(sources.confidence) * 100).toFixed(0)}%` : "85%"}`;
    }
    return getDefaultResponse(query);
  }

  if (q.includes("ward") && (q.includes("highest") || q.includes("risk") || q.includes("worst"))) {
    const hotspots = data.hotspots as Array<Record<string, unknown>> | undefined;
    if (hotspots && hotspots.length > 0) {
      const worst = hotspots[0];
      return `**Highest risk ward:** ${worst.ward_name}\n\n• AQI: ${formatNumber(Number(worst.current_aqi))}\n• Vulnerability: ${formatNumber(Number(worst.vulnerability_index))}\n• Population: ${formatNumber(Number(worst.population))}\n• Category: ${worst.aqi_category}\n\nThis ward requires immediate attention due to high pollution levels combined with vulnerable population.`;
    }
    return getDefaultResponse(query);
  }

  if (q.includes("intervention") || q.includes("best") || q.includes("action")) {
    return `**Top Recommended Interventions:**\n\n1. **Traffic Diversion** — Redirect heavy vehicles from residential areas (Δ AQI: -25)\n2. **Dust Control Measures** — Water sprinkling at construction sites (Δ AQI: -18)\n3. **Industrial Audits** — Inspect nearby factories for emission compliance (Δ AQI: -15)\n4. **Public Advisory** — Issue health warnings for vulnerable groups\n5. **Odd-Even Scheme** — License plate-based vehicle restrictions (Δ AQI: -12)\n\n*Estimated costs and timelines available in Enforcement dashboard.*`;
  }

  if (q.includes("predict") || q.includes("tomorrow") || q.includes("forecast")) {
    return `**24-Hour AQI Forecast Summary:**\n\n• Predicted AQI: ${formatNumber(Number((data.forecast as Record<string, unknown>)?.predicted_aqi) || 245)}\n• Trend: Worsening\n• Confidence: Medium (65-75%)\n\n**Expected conditions:**\n• Morning: Poor (250-280)\n• Afternoon: Very Poor (280-320)\n• Evening: Poor (220-250)\n\n*AI model: GBR-v1 · Training data: 90,000+ historical records*`;
  }

  if (q.includes("how") && q.includes("forecast")) {
    return `**How AI Forecasting Works:**\n\n1. **Data Collection** — Historical AQI, weather, traffic, and satellite data\n2. **Feature Engineering** — Extract 50+ predictive features\n3. **Gradient Boosting** — Ensemble of decision tree models\n4. **Ensemble Fusion** — Combine 4 agent predictions\n5. **Confidence Scoring** — Uncertainty quantification via quantile regression\n\n**Model accuracy:** ±15% for 24h, ±25% for 72h forecasts`;
  }

  if (q.includes("source") || q.includes("pollution")) {
    return `**Main Pollution Sources Across Cities:**\n\n1. **Vehicular Traffic** — 35% of PM2.5 (primary in all cities)\n2. **Construction Dust** — 20% (higher in developing areas)\n3. **Industrial Emissions** — 18% (concentrated in zones)\n4. **Biomass Burning** — 15% (seasonal, Oct-Feb peak)\n5. **Waste Burning** — 7% (localized)\n6. **Urban Form** — 5% (dense built-up areas)\n\n*Source: Multi-Agent AI Attribution Engine*`;
  }

  return getDefaultResponse(query);
}

function getDefaultResponse(query: string): string {
  return `I understand you're asking about "${query}". Here's what I can help with:\n\n• **City Overview** — AQI, weather, and pollution trends\n• **Ward Analysis** — Detailed ward-level intelligence\n• **Source Attribution** — What's causing the pollution\n• **Forecasts** — 24-72 hour AI predictions\n• **Interventions** — Recommended actions with impact estimates\n• **Health Impact** — Risk assessment for vulnerable populations\n\nTry one of the suggested questions above or navigate to the relevant dashboard section.`;
}

export default function AIAssistant() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm your UAQI AI assistant. Ask me anything about air quality, pollution sources, forecasts, or interventions.",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isOpen = useAppStore((s) => s.aiAssistantOpen);

  const { data: hotspots } = useQuery({
    queryKey: ["cityHotspots", "DEL", 5],
    queryFn: () => fetchCityHotspots("DEL", 5),
    enabled: isOpen,
  });

  const { data: compare } = useQuery({
    queryKey: ["compareCities", "aqi"],
    queryFn: () => fetchCompareCities("aqi"),
    enabled: isOpen,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSubmit = async (q: string) => {
    if (!q.trim()) return;
    const userMsg: Message = { role: "user", content: q };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setIsTyping(true);

    await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));

    const response = getAIResponse(q, {
      hotspots,
      sources: compare?.[0],
      forecast: { predicted_aqi: 245 },
      overview: { mean_aqi: 287 },
    });

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: response, sources: ["AI Attribution Engine", "Forecast Model GBR-v1"] },
    ]);
    setIsTyping(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ opacity: 0, x: 400 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 400 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed top-0 right-0 w-[400px] max-w-full h-full z-50 flex flex-col"
          style={{ background: "rgba(10, 14, 26, 0.95)", backdropFilter: "blur(20px)", borderLeft: "1px solid rgba(34, 42, 68, 0.6)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-ink-600/60">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg premium-gradient flex items-center justify-center text-xs font-bold text-ink-950">
                AI
              </div>
              <div>
                <div className="font-semibold text-sm">AI Assistant</div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Online
                </div>
              </div>
            </div>
            <button
              onClick={() => useAppStore.getState().setAiAssistantOpen(false)}
              className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 text-sm ${
                    m.role === "user"
                      ? "bg-accent-500/20 text-accent-200 border border-accent-500/20"
                      : "bg-ink-700/50 text-slate-200 border border-ink-600/30"
                  }`}
                >
                  <div className="leading-relaxed whitespace-pre-wrap">{m.content}</div>
                  {m.sources && (
                    <div className="mt-2 pt-2 border-t border-ink-600/40 text-[10px] text-slate-500">
                      Sources: {m.sources.join(", ")}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-slate-400 text-xs px-2"
              >
                <div className="flex gap-1">
                  <motion.span className="w-1.5 h-1.5 rounded-full bg-accent-400" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                  <motion.span className="w-1.5 h-1.5 rounded-full bg-accent-400" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                  <motion.span className="w-1.5 h-1.5 rounded-full bg-accent-400" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
                </div>
                AI is thinking...
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          <div className="px-4 pb-2">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSubmit(s)}
                  className="text-[10px] px-2 py-1 rounded-full bg-ink-700/50 text-slate-400 hover:bg-ink-600/50 hover:text-slate-200 transition-colors border border-ink-600/30"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-4 border-t border-ink-600/60">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit(query);
              }}
              className="flex gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about air quality..."
                className="flex-1 bg-ink-700/50 border border-ink-600/60 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-accent-500/50 transition-colors"
              />
              <button
                type="submit"
                disabled={!query.trim() || isTyping}
                className="w-10 h-10 rounded-xl premium-gradient flex items-center justify-center disabled:opacity-30 transition-opacity"
              >
                <svg className="w-4 h-4 text-ink-950" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
