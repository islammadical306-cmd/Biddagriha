import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useAppStore } from '../../store/useAppStore';
import { toBengaliNumber } from '../../utils/bengaliUtils';
import { KESTREL_EASE } from './MotionPrimitives';

interface GlassBentoCardProps {
  children: React.ReactNode;
  index?: number;
  replayKey?: number;
  className?: string;
  accentHighlight?: boolean;
  darkHighlight?: boolean;
  style?: React.CSSProperties;
}

/**
 * Nested bento glass card with staggered 45ms mount/replay cascade.
 */
export const GlassBentoCard: React.FC<GlassBentoCardProps> = ({
  children,
  index = 0,
  replayKey = 0,
  className = '',
  accentHighlight = false,
  darkHighlight = false,
  style,
}) => {
  const osReduced = useReducedMotion();
  const userReduce = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));
  const skip = osReduced || userReduce;

  const baseStyle: React.CSSProperties = accentHighlight
    ? {
        background:
          'linear-gradient(135deg, var(--glass-accent-from, #EE7F5C) 0%, var(--glass-accent-to, #D95B3E) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.45)',
        borderRadius: '20px',
        boxShadow: '0 16px 36px rgba(217, 91, 62, 0.24)',
        ...style,
      }
    : darkHighlight
    ? {
        background: 'linear-gradient(145deg, rgba(28, 25, 23, 0.92), rgba(41, 37, 36, 0.88))',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        borderRadius: '20px',
        boxShadow: '0 16px 36px rgba(15, 23, 42, 0.22)',
        ...style,
      }
    : { ...style };

  return (
    <motion.div
      key={`${replayKey}-${index}`}
      initial={
        skip
          ? { opacity: 1 }
          : { opacity: 0, y: 16, scale: 0.98, filter: 'blur(8px)' }
      }
      animate={
        skip
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
      }
      transition={{
        delay: skip ? 0 : Math.min(index * 0.045, 0.65),
        duration: 0.36,
        ease: KESTREL_EASE,
      }}
      style={baseStyle}
      className={`${accentHighlight || darkHighlight ? '' : 'glass-bento-card'} ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface OdometerNumberProps {
  value: number;
  isBn?: boolean;
  prefix?: string;
  suffix?: string;
  replayKey?: number;
  className?: string;
}

/**
 * Smooth vertical roll-up counter with tabular-nums precision.
 */
export const OdometerNumber: React.FC<OdometerNumberProps> = ({
  value,
  isBn = false,
  prefix = '',
  suffix = '',
  replayKey = 0,
  className = '',
}) => {
  const osReduced = useReducedMotion();
  const userReduce = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    if (osReduced || userReduce) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const duration = 680;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    setDisplay(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, replayKey, osReduced, userReduce]);

  const formatted = isBn ? toBengaliNumber(display) : display.toLocaleString('en-US');

  return (
    <span className={`tabular-nums inline-block ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

interface CircularProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  progressColor?: string;
  label?: string;
  sublabel?: string;
  isBn?: boolean;
  replayKey?: number;
  textColorClass?: string;
}

export const CircularProgressRing: React.FC<CircularProgressRingProps> = ({
  percentage,
  size = 110,
  strokeWidth = 10,
  trackColor = 'rgba(255, 255, 255, 0.25)',
  progressColor = '#ffffff',
  label,
  sublabel,
  isBn = false,
  replayKey = 0,
  textColorClass = 'text-white',
}) => {
  const osReduced = useReducedMotion();
  const userReduce = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          key={`${replayKey}-${clamped}`}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            osReduced || userReduce
              ? { strokeDashoffset: targetOffset }
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 0.9, ease: KESTREL_EASE }}
        />
      </svg>
      <div className={`absolute inset-0 flex flex-col items-center justify-center text-center ${textColorClass}`}>
        <span className="font-bold leading-none tabular-nums" style={{ fontSize: Math.max(13, Math.round(size * 0.21)) }}>
          {label || (isBn ? `${toBengaliNumber(clamped)}%` : `${clamped}%`)}
        </span>
        {sublabel && (
          <span className="text-[10px] opacity-80 mt-0.5 leading-tight max-w-[75%] truncate">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};

interface SemiCircleGaugeProps {
  valueLabel: string;
  subLabel: string;
  percentage: number;
  replayKey?: number;
}

export const SemiCircleGauge: React.FC<SemiCircleGaugeProps> = ({
  valueLabel,
  subLabel,
  percentage,
  replayKey = 0,
}) => {
  const osReduced = useReducedMotion();
  const userReduce = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = 64;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength - (clamped / 100) * arcLength;

  return (
    <div className="relative flex flex-col items-center justify-center pt-1">
      <svg width="160" height="92" viewBox="0 0 160 92" className="overflow-visible">
        <path
          d="M 16 82 A 64 64 0 0 1 144 82"
          fill="none"
          stroke="rgba(28, 25, 23, 0.1)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <motion.path
          key={`${replayKey}-${clamped}`}
          d="M 16 82 A 64 64 0 0 1 144 82"
          fill="none"
          stroke="var(--glass-accent, #E56B4E)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={arcLength}
          initial={osReduced || userReduce ? { strokeDashoffset: dashOffset } : { strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: KESTREL_EASE }}
        />
      </svg>
      <div className="absolute bottom-2 text-center">
        <div className="text-xl font-bold text-[#1C1917] dark:text-slate-100 tabular-nums leading-none">
          {valueLabel}
        </div>
        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1">{subLabel}</div>
      </div>
    </div>
  );
};

export interface GlassStackedBarDatum {
  id: string;
  label: string;
  baseValue: number;
  topValue: number;
  baseLabel: string;
  topLabel: string;
}

export const GlassStackedBarChart: React.FC<{
  data: GlassStackedBarDatum[];
  isBn?: boolean;
  replayKey?: number;
  height?: number;
}> = ({ data, isBn = false, replayKey = 0, height = 160 }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const osReduced = useReducedMotion();
  const userReduce = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));
  const fmt = (n: number) => (isBn ? toBengaliNumber(n) : n.toLocaleString('en-US'));

  const maxTotal = Math.max(
    1,
    ...data.map((d) => (Number(d.baseValue) || 0) + (Number(d.topValue) || 0))
  );

  if (data.length === 0) {
    return (
      <div className="py-10 text-center text-xs text-slate-500">
        {isBn ? 'চার্টের জন্য পর্যাপ্ত তথ্য নেই' : 'No chart data available yet'}
      </div>
    );
  }

  return (
    <div className="relative pt-3">
      <div
        className="flex items-end justify-between gap-2 sm:gap-3 px-1"
        style={{ height: `${height}px` }}
      >
        {data.map((item, idx) => {
          const total = (Number(item.baseValue) || 0) + (Number(item.topValue) || 0);
          const totalPct = Math.max(6, Math.round((total / maxTotal) * 100));
          const baseShare = total > 0 ? Math.round((item.baseValue / total) * 100) : 60;
          const topShare = Math.max(0, 100 - baseShare);
          const isHovered = hoveredId === item.id;

          return (
            <div
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
            >
              {isHovered && (
                <div className="absolute -top-11 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2.5 py-1.5 rounded-xl bg-[#1C1917]/95 text-white text-[10px] shadow-xl backdrop-blur-md pointer-events-none">
                  <div className="font-bold">{item.label}</div>
                  <div className="flex items-center gap-2 text-white/85 tabular-nums">
                    <span>{item.baseLabel}: {fmt(item.baseValue)}</span>
                    <span>•</span>
                    <span>{item.topLabel}: {fmt(item.topValue)}</span>
                  </div>
                </div>
              )}

              <motion.div
                key={`${replayKey}-${item.id}`}
                initial={
                  osReduced || userReduce
                    ? { height: `${totalPct}%` }
                    : { height: '4%', opacity: 0.4 }
                }
                animate={{ height: `${totalPct}%`, opacity: 1 }}
                transition={{
                  delay: osReduced || userReduce ? 0 : idx * 0.045,
                  duration: 0.55,
                  ease: KESTREL_EASE,
                }}
                className="w-full max-w-[30px] rounded-full overflow-hidden flex flex-col justify-end shadow-xs transition-transform group-hover:scale-[1.04]"
                style={{ minHeight: '12px' }}
              >
                {topShare > 0 && (
                  <div
                    style={{
                      height: `${topShare}%`,
                      background:
                        'linear-gradient(180deg, var(--glass-accent-from, #EE7F5C), var(--glass-accent-to, #D95B3E))',
                    }}
                  />
                )}
                <div
                  style={{
                    height: `${baseShare}%`,
                    backgroundColor: '#1C1917',
                  }}
                />
              </motion.div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 sm:gap-3 px-1 mt-2">
        {data.map((item) => (
          <div
            key={item.id}
            className="flex-1 text-center text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 truncate"
            title={item.label}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export interface GlassDonutSlice {
  id: string;
  label: string;
  value: number;
  color: string;
}

export const GlassDonutChart: React.FC<{
  slices: GlassDonutSlice[];
  centerValue: string;
  centerSublabel: string;
  size?: number;
  replayKey?: number;
}> = ({ slices, centerValue, centerSublabel, size = 128, replayKey = 0 }) => {
  const osReduced = useReducedMotion();
  const userReduce = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));
  const total = slices.reduce((s, item) => s + (Number(item.value) || 0), 0);
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumPct = 0;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(28, 25, 23, 0.08)"
          strokeWidth={strokeWidth}
        />
        {total > 0 &&
          slices.map((sl, idx) => {
            const pct = (sl.value / total) * 100;
            const segLen = (pct / 100) * circumference;
            const offset = -((accumPct / 100) * circumference);
            accumPct += pct;
            return (
              <motion.circle
                key={`${replayKey}-${sl.id}-${idx}`}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={sl.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${Math.max(0, segLen - 3)} ${circumference}`}
                strokeDashoffset={offset}
                strokeLinecap="round"
                initial={osReduced || userReduce ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.08, duration: 0.5 }}
              />
            );
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-base font-bold text-[#1C1917] dark:text-slate-100 tabular-nums leading-none">
          {centerValue}
        </span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
          {centerSublabel}
        </span>
      </div>
    </div>
  );
};

export const AttendanceHeatmapGrid: React.FC<{
  cells: { date: string; ratio: number; label: string }[];
}> = ({ cells }) => {
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {cells.map((cell) => {
        const bg =
          cell.ratio >= 0.85
            ? 'var(--glass-accent, #E56B4E)'
            : cell.ratio >= 0.5
            ? 'rgba(229, 107, 78, 0.58)'
            : cell.ratio > 0
            ? 'rgba(229, 107, 78, 0.25)'
            : 'rgba(28, 25, 23, 0.08)';
        return (
          <div
            key={cell.date}
            title={cell.label}
            className="aspect-square rounded-[6px] transition-transform hover:scale-110"
            style={{ backgroundColor: bg }}
          />
        );
      })}
    </div>
  );
};
