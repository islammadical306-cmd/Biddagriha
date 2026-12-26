import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Building2,
  Phone,
  ShieldCheck,
  Loader2,
  Check,
} from 'lucide-react';
import { toBengaliNumber } from '../../utils/bengaliUtils';

// Utility to merge conditional class names
export const cn = (...classes: Array<string | false | null | undefined>) => {
  return classes.filter(Boolean).join(' ');
};

// Reusable Button primitive aligned with the Fluted Glass Login aesthetic
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'default' | 'outline';
  className?: string;
}

export const Button = ({
  children,
  variant = 'default',
  className = '',
  ...props
}: ButtonProps) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/35 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-60 cursor-pointer';

  const variantStyles = {
    default:
      'bg-[#1C1917] text-white hover:bg-[#292524] shadow-[0_10px_24px_rgba(28,25,23,0.22)]',
    outline:
      'border border-white/80 bg-white/65 text-zinc-900 hover:bg-white/85 backdrop-blur-md',
  };

  return (
    <button
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
};

// Reusable Frosted Glass Input primitive
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}

export const Input = ({ className = '', ...props }: InputProps) => {
  return (
    <input
      className={cn(
        'flex h-[44px] w-full rounded-[12px] border border-white/65 bg-white/48 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-600/80 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)] focus-visible:bg-white/68 focus-visible:outline-none focus-visible:border-white focus-visible:ring-2 focus-visible:ring-white/65 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
        className
      )}
      {...props}
    />
  );
};

const FLUTED_GLASS_TEXTURE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.01) 3px, rgba(255,255,255,0.04) 6px)',
};

const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type NormalizedPoint = {
  nx: number;
  ny: number;
  delay: number;
};

const BANGLADESH_POLYGON: Array<[number, number]> = [
  [0.27, 0.08],
  [0.36, 0.11],
  [0.45, 0.16],
  [0.48, 0.24],
  [0.59, 0.26],
  [0.74, 0.25],
  [0.80, 0.30],
  [0.75, 0.38],
  [0.65, 0.42],
  [0.68, 0.52],
  [0.71, 0.58],
  [0.81, 0.62],
  [0.84, 0.74],
  [0.80, 0.88],
  [0.76, 0.85],
  [0.72, 0.70],
  [0.66, 0.64],
  [0.58, 0.66],
  [0.54, 0.76],
  [0.45, 0.77],
  [0.34, 0.79],
  [0.27, 0.73],
  [0.29, 0.59],
  [0.24, 0.50],
  [0.20, 0.39],
  [0.24, 0.32],
  [0.28, 0.26],
  [0.22, 0.19],
];

const EDUCATION_ROUTES: Array<{
  start: NormalizedPoint;
  end: NormalizedPoint;
  color: string;
  glow: string;
}> = [
  {
    start: { nx: 0.50, ny: 0.46, delay: 0 },
    end: { nx: 0.75, ny: 0.67, delay: 2 },
    color: '#4f46e5',
    glow: 'rgba(79, 70, 229, 0.35)',
  },
  {
    start: { nx: 0.50, ny: 0.46, delay: 0.8 },
    end: { nx: 0.27, ny: 0.38, delay: 2.8 },
    color: '#0d9488',
    glow: 'rgba(13, 148, 136, 0.35)',
  },
  {
    start: { nx: 0.50, ny: 0.46, delay: 1.5 },
    end: { nx: 0.72, ny: 0.31, delay: 3.5 },
    color: '#4f46e5',
    glow: 'rgba(79, 70, 229, 0.35)',
  },
  {
    start: { nx: 0.50, ny: 0.46, delay: 2.1 },
    end: { nx: 0.35, ny: 0.66, delay: 4.1 },
    color: '#0d9488',
    glow: 'rgba(13, 148, 136, 0.35)',
  },
  {
    start: { nx: 0.27, ny: 0.38, delay: 3.0 },
    end: { nx: 0.34, ny: 0.18, delay: 5.0 },
    color: '#6366f1',
    glow: 'rgba(99, 102, 241, 0.35)',
  },
  {
    start: { nx: 0.35, ny: 0.66, delay: 3.8 },
    end: { nx: 0.50, ny: 0.69, delay: 5.8 },
    color: '#14b8a6',
    glow: 'rgba(20, 184, 166, 0.35)',
  },
  {
    start: { nx: 0.34, ny: 0.18, delay: 4.4 },
    end: { nx: 0.52, ny: 0.30, delay: 6.4 },
    color: '#4f46e5',
    glow: 'rgba(79, 70, 229, 0.35)',
  },
];

