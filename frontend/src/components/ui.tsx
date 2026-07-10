import type { ReactNode } from "react";
import { motion } from "framer-motion";

export function Panel({
  title,
  subtitle,
  actions,
  children,
  className = "",
  glass = false,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  glass?: boolean;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.4 }}
      className={`${glass ? "glass-panel-dark" : "panel"} ${className}`}
    >
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 mb-3">
          <div>
            {title && (
          <h3 className="text-sm font-semibold tracking-wide uppercase" style={{color: 'inherit'}}>
                {title}
              </h3>
            )}
            {subtitle && <p className="text-xs mt-0.5" style={{color: 'inherit', opacity: 0.65}}>{subtitle}</p>}
          </div>
          {actions && <div className="flex gap-2 shrink-0">{actions}</div>}
        </header>
      )}
      {children}
    </motion.section>
  );
}

export function GlassPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`glass-panel-dark p-6 ${className}`}>
      {children}
    </div>
  );
}

export function Kpi({
  label,
  value,
  hint,
  tone,
  icon,
  delay = 0,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "good" | "warn" | "bad" | "info";
  icon?: ReactNode;
  delay?: number;
}) {
  const toneClass = {
    default: "",
    good: "text-emerald-300",
    warn: "text-amber-300",
    bad: "text-red-300",
    info: "text-accent-400",
  }[tone || "default"];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay }}
      className="panel-tight hover:border-accent-500/30 transition-all duration-300"
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider mb-1" style={{color: 'inherit', opacity: 0.6}}>
        {icon}
        <span>{label}</span>
      </div>
      <div className={`stat-num mt-1 ${toneClass}`}>{value}</div>
      {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
    </motion.div>
  );
}

export function AnimatedKpi({
  label,
  value,
  suffix = "",
  hint,
  tone,
  icon,
  delay = 0,
  decimals = 0,
}: {
  label: string;
  value: number;
  suffix?: string;
  hint?: ReactNode;
  tone?: "default" | "good" | "warn" | "bad" | "info";
  icon?: ReactNode;
  delay?: number;
  decimals?: number;
}) {
  const toneClass = {
    default: "",
    good: "text-emerald-300",
    warn: "text-amber-300",
    bad: "text-red-300",
    info: "text-accent-400",
  }[tone || "default"];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay }}
      className="panel-tight hover:border-accent-500/30 transition-all duration-300"
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider mb-1" style={{color: 'inherit', opacity: 0.6}}>
        {icon}
        <span>{label}</span>
      </div>
      <motion.div
        className={`stat-num mt-1 font-mono ${toneClass}`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: delay + 0.2 }}
      >
        <CountUp target={value} decimals={decimals} />{suffix}
      </motion.div>
      {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
    </motion.div>
  );
}

export function CountUp({ target, decimals = 0 }: { target: number; decimals?: number }) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      {target.toLocaleString("en-IN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </motion.span>
  );
}

export function Badge({
  children,
  tone = "slate",
  className = "",
  pulse = false,
}: {
  children: ReactNode;
  tone?: "slate" | "good" | "warn" | "bad" | "info" | "purple" | "orange";
  className?: string;
  pulse?: boolean;
}) {
  const tones: Record<string, string> = {
    slate: "bg-slate-500/15 text-slate-200 border-slate-500/30",
    good: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    warn: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    bad: "bg-red-500/15 text-red-300 border-red-500/30",
    info: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    purple: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
    orange: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  };
  return (
    <span className={`chip border ${tones[tone]} ${pulse ? "animate-pulse-slow" : ""} ${className}`}>
      {children}
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-sm text-slate-500 italic flex items-center justify-center py-8"
    >
      {message}
    </motion.div>
  );
}

export function LoadingRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="h-4 rounded bg-ink-700/60 animate-pulse"
        />
      ))}
    </div>
  );
}

export function AqiBar({ aqi, max = 500, animated = true }: { aqi: number; max?: number; animated?: boolean }) {
  const pct = Math.min(100, Math.max(0, (aqi / max) * 100));
  return (
    <div className="w-full h-1.5 rounded bg-ink-700 overflow-hidden">
      <motion.div
        className="h-full"
        initial={animated ? { width: 0 } : undefined}
        whileInView={animated ? { width: `${pct}%` } : undefined}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ background: "currentColor" }}
      />
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color,
  label,
  showValue = true,
  delay = 0,
}: {
  value: number;
  max?: number;
  color?: string;
  label?: string;
  showValue?: boolean;
  delay?: number;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="space-y-1">
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="text-slate-400">{label}</span>}
          {showValue && (
            <span className="font-mono text-slate-300">{Math.round(pct)}%</span>
          )}
        </div>
      )}
      <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay, ease: "easeOut" }}
          style={{ background: color || "currentColor" }}
        />
      </div>
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm mt-1" style={{opacity: 0.65}}>{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
  staggerDelay = 0.05,
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-30px" }}
      variants={{
        visible: { transition: { staggerChildren: staggerDelay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
      }}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {value.toLocaleString("en-IN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </motion.span>
  );
}