function isPointInPolygon(x: number, y: number, polygon: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function seededNoise(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export const EducationNetworkDotMap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return;

    const updateSize = (width: number, height: number) => {
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      setDimensions({ width, height });
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const rect = canvas.parentElement.getBoundingClientRect();
    updateSize(rect.width, rect.height);

    const resizeObserver = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      updateSize(width, height);
    });

    resizeObserver.observe(canvas.parentElement);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!dimensions.width || !dimensions.height) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = dimensions;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const gap = 11;
    const dots: Array<{
      x: number;
      y: number;
      radius: number;
      opacity: number;
      isTeal: boolean;
    }> = [];

    for (let x = 6; x < width; x += gap) {
      for (let y = 6; y < height; y += gap) {
        const nx = x / width;
        const ny = y / height;
        const noise = seededNoise(x, y);
        const inMap = isPointInPolygon(nx, ny, BANGLADESH_POLYGON);

        if (inMap && noise > 0.16) {
          dots.push({
            x,
            y,
            radius: noise > 0.85 ? 1.55 : 1.15,
            opacity: 0.24 + noise * 0.42,
            isTeal: (x + y) % 3 === 0,
          });
        } else if (!inMap && noise > 0.88) {
          dots.push({
            x,
            y,
            radius: 0.85,
            opacity: 0.08 + noise * 0.06,
            isTeal: false,
          });
        }
      }
    }

    let animationFrameId = 0;
    let startTime = Date.now();

    const drawFrame = (elapsedSec: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (const dot of dots) {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        ctx.fillStyle = dot.isTeal
          ? `rgba(13, 148, 136, ${dot.opacity})`
          : `rgba(79, 70, 229, ${dot.opacity})`;
        ctx.fill();
      }

      for (const route of EDUCATION_ROUTES) {
        const elapsed = prefersReducedMotion ? 3 : elapsedSec - route.start.delay;
        if (elapsed <= 0) continue;

        const duration = 2.6;
        const rawProgress = Math.min(elapsed / duration, 1);
        const progress = 1 - Math.pow(1 - rawProgress, 3);

        const sx = route.start.nx * width;
        const sy = route.start.ny * height;
        const ex = route.end.nx * width;
        const ey = route.end.ny * height;

        const cx = sx + (ex - sx) * progress;
        const cy = sy + (ey - sy) * progress;

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(cx, cy);
        ctx.strokeStyle = route.color;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = route.color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = route.color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = route.glow;
        ctx.fill();

        if (rawProgress >= 1) {
          ctx.beginPath();
          ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = route.color;
          ctx.fill();
        }
      }
    };

    if (prefersReducedMotion) {
      drawFrame(10);
      return;
    }

    const animate = () => {
      const currentTime = (Date.now() - startTime) / 1000;
      drawFrame(currentTime);

      if (currentTime > 14) {
        startTime = Date.now();
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationFrameId);
  }, [dimensions]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

export interface BiddalokSignInCardProps {
  mode: 'login' | 'reset';
  onModeChange: (mode: 'login' | 'reset') => void;

  // Branding (sourced relationally from institution & whiteLabel store)
  appName: string;
  logo: string | null;
  eiin?: string;
  established?: string;
  institutionSubtitle?: string;
  isWhiteLabel?: boolean;
  appVersion: string;
  developerBrand: string;

  // Localization
  language: 'bn' | 'en';
  onLanguageChange: (lang: 'bn' | 'en') => void;
  labels: {
    welcomeHeading: string;
    loginSubtitle: string;
    resetSubtitle: string;
    usernameLabel: string;
    passwordLabel: string;
    signInLabel: string;
    verifyingLabel: string;
  };

  // Login form state
  username: string;
  onUsernameChange: (val: string) => void;
  password: string;
  onPasswordChange: (val: string) => void;
  onLoginSubmit: (e: React.FormEvent) => void;

  // Verified Password Reset state
  resetUsername: string;
  onResetUsernameChange: (val: string) => void;
  resetEiin: string;
  onResetEiinChange: (val: string) => void;
  resetMobile: string;
  onResetMobileChange: (val: string) => void;
  newPassword: string;
  onNewPasswordChange: (val: string) => void;
  confirmPassword: string;
  onConfirmPasswordChange: (val: string) => void;
  minPasswordLength: number;
  requireEiinOnReset: boolean;
  requireMobileOnReset: boolean;
  onResetSubmit: (e: React.FormEvent) => void;

  // Feedback & loading
  error: string;
  successMsg: string;
  isLoading: boolean;
  onClearFeedback: () => void;
}

export const BiddalokSignInCard: React.FC<BiddalokSignInCardProps> = ({
  mode,
  onModeChange,
  appName,
  logo,
  eiin,
  established,
  institutionSubtitle,
  isWhiteLabel = false,
  appVersion,
  developerBrand,
  language,
  onLanguageChange,
  labels,
  username,
  onUsernameChange,
  password,
  onPasswordChange,
  onLoginSubmit,
  resetUsername,
  onResetUsernameChange,
  resetEiin,
  onResetEiinChange,
  resetMobile,
  onResetMobileChange,
  newPassword,
  onNewPasswordChange,
  confirmPassword,
  onConfirmPasswordChange,
  minPasswordLength,
  requireEiinOnReset,
  requireMobileOnReset,
  onResetSubmit,
  error,
  successMsg,
  isLoading,
  onClearFeedback,
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  const isBn = language === 'bn';
  const formattedEiin = eiin ? (isBn ? toBengaliNumber(eiin) : eiin) : '';
  const formattedEstablished = established
    ? isBn
      ? toBengaliNumber(established)
      : established
    : '';
  const formattedVersion = isBn ? toBengaliNumber(appVersion) : appVersion;

  const cascadeVariants = (index: number) =>
    prefersReducedMotion
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 10, filter: 'blur(6px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          transition: {
            delay: 0.25 + index * 0.045,
            duration: 0.36,
            ease: ARCHITECTURAL_EASE,
          },
        };

  const featureHighlights = [
    {
      title: isBn ? 'সমন্বিত পোর্টাল' : 'Unified Portal',
      desc: isBn ? 'অ্যাডমিন ও শিক্ষক অ্যাক্সেস' : 'Admin & teacher access',
    },
    {
      title: isBn ? 'লাইভ রেকর্ডস' : 'Live Records',
      desc: isBn ? 'হাজিরা, ফি ও ফলাফল সিঙ্ক' : 'Attendance, fees & result sync',
    },
    {
      title: isBn ? 'সুরক্ষিত ডেটা' : 'Secure',
      desc: isBn ? 'সুরক্ষিত একাডেমিক রেকর্ড' : 'Protected academic records',
    },
  ];

  return (
    <div className="relative min-h-dvh w-full flex items-center justify-center overflow-hidden p-3 sm:p-6 pt-safe pb-safe font-sans select-none">
      {/* Full-Screen Bright Architectural Campus Atmospheric Backdrop (100% offline-capable) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(120% 100% at 12% 15%, #dff3e4 0%, #c6e6da 28%, #c9ddf2 62%, #ece2cf 100%)',
        }}
      >
        {/* Soft sunlit architectural glass shapes & warm ambient light for visible fluted refraction */}
        <div
          className="absolute -top-24 -left-20 w-[520px] h-[520px] rounded-full opacity-75"
          style={{
            background: 'radial-gradient(circle, rgba(16,185,129,0.34) 0%, rgba(16,185,129,0) 72%)',
            filter: 'blur(36px)',
          }}
        />
        <div
          className="absolute top-[18%] right-[-8%] w-[540px] h-[540px] rounded-full opacity-80"
          style={{
            background: 'radial-gradient(circle, rgba(245,158,11,0.28) 0%, rgba(56,189,248,0.16) 45%, rgba(255,255,255,0) 74%)',
            filter: 'blur(42px)',
          }}
        />
        <div
          className="absolute -bottom-28 left-[28%] w-[560px] h-[420px] rounded-full opacity-70"
          style={{
            background: 'radial-gradient(circle, rgba(13,148,136,0.32) 0%, rgba(15,23,42,0.08) 55%, rgba(0,0,0,0) 75%)',
            filter: 'blur(40px)',
          }}
        />

        {/* Subtle Architectural Grid & Sunlit Horizon Lines */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.32]"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="archGlassBeam1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="archGlassBeam2" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d97706" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path d="M-80 760 L540 120 L760 120 L260 900 Z" fill="url(#archGlassBeam1)" />
          <path d="M520 900 L980 60 L1240 60 L820 900 Z" fill="url(#archGlassBeam2)" />
          <circle cx="1120" cy="210" r="180" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
          <circle cx="290" cy="680" r="220" stroke="rgba(15,118,110,0.22)" strokeWidth="1.5" />
          <line x1="0" y1="620" x2="1440" y2="540" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
        </svg>

        {/* Subtle Dark/Warm Vignette Overlay for Text Contrast */}
        <div
          className="absolute inset-0"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.08)' }}
        />
      </div>

      {/* Stage 1: Outer Ultra-Transparent Reeded / Liquid Glass Shell */}
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 0, scale: 0.94, filter: 'blur(14px)' }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, filter: 'blur(0px)' }
        }
        transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
        style={{
          maxWidth: '960px',
          width: '92%',
          minHeight: '560px',
          borderRadius: '32px',
          background: 'rgba(255, 255, 255, 0.16)',
          backdropFilter: 'blur(18px) saturate(140%)',
          WebkitBackdropFilter: 'blur(18px) saturate(140%)',
          border: '1.5px solid rgba(255, 255, 255, 0.62)',
          boxShadow:
            'inset 0 1px 1px rgba(255, 255, 255, 0.75), 0 24px 60px rgba(0, 0, 0, 0.18)',
        }}
        className="relative z-10 overflow-hidden flex flex-col min-[900px]:flex-row select-text"
      >
        {/* Vertical Fluted / Reeded Glass Texture Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-0"
          style={FLUTED_GLASS_TEXTURE}
        />

        {/* Left Column (~50% Width) — Nested Frosted Showcase Panel */}
        <div className="hidden min-[900px]:flex min-[900px]:w-1/2 p-[14px] relative z-10">
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -12 }
            }
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.35, ease: ARCHITECTURAL_EASE }}
            style={{
              borderRadius: '24px',
              background:
                'linear-gradient(155deg, rgba(15, 23, 42, 0.34) 0%, rgba(15, 84, 76, 0.30) 55%, rgba(255, 255, 255, 0.14) 100%)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: '1px solid rgba(255, 255, 255, 0.55)',
              boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.45)',
            }}
            className="relative w-full h-full overflow-hidden p-7 flex flex-col justify-between text-white"
          >
            {/* Subtle Fluted Texture inside Nested Left Card */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={FLUTED_GLASS_TEXTURE}
            />

            {/* Top-Left Brand Badge */}
            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/85 backdrop-blur-md border border-white/80 p-1 shadow-sm flex items-center justify-center shrink-0">
                  {logo ? (
                    <img
                      src={logo}
                      alt={appName}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  ) : (
                    <GraduationCap className="w-5 h-5 text-emerald-700" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-tight truncate drop-shadow-xs">
                    {appName}
                  </div>
                  {(formattedEiin || formattedEstablished) && (
                    <div className="text-[11px] text-white/80 font-mono truncate">
                      {formattedEiin ? `EIIN: ${formattedEiin}` : ''}
                      {formattedEiin && formattedEstablished ? ' • ' : ''}
                      {formattedEstablished
                        ? isBn
                          ? `স্থাপিত ${formattedEstablished}`
                          : `Est. ${formattedEstablished}`
                        : ''}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Center Hero Copy */}
            <div className="relative z-10 my-auto py-6 space-y-3.5">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold text-white border border-white/35"
                style={{ background: 'rgba(255, 255, 255, 0.25)' }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                {isBn ? 'প্রতিষ্ঠান পোর্টাল সক্রিয়' : 'School Portal Active'}
              </span>

              <h2
                className="text-[28px] lg:text-[32px] font-bold tracking-tight leading-[1.18] text-white"
                style={{ textShadow: '0 2px 14px rgba(0, 0, 0, 0.22)' }}
              >
                {isBn
                  ? 'যেখানে শেষ করেছিলেন, সেখান থেকেই শুরু করুন'
                  : 'Pick up your campus work where you left off'}
              </h2>

              <p className="text-xs lg:text-[13px] text-white/85 leading-relaxed max-w-sm">
                {institutionSubtitle ||
                  (isBn
                    ? 'ভর্তি, ক্লাস রুটিন, প্রবেশপত্র এবং ফলাফল বিবরণী এক সমন্বিত পোর্টালে প্রস্তুত রয়েছে।'
                    : 'Admissions, class routines, admit cards, and result sheets are ready in one unified portal.')}
              </p>
            </div>

            {/* Bottom 3-Column Mini Glass Cards */}
            <div className="relative z-10 space-y-3">
              <div className="grid grid-cols-3 gap-[10px]">
                {featureHighlights.map((card, idx) => (
                  <motion.div
                    key={card.title}
                    {...cascadeVariants(idx)}
                    style={{
                      borderRadius: '16px',
                      background: 'rgba(255, 255, 255, 0.18)',
                      border: '1px solid rgba(255, 255, 255, 0.42)',
                      padding: '14px',
                      backdropFilter: 'blur(8px)',
                    }}
                    className="flex flex-col justify-between"
                  >
                    <div className="text-xs font-bold text-white leading-snug mb-1">
                      {card.title}
                    </div>
                    <div className="text-[10.5px] text-white/80 leading-snug line-clamp-2">
                      {card.desc}
                    </div>
                  </motion.div>
                ))}
              </div>

              {!isWhiteLabel && (
                <div className="flex items-center justify-between text-[11px] text-white/75 px-1">
                  <span>
                    {isBn
                      ? `বিদ্যাগৃহ সংস্করণ ${formattedVersion}`
                      : `Biddagriha v${formattedVersion}`}
                  </span>
                  <span>{developerBrand}</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Right Column (~50% Width) — Clean Transparent Login Form */}
        <div className="relative z-10 w-full min-[900px]:w-1/2 p-6 sm:p-9 min-[900px]:p-11 flex flex-col justify-between">
          {/* Top Row: Compact Mobile School Header (< 900px) + Bilingual Switcher */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5 min-[900px]:invisible min-w-0">
              <div className="h-10 w-10 rounded-xl bg-white/80 border border-white/80 p-1 shadow-xs flex items-center justify-center shrink-0">
                {logo ? (
                  <img
                    src={logo}
                    alt={appName}
                    className="h-full w-full object-contain rounded-lg"
                  />
                ) : (
                  <GraduationCap className="h-5 w-5 text-emerald-700" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-zinc-900 truncate max-w-[175px]">
                  {appName}
                </p>
                {formattedEiin && (
                  <p className="text-[11px] text-zinc-700 font-mono">
                    EIIN: {formattedEiin}
                  </p>
                )}
              </div>
            </div>

            {/* Bilingual Language Toggle */}
            <div
              className="inline-flex items-center bg-white/45 backdrop-blur-md p-1 rounded-xl border border-white/65 shrink-0 shadow-2xs"
              role="group"
              aria-label={isBn ? 'ভাষা নির্বাচন' : 'Language selector'}
            >
              <button
                type="button"
                onClick={() => onLanguageChange('bn')}
                className={cn(
                  'px-3 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer',
                  language === 'bn'
                    ? 'bg-[#1C1917] text-white font-semibold shadow-2xs'
                    : 'text-zinc-800 hover:bg-white/50'
                )}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={cn(
                  'px-3 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer',
                  language === 'en'
                    ? 'bg-[#1C1917] text-white font-semibold shadow-2xs'
                    : 'text-zinc-800 hover:bg-white/50'
                )}
              >
                English
              </button>
            </div>
          </div>

          {/* Center Form Body */}
          <div className="my-auto">
            <AnimatePresence mode="wait">
              {mode === 'login' ? (
                <motion.div
                  key="login-mode"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <motion.div {...cascadeVariants(0)} className="text-center mb-6">
                    <h1 className="text-2xl sm:text-[28px] font-semibold text-[#18181B] tracking-tight mb-1">
                      {labels.welcomeHeading}
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-700/90">
                      {labels.loginSubtitle}
                    </p>
                  </motion.div>

                  {successMsg && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-4 bg-emerald-50/85 backdrop-blur-md border border-emerald-200 text-emerald-900 px-3.5 py-2.5 rounded-xl flex items-start gap-2 text-xs font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 mt-0.5" />
                      <span>{successMsg}</span>
                    </motion.div>
                  )}

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-4 bg-rose-50/90 backdrop-blur-md border border-rose-200 text-rose-800 px-3.5 py-2.5 rounded-xl flex items-start gap-2 text-xs font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <form className="space-y-4" onSubmit={onLoginSubmit}>
                    <motion.div {...cascadeVariants(1)}>
                      <label
                        htmlFor="biddalok-username"
                        className="block text-xs font-semibold text-zinc-800 mb-1.5"
                      >
                        {labels.usernameLabel}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <User className="h-4 w-4 text-zinc-600" />
                        </div>
                        <Input
                          id="biddalok-username"
                          type="text"
                          autoComplete="username"
                          required
                          value={username}
                          onChange={(e) => onUsernameChange(e.target.value)}
                          placeholder={
                            isBn ? 'যেমন: EIIN নম্বর অথবা admin' : 'e.g. EIIN or admin'
                          }
                          className="pl-10"
                        />
                      </div>
                    </motion.div>

                    <motion.div {...cascadeVariants(2)}>
                      <label
                        htmlFor="biddalok-password"
                        className="block text-xs font-semibold text-zinc-800 mb-1.5"
                      >
                        {labels.passwordLabel}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-zinc-600" />
                        </div>
                        <Input
                          id="biddalok-password"
                          type={isPasswordVisible ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => onPasswordChange(e.target.value)}
                          placeholder={
                            isBn ? 'আপনার পাসওয়ার্ড লিখুন' : 'Enter your password'
                          }
                          className="pl-10 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setIsPasswordVisible((v) => !v)}
                          className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-600 hover:text-zinc-900 cursor-pointer"
                          aria-label={
                            isPasswordVisible
                              ? isBn
                                ? 'পাসওয়ার্ড লুকান'
                                : 'Hide password'
                              : isBn
                              ? 'পাসওয়ার্ড দেখুন'
                              : 'Show password'
                          }
                        >
                          {isPasswordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </motion.div>

                    {/* Utility Row: Remember me + Forgot password */}
                    <motion.div
                      {...cascadeVariants(3)}
                      className="flex items-center justify-between gap-2 pt-0.5 text-xs"
                    >
                      <label className="inline-flex items-center gap-2 text-zinc-800 font-medium cursor-pointer">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={rememberMe}
                          onClick={() => setRememberMe((v) => !v)}
                          className={cn(
                            'w-4 h-4 rounded flex items-center justify-center border transition-colors cursor-pointer',
                            rememberMe
                              ? 'bg-[#1C1917] border-[#1C1917] text-white'
                              : 'bg-white/60 border-white/80 text-transparent'
                          )}
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <span>{isBn ? 'মনে রাখুন' : 'Remember me'}</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          onClearFeedback();
                          onResetUsernameChange(username.trim());
                          onModeChange('reset');
                        }}
                        className="font-semibold text-zinc-800 hover:text-black underline-offset-2 hover:underline transition-colors cursor-pointer"
                      >
                        {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?'}
                      </button>
                    </motion.div>

                    {/* Primary Submit Button */}
                    <motion.div
                      {...cascadeVariants(4)}
                      whileTap={
                        prefersReducedMotion || isLoading
                          ? undefined
                          : { scale: 0.985 }
                      }
                      className="pt-1"
                    >
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-[46px]"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>{labels.verifyingLabel}</span>
                          </>
                        ) : (
                          <>
                            <span>{labels.signInLabel}</span>
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </motion.div>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="reset-mode"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/45">
                    <div>
                      <div className="flex items-center gap-2 text-base font-bold text-[#18181B]">
                        <KeyRound className="w-4 h-4 text-zinc-800" />
                        <span>
                          {isBn ? 'পাসওয়ার্ড রিসেট করুন' : 'Reset Password'}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-700 mt-0.5">
                        {labels.resetSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClearFeedback();
                        onModeChange('login');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-800 hover:text-black shrink-0 cursor-pointer bg-white/45 px-2.5 py-1.5 rounded-lg border border-white/60"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{isBn ? 'লগইনে ফিরুন' : 'Back'}</span>
                    </button>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-4 bg-rose-50/90 backdrop-blur-md border border-rose-200 text-rose-800 px-3.5 py-2.5 rounded-xl flex items-start gap-2 text-xs font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <form className="space-y-3" onSubmit={onResetSubmit}>
                    <div>
                      <label
                        htmlFor="biddalok-reset-username"
                        className="block text-xs font-semibold text-zinc-800 mb-1"
                      >
                        {isBn
                          ? 'ইউজারনেম (ঐচ্ছিক — ফাঁকা রাখলে অ্যাডমিন অ্যাকাউন্ট)'
                          : 'Username (optional — defaults to Super Admin)'}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <User className="h-4 w-4 text-zinc-600" />
                        </div>
                        <Input
                          id="biddalok-reset-username"
                          type="text"
                          value={resetUsername}
                          onChange={(e) => onResetUsernameChange(e.target.value)}
                          placeholder="e.g. admin"
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="biddalok-reset-eiin"
                          className="block text-xs font-semibold text-zinc-800 mb-1"
                        >
                          {isBn ? 'প্রতিষ্ঠানের EIIN নম্বর' : 'Institution EIIN'}
                          {requireEiinOnReset && (
                            <span className="text-rose-700"> *</span>
                          )}
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Building2 className="h-4 w-4 text-zinc-600" />
                          </div>
                          <Input
                            id="biddalok-reset-eiin"
                            type="text"
                            required={requireEiinOnReset}
                            value={resetEiin}
                            onChange={(e) => onResetEiinChange(e.target.value)}
                            placeholder={isBn ? '৬ অঙ্কের EIIN' : '6-digit EIIN'}
                            className="pl-9 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="biddalok-reset-mobile"
                          className="block text-xs font-semibold text-zinc-800 mb-1"
                        >
                          {isBn ? 'নিবন্ধিত মোবাইল নম্বর' : 'Registered Mobile'}
                          {requireMobileOnReset && (
                            <span className="text-rose-700"> *</span>
                          )}
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Phone className="h-4 w-4 text-zinc-600" />
                          </div>
                          <Input
                            id="biddalok-reset-mobile"
                            type="text"
                            required={requireMobileOnReset}
                            value={resetMobile}
                            onChange={(e) => onResetMobileChange(e.target.value)}
                            placeholder="01XXXXXXXXX"
                            className="pl-9 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="biddalok-new-password"
                        className="block text-xs font-semibold text-zinc-800 mb-1"
                      >
                        {isBn
                          ? `নতুন পাসওয়ার্ড (কমপক্ষে ${toBengaliNumber(minPasswordLength)} অক্ষর)`
                          : `New Password (min ${minPasswordLength} chars)`}{' '}
                        <span className="text-rose-700">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-zinc-600" />
                        </div>
                        <Input
                          id="biddalok-new-password"
                          type={isNewPasswordVisible ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          minLength={minPasswordLength}
                          value={newPassword}
                          onChange={(e) => onNewPasswordChange(e.target.value)}
                          placeholder={
                            isBn
                              ? 'নতুন শক্তিশালী পাসওয়ার্ড লিখুন'
                              : 'Enter strong new password'
                          }
                          className="pl-10 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setIsNewPasswordVisible((v) => !v)}
                          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-600 hover:text-zinc-900 cursor-pointer"
                          aria-label={
                            isNewPasswordVisible
                              ? isBn
                                ? 'পাসওয়ার্ড লুকান'
                                : 'Hide password'
                              : isBn
                              ? 'পাসওয়ার্ড দেখুন'
                              : 'Show password'
                          }
                        >
                          {isNewPasswordVisible ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="biddalok-confirm-password"
                        className="block text-xs font-semibold text-zinc-800 mb-1"
                      >
                        {isBn ? 'নতুন পাসওয়ার্ড পুনরায় লিখুন' : 'Confirm New Password'}{' '}
                        <span className="text-rose-700">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-zinc-600" />
                        </div>
                        <Input
                          id="biddalok-confirm-password"
                          type={isNewPasswordVisible ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          minLength={minPasswordLength}
                          value={confirmPassword}
                          onChange={(e) => onConfirmPasswordChange(e.target.value)}
                          placeholder={
                            isBn ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Re-enter new password'
                          }
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="pt-1">
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-[46px]"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>
                              {isBn
                                ? 'যাচাই ও সংরক্ষণ হচ্ছে...'
                                : 'Verifying & Updating...'}
                            </span>
                          </>
                        ) : (
                          <span>
                            {isBn ? 'পাসওয়ার্ড রিসেট করুন' : 'Reset Password'}
                          </span>
                        )}
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer Micro-Text */}
          <div className="mt-6 pt-3.5 border-t border-white/40 flex flex-wrap items-center justify-center gap-2 text-[11px] text-zinc-700 text-center">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
              <span>
                {isBn
                  ? 'অফলাইন-ফার্স্ট ও সুরক্ষিত প্রাতিষ্ঠানিক প্রমাণীকরণ সিস্টেম'
                  : 'Protected institutional portal • Offline-first authentication'}
              </span>
            </span>
            {!isWhiteLabel && (
              <span className="min-[900px]:hidden font-mono text-zinc-600">
                • v{formattedVersion}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BiddalokSignInCard;
