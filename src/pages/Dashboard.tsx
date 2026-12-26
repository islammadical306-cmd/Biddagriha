import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Wallet,
  TrendingUp,
  UserPlus,
  Calendar,
  Clock,
  FileCheck,
  Download,
  Megaphone,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Activity,
  Bell,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useAuthStore } from '../store/useAuthStore';
import { StudentClassOverview } from '../components/StudentClassOverview';
import { useSchoolGlassAnalytics } from '../hooks/useSchoolGlassAnalytics';
import {
  AttendanceHeatmapGrid,
  CircularProgressRing,
  GlassBentoCard,
  GlassDonutChart,
  GlassStackedBarChart,
  OdometerNumber,
  SemiCircleGauge,
} from '../components/ui/GlassMetrics';
import { toBengaliNumber } from '../utils/bengaliUtils';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    language,
    institution,
    academicSessions,
    designationPermissions,
  } = useAppStore();
  const currentSession =
    academicSessions?.find((s) => s.isDefault)?.name ||
    academicSessions?.[0]?.name ||
    String(new Date().getFullYear());
  const { activeRole, currentUser, isAuthenticated } = useAuthStore();
  const isBn = language === 'bn';

  const analytics = useSchoolGlassAnalytics();

  const [replayKey, setReplayKey] = useState(0);
  const [barRange, setBarRange] = useState<'3m' | '6m'>('6m');
  const [heatmapMode, setHeatmapMode] = useState<'weekly' | 'monthly'>('monthly');
  const [showMatrix, setShowMatrix] = useState(false);

  useEffect(() => {
    const onReplay = () => setReplayKey((k) => k + 1);
    window.addEventListener('biddagriha:replay-intro', onReplay);
    return () => window.removeEventListener('biddagriha:replay-intro', onReplay);
  }, []);

  const hasAccess = (path: string): boolean => {
    if (!isAuthenticated || !activeRole) return false;
    if (activeRole === 'super_admin') return true;
    if (
      activeRole === 'teacher' &&
      (path.startsWith('/hr') ||
        path.startsWith('/committee') ||
        path.startsWith('/reports') ||
        path.startsWith('/testimonial') ||
        path.startsWith('/activities') ||
        path.startsWith('/communication') ||
        path.startsWith('/analytics') ||
        path.startsWith('/directory') ||
        path.startsWith('/activity-log'))
    ) {
      return false;
    }

    let activeModules: string[] | undefined = currentUser?.allowedModules;
    if (!activeModules && currentUser?.designationId) {
      const dp = designationPermissions?.find(
        (p) => p.designationId === currentUser.designationId
      );
      if (dp) activeModules = dp.allowedModules;
    }

    let requiredModuleId = '';
    if (path.startsWith('/students')) requiredModuleId = 'students';
    else if (path.startsWith('/academic')) requiredModuleId = 'academic';
    else if (path.startsWith('/exam')) requiredModuleId = 'examination';
    else if (path.startsWith('/testimonial')) requiredModuleId = 'testimonial';
    else if (path.startsWith('/hr')) requiredModuleId = 'hr';
    else if (path.startsWith('/committee')) requiredModuleId = 'committee';
    else if (path.startsWith('/finance')) requiredModuleId = 'finance';
    else if (path.startsWith('/communication')) requiredModuleId = 'communication';
    else if (path.startsWith('/reports')) requiredModuleId = 'reports';
    else if (path.startsWith('/institution')) requiredModuleId = 'institution';
    else if (path.startsWith('/website')) requiredModuleId = 'website';
    else if (path.startsWith('/system')) requiredModuleId = 'system';
    else if (path.startsWith('/activities')) requiredModuleId = 'activities';
    else if (path.startsWith('/support')) requiredModuleId = 'support';
    else if (path === '/') requiredModuleId = 'dashboard';

    if (activeModules && requiredModuleId) {
      return activeModules.includes(requiredModuleId);
    }
    return true;
  };

  // Dynamic Greeting & Calendar Header
  const now = new Date();
  const hour = now.getHours();
  const greetingText = isBn
    ? hour < 12
      ? 'শুভ সকাল'
      : hour < 17
      ? 'শুভ অপরাহ্ণ'
      : 'শুভ সন্ধ্যা'
    : hour < 12
    ? 'Good morning'
    : hour < 17
    ? 'Good afternoon'
    : 'Good evening';

  const displayUserName = currentUser?.name || currentUser?.username || (isBn ? 'অ্যাডমিন' : 'Admin');
  const schoolTitle = isBn
    ? institution?.nameBn || institution?.name || 'বিদ্যাগৃহ'
    : institution?.name || institution?.nameBn || 'Biddagriha';

  const dayNum = now.getDate();
  const weekdayLabel = now.toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { weekday: 'long' });
  const monthYearLabel = now.toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Compact Mini Calendar Matrix (current month)
  const miniCalendarCells = useMemo(() => {
    const y = now.getFullYear();
    const m = now.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();
    const arr: (number | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= totalDays; d++) arr.push(d);
    return arr.slice(0, 35);
  }, []);

  // Chart datasets
  const barChartData = useMemo(() => {
    const source = analytics.hasFinanceBars
      ? analytics.monthBuckets
      : analytics.classStackedBars;
    return barRange === '3m' ? source.slice(-3) : source;
  }, [analytics.hasFinanceBars, analytics.monthBuckets, analytics.classStackedBars, barRange]);

  const donutSlices = useMemo(() => {
    if (analytics.totalCollectedAllTime > 0 || analytics.totalPendingDues > 0) {
      return [
        {
          id: 'collected',
          label: isBn ? 'আদায়কৃত' : 'Collected',
          value: analytics.totalCollectedAllTime,
          color: 'var(--glass-accent, #E56B4E)',
        },
        {
          id: 'dues',
          label: isBn ? 'বকেয়া' : 'Pending Dues',
          value: analytics.totalPendingDues,
          color: '#1C1917',
        },
      ];
    }
    return [
      {
        id: 'boys',
        label: isBn ? 'ছাত্র' : 'Boys',
        value: analytics.maleCount,
        color: '#1C1917',
      },
      {
        id: 'girls',
        label: isBn ? 'ছাত্রী' : 'Girls',
        value: analytics.femaleCount,
        color: 'var(--glass-accent, #E56B4E)',
      },
      {
        id: 'stipend',
        label: isBn ? 'উপবৃত্তি' : 'Stipend',
        value: analytics.stipendCount,
        color: '#0D9488',
      },
    ];
  }, [
    analytics.totalCollectedAllTime,
    analytics.totalPendingDues,
    analytics.maleCount,
    analytics.femaleCount,
    analytics.stipendCount,
    isBn,
  ]);

  const quickActions = useMemo(
    () =>
      [
        {
          id: 'admissions',
          title: isBn ? 'ভর্তি ও শিক্ষার্থী' : 'Review Admissions',
          sub: isBn ? `${toBengaliNumber(analytics.totalStudents)} সক্রিয়` : `${analytics.totalStudents} active`,
          path: '/students/admission',
          icon: UserPlus,
        },
        {
          id: 'fees',
          title: isBn ? 'ফি আদায়' : 'Collect Fees',
          sub: isBn ? 'বেতন ও রসিদ' : 'Receipts & dues',
          path: '/finance?tab=fees',
          icon: Wallet,
        },
        {
          id: 'notice',
          title: isBn ? 'নোটিশ ও বার্তা' : 'Post Notice',
          sub: isBn ? `${toBengaliNumber(analytics.notices.length)}টি নোটিশ` : `${analytics.notices.length} notices`,
          path: '/inbox',
          icon: Megaphone,
        },
        {
          id: 'admit',
          title: isBn ? 'প্রবেশপত্র' : 'Admit Cards',
          sub: isBn ? 'পরীক্ষা কেন্দ্র' : 'Exam desk',
          path: '/exam?tab=admit',
          icon: FileCheck,
        },
        {
          id: 'report',
          title: isBn ? 'বিশ্লেষণ রিপোর্ট' : 'Download Report',
          sub: isBn ? 'একাডেমিক ও অর্থ' : 'Analytics PDF',
          path: '/analytics',
          icon: Download,
        },
      ].filter((a) => hasAccess(a.path)),
    [analytics.totalStudents, analytics.notices.length, isBn]
  );

  const heatmapSubset =
    heatmapMode === 'weekly' ? analytics.heatmapCells.slice(-7) : analytics.heatmapCells;
  const activeHeatDays = heatmapSubset.filter((c) => c.ratio > 0).length;

  const overallHeroPct =
    analytics.attendanceRateToday > 0
      ? analytics.attendanceRateToday
      : analytics.passRatePct > 0
      ? analytics.passRatePct
      : analytics.totalStudents > 0
      ? 100
      : 0;

  const fmt = (n: number) => (isBn ? toBengaliNumber(n) : n.toLocaleString('en-US'));
  const assessedPct =
    analytics.pipelineStages.find((p) => p.id === 'exam_marks')?.pct || 0;

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-slate-100 tracking-tight">
            {greetingText}, {displayUserName}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#1C1917] dark:text-slate-200">{schoolTitle}</span>
            {institution?.eiin && (
              <span>• EIIN: {isBn ? toBengaliNumber(institution.eiin) : institution.eiin}</span>
            )}
            <span>• {weekdayLabel}, {monthYearLabel}</span>
            <span>
              • {isBn ? `${fmt(analytics.notices.length)}টি নোটিশ` : `${analytics.notices.length} notices`}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/activity-log')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/65 dark:bg-slate-800/70 border border-white/80 dark:border-slate-700 text-[#1C1917] dark:text-slate-100 hover:bg-white cursor-pointer transition-all"
          >
            <Activity className="w-3.5 h-3.5 text-[var(--glass-accent)]" />
            {isBn ? 'অ্যাক্টিভিটি লগ' : 'Activity log'}
          </button>
          {hasAccess('/students/admission') && (
            <button
              type="button"
              onClick={() => navigate('/students/admission')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1C1917] text-white hover:opacity-90 shadow-md cursor-pointer transition-all active:scale-97"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {isBn ? '+ শিক্ষার্থী ভর্তি' : '+ Admit Student'}
            </button>
          )}
        </div>
      </div>

      {/* Row 1: 65% / 35% Split (Hero Accent Card + Today's Schedule & Mini Calendar) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <GlassBentoCard
          index={0}
          replayKey={replayKey}
          accentHighlight
          className="lg:col-span-8 p-5 sm:p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
        >
          <div className="space-y-3.5 flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isBn
                  ? `শিক্ষাবর্ষ ${toBengaliNumber(currentSession || '2026')} • পোর্টাল সক্রিয়`
                  : `Session ${currentSession || '2026'} • School Portal Active`}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight">
              {isBn ? (
                <>
                  আপনার শিক্ষা প্রতিষ্ঠানের কার্যক্রম{' '}
                  <span className="font-editorial-serif font-normal text-2xl sm:text-3xl">
                    একত্রিত ও গতিশীল
                  </span>{' '}
                  রাখুন
                </>
              ) : (
                <>
                  Manage every academic record in one{' '}
                  <span className="font-editorial-serif font-normal text-2xl sm:text-3xl">
                    unified
                  </span>{' '}
                  campus hub
                </>
              )}
            </h2>

            <p className="text-xs text-white/85 max-w-xl leading-relaxed">
              {isBn
                ? 'শিক্ষার্থী ভর্তি, দৈনিক হাজিরা, শ্রেণি রুটিন, প্রবেশপত্র ও ফলাফল রিয়েল-টাইমে সিঙ্ক হচ্ছে।'
                : 'Admissions, attendance, class routines, admit cards, and exam results are synced live.'}
            </p>

            {/* 3 Inline Summary Stats */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <div>
                <div className="text-white/75 text-[10.5px]">{isBn ? 'সক্রিয় শ্রেণি' : 'Active Classes'}</div>
                <div className="font-bold text-sm tabular-nums">{fmt(analytics.totalClasses)}</div>
              </div>
              <div className="h-6 w-px bg-white/25" />
              <div>
                <div className="text-white/75 text-[10.5px]">{isBn ? 'শিক্ষক ও স্টাফ' : 'Active Staff'}</div>
                <div className="font-bold text-sm tabular-nums">{fmt(analytics.activeStaffCount)}</div>
              </div>
              <div className="h-6 w-px bg-white/25" />
              <div>
                <div className="text-white/75 text-[10.5px]">{isBn ? 'আজকের হাজিরা' : 'Today Attendance'}</div>
                <div className="font-bold text-sm tabular-nums">{fmt(analytics.attendanceRateToday)}%</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate('/schedule')}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-white text-[#1C1917] hover:bg-white/90 shadow-sm cursor-pointer transition-all"
              >
                {isBn ? 'ক্লাস রুটিন দেখুন' : 'View Routine'}
              </button>
              {hasAccess('/students/admission') && (
                <button
                  type="button"
                  onClick={() => navigate('/students/admission')}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white/20 hover:bg-white/30 text-white border border-white/35 cursor-pointer transition-all"
                >
                  {isBn ? '+ নতুন ভর্তি' : '+ Add Student'}
                </button>
              )}
            </div>
          </div>

          <div className="self-center shrink-0">
            <CircularProgressRing
              percentage={overallHeroPct}
              size={124}
              strokeWidth={11}
              isBn={isBn}
              replayKey={replayKey}
              sublabel={isBn ? 'সক্রিয় সূচক' : 'Pulse'}
            />
          </div>
        </GlassBentoCard>

        {/* Right: Today's Schedule & Mini Calendar */}
        <GlassBentoCard index={1} replayKey={replayKey} className="lg:col-span-4 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold text-[#1C1917] dark:text-slate-100 tabular-nums leading-none">
                {isBn ? toBengaliNumber(dayNum) : dayNum}
              </span>
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
                  {weekdayLabel}
                </div>
                <div className="text-[10.5px] text-slate-500">{monthYearLabel}</div>
              </div>
            </div>
            <Link
              to="/schedule"
              className="text-[11px] font-semibold text-[var(--glass-accent)] hover:underline"
            >
              {isBn ? 'পূর্ণ ক্যালেন্ডার →' : 'Calendar →'}
            </Link>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
            {(isBn ? ['র', 'সো', 'ম', 'বু', 'বৃ', 'শু', 'শ'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map(
              (d, i) => (
                <div key={i} className="font-bold text-slate-400 py-0.5">
                  {d}
                </div>
              )
            )}
            {miniCalendarCells.map((d, idx) => {
              const isToday = d === dayNum;
              return (
                <div
                  key={idx}
                  className={`h-6 flex items-center justify-center rounded-full tabular-nums font-medium ${
                    d === null
                      ? ''
                      : isToday
                      ? 'bg-[var(--glass-accent)] text-white font-bold shadow-xs'
                      : 'text-[#1C1917] dark:text-slate-200 hover:bg-white/60'
                  }`}
                >
                  {d === null ? '' : isBn ? toBengaliNumber(d) : d}
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 pt-1 border-t border-white/50 dark:border-slate-700/60">
            {analytics.upcomingSchedule.slice(0, 2).map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/55 dark:bg-slate-800/55 text-[11px]"
              >
                <span className="font-semibold text-[#1C1917] dark:text-slate-100 truncate">
                  {ev.title}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] font-semibold text-[10px] shrink-0">
                  {ev.time}
                </span>
              </div>
            ))}
            {analytics.upcomingSchedule.length === 0 && (
              <div className="text-[11px] text-slate-500 text-center py-1">
                {isBn ? 'আজ নির্ধারিত কোনো পরীক্ষা বা ইভেন্ট নেই' : 'No upcoming exams or events'}
              </div>
            )}
          </div>
        </GlassBentoCard>
      </div>

      {/* Row 2: 4-Column KPI Grid (3rd card highlighted with warm accent gradient) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassBentoCard index={2} replayKey={replayKey} className="p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              {isBn ? `${fmt(analytics.femalePct)}% ছাত্রী` : `${analytics.femalePct}% girls`}
            </span>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#1C1917] dark:text-slate-100">
              <OdometerNumber value={analytics.totalStudents} isBn={isBn} replayKey={replayKey} />
            </div>
            <div className="text-xs font-bold text-[#1C1917] dark:text-slate-200 mt-0.5">
              {isBn ? 'মোট সক্রিয় শিক্ষার্থী' : 'Total Active Students'}
            </div>
            <div className="text-[11px] text-slate-500">
              {isBn
                ? `${fmt(analytics.totalClasses)} শ্রেণি • ${fmt(analytics.totalSections)} শাখা`
                : `${analytics.totalClasses} classes • ${analytics.totalSections} sections`}
            </div>
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={3} replayKey={replayKey} className="p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-[#1C1917]/10 dark:bg-white/10 text-[#1C1917] dark:text-slate-100 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              {isBn ? `${fmt(analytics.attendanceRateToday)}% হার` : `${analytics.attendanceRateToday}% rate`}
            </span>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#1C1917] dark:text-slate-100">
              <OdometerNumber
                value={analytics.presentTodayCount > 0 ? analytics.presentTodayCount : analytics.totalClasses}
                isBn={isBn}
                replayKey={replayKey}
              />
            </div>
            <div className="text-xs font-bold text-[#1C1917] dark:text-slate-200 mt-0.5">
              {analytics.presentTodayCount > 0
                ? isBn
                  ? 'আজ উপস্থিত শিক্ষার্থী'
                  : 'Present Today'
                : isBn
                ? 'সক্রিয় শ্রেণিসমূহ'
                : 'Active Classes'}
            </div>
            <div className="text-[11px] text-slate-500">
              {isBn
                ? `হাজিরা রেকর্ড: ${fmt(analytics.todayAttendanceTotal)} জন`
                : `Attendance logs: ${analytics.todayAttendanceTotal}`}
            </div>
          </div>
        </GlassBentoCard>

        <GlassBentoCard
          index={4}
          replayKey={replayKey}
          accentHighlight
          className="p-4 text-white flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-white/20 text-white flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-white/20 text-white">
              {isBn ? `${fmt(analytics.targetAchievementPct)}% লক্ষ্য` : `${analytics.targetAchievementPct}% goal`}
            </span>
          </div>
          <div>
            <div className="text-2xl font-bold">
              <OdometerNumber
                value={analytics.monthlyFeeCollection}
                prefix="৳"
                isBn={isBn}
                replayKey={replayKey}
              />
            </div>
            <div className="text-xs font-bold mt-0.5">
              {isBn ? 'চলতি মাসে ফি আদায়' : 'Monthly Fee Collection'}
            </div>
            <div className="text-[11px] text-white/80">
              {isBn
                ? `বকেয়া: ৳${fmt(analytics.totalPendingDues)}`
                : `Pending dues: ৳${analytics.totalPendingDues.toLocaleString('en-US')}`}
            </div>
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={5} replayKey={replayKey} className="p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300">
              {isBn ? `${fmt(analytics.examTermsCount)} টার্ম` : `${analytics.examTermsCount} terms`}
            </span>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#1C1917] dark:text-slate-100">
              <OdometerNumber value={analytics.passRatePct} suffix="%" isBn={isBn} replayKey={replayKey} />
            </div>
            <div className="text-xs font-bold text-[#1C1917] dark:text-slate-200 mt-0.5">
              {isBn ? 'পরীক্ষায় পাশের হার' : 'Overall Pass Rate'}
            </div>
            <div className="text-[11px] text-slate-500">
              {isBn
                ? `মোট নম্বর এন্ট্রি: ${fmt(analytics.examRecordsCount)}`
                : `Result records: ${analytics.examRecordsCount}`}
            </div>
          </div>
        </GlassBentoCard>
      </div>

      {/* Row 3: Quick Actions Strip (5 Horizontal Glass Pills) */}
      {quickActions.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickActions.map((act, idx) => {
            const Icon = act.icon;
            return (
              <GlassBentoCard
                key={act.id}
                index={6 + idx}
                replayKey={replayKey}
                className="p-3 hover:translate-y-[-2px] transition-transform"
              >
                <button
                  type="button"
                  onClick={() => navigate(act.path)}
                  className="w-full flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 truncate">
                      {act.title}
                    </div>
                    <div className="text-[10.5px] text-slate-500 truncate">{act.sub}</div>
                  </div>
                </button>
              </GlassBentoCard>
            );
          })}
        </div>
      )}

      {/* Row 4: 65% / 35% Split (Stacked Bar Chart + Donut Breakdown) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <GlassBentoCard index={11} replayKey={replayKey} className="lg:col-span-8 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                {analytics.hasFinanceBars
                  ? isBn
                    ? 'মাসভিত্তিক ফি ও ব্যয় চিত্র'
                    : 'Fee Collection & Expenses'
                  : isBn
                  ? 'শ্রেণিভিত্তিক ছাত্র-ছাত্রী বিন্যাস'
                  : 'Enrollment by Class'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {analytics.hasFinanceBars
                  ? isBn
                    ? 'চারকোল = আদায়, কোরাল = ব্যয়'
                    : 'Charcoal = Income, Accent = Expense'
                  : isBn
                  ? 'চারকোল = ছাত্র, কোরাল = ছাত্রী'
                  : 'Charcoal = Boys, Accent = Girls'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-white/60 dark:bg-slate-800/60 p-0.5 rounded-full border border-white/80 dark:border-slate-700 text-[11px]">
                <button
                  type="button"
                  onClick={() => setBarRange('3m')}
                  className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                    barRange === '3m' ? 'bg-[#1C1917] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isBn ? '৩ মাস' : '3 months'}
                </button>
                <button
                  type="button"
                  onClick={() => setBarRange('6m')}
                  className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                    barRange === '6m' ? 'bg-[#1C1917] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isBn ? '৬ মাস' : '6 months'}
                </button>
              </div>
              {hasAccess('/finance') && (
                <button
                  type="button"
                  onClick={() => navigate('/finance?tab=fees')}
                  className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#1C1917] text-white hover:opacity-90 cursor-pointer"
                >
                  {isBn ? '+ পেমেন্ট' : '+ Record Payment'}
                </button>
              )}
            </div>
          </div>

          <GlassStackedBarChart data={barChartData} isBn={isBn} replayKey={replayKey} height={175} />
        </GlassBentoCard>

        <GlassBentoCard index={12} replayKey={replayKey} className="lg:col-span-4 p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {analytics.totalCollectedAllTime > 0 || analytics.totalPendingDues > 0
                ? isBn
                  ? 'আদায় ও বকেয়া বিভাজন'
                  : 'Collection vs Dues'
                : isBn
                ? 'শিক্ষার্থী ও উপবৃত্তি বিভাজন'
                : 'Student & Stipend Split'}
            </h3>
            <p className="text-[11px] text-slate-500">
              {isBn ? 'সর্বশেষ ডাটাবেজ অনুসারে' : 'Live institution breakdown'}
            </p>
          </div>

          <div className="flex justify-center">
            <GlassDonutChart
              slices={donutSlices}
              centerValue={
                analytics.totalCollectedAllTime > 0
                  ? `৳${fmt(analytics.totalCollectedAllTime)}`
                  : fmt(analytics.totalStudents)
              }
              centerSublabel={analytics.totalCollectedAllTime > 0 ? (isBn ? 'মোট আদায়' : 'Collected') : isBn ? 'শিক্ষার্থী' : 'Students'}
              size={140}
              replayKey={replayKey}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {donutSlices.map((sl) => (
              <div key={sl.id} className="flex items-center gap-1.5 text-[11px]">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: sl.color }} />
                <span className="text-slate-600 dark:text-slate-300 truncate">{sl.label}:</span>
                <span className="font-bold tabular-nums text-[#1C1917] dark:text-slate-100">
                  {fmt(sl.value)}
                </span>
              </div>
            ))}
          </div>
        </GlassBentoCard>
      </div>

      {/* Row 5: 3-Column Bento Row (Staff Pulse + Academic Hours Gauge + Performance Rings) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassBentoCard index={13} replayKey={replayKey} className="p-4 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {isBn ? 'শিক্ষক ও স্টাফ স্ট্যাটাস' : 'Teacher & Staff Pulse'}
            </h3>
            {hasAccess('/directory') && (
              <Link
                to="/directory"
                className="text-[11px] font-semibold text-[var(--glass-accent)] hover:underline"
              >
                {isBn ? 'সকল স্টাফ →' : 'View all →'}
              </Link>
            )}
          </div>

          <div className="space-y-2">
            {analytics.staffPulse.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                {isBn ? 'কোনো শিক্ষক বা স্টাফ তালিকাভুক্ত নেই।' : 'No teachers/staff added yet.'}
              </div>
            ) : (
              analytics.staffPulse.slice(0, 4).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/55 dark:bg-slate-800/55"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center text-[11px] font-bold shrink-0">
                      {(member.nameBn || member.name || 'T').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 truncate">
                        {isBn ? member.nameBn || member.name : member.name}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {isBn ? member.designationBn || member.designation : member.designation}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      member.pulseStatus === 'leave'
                        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        : member.pulseStatus === 'in_class'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-900/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {member.pulseStatus === 'leave'
                      ? isBn
                        ? 'ছুটিতে'
                        : 'On Leave'
                      : member.pulseStatus === 'in_class'
                      ? isBn
                        ? 'ক্লাসে'
                        : 'In Class'
                      : isBn
                      ? 'উপলব্ধ'
                      : 'Available'}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={14} replayKey={replayKey} className="p-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {isBn ? 'দৈনিক একাডেমিক ঘণ্টা' : 'Daily Academic Hours'}
            </h3>
            <p className="text-[11px] text-slate-500">
              {isBn ? 'ক্লাস রুটিন ও পিরিয়ড অনুযায়ী' : 'Based on configured routine periods'}
            </p>
          </div>

          <SemiCircleGauge
            valueLabel={isBn ? `${toBengaliNumber(analytics.totalAcademicHours)} ঘ.` : `${analytics.totalAcademicHours} hrs`}
            subLabel={isBn ? 'দৈনিক পাঠদান' : 'Daily Instruction'}
            percentage={Math.min(100, Math.round((analytics.totalAcademicHours / 8) * 100))}
            replayKey={replayKey}
          />

          <div className="space-y-1.5 text-[11px] pt-2 border-t border-white/50 dark:border-slate-700/60">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">{isBn ? 'মোট পিরিয়ড সংখ্যা' : 'Configured Periods'}</span>
              <span className="font-bold tabular-nums">{fmt(analytics.periodsCount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">{isBn ? 'রুটিন স্লট' : 'Routine Slots'}</span>
              <span className="font-bold tabular-nums">{fmt(analytics.dailyRoutineSlotsCount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">{isBn ? 'সিলেবাস সংখ্যা' : 'Active Syllabi'}</span>
              <span className="font-bold tabular-nums">{fmt(analytics.syllabiCount)}</span>
            </div>
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={15} replayKey={replayKey} className="p-4 flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {isBn ? 'একাডেমিক পারফরম্যান্স রিং' : 'Academic Performance'}
            </h3>
            <p className="text-[11px] text-slate-500">
              {isBn ? 'হাজিরা, মূল্যায়ন ও পাশের হার' : 'Attendance, assessment, and pass rate'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 py-2">
            {[
              { label: isBn ? 'হাজিরা' : 'Attendance', pct: analytics.attendanceRateToday, color: 'var(--glass-accent, #E56B4E)' },
              { label: isBn ? 'মূল্যায়ন' : 'Assessed', pct: assessedPct, color: '#1C1917' },
              { label: isBn ? 'পাশ' : 'Pass Rate', pct: analytics.passRatePct, color: '#10B981' },
            ].map((ring) => (
              <div key={ring.label} className="flex flex-col items-center gap-1.5">
                <CircularProgressRing
                  percentage={ring.pct}
                  size={74}
                  strokeWidth={7}
                  trackColor="rgba(28, 25, 23, 0.1)"
                  progressColor={ring.color}
                  textColorClass="text-[#1C1917] dark:text-slate-100"
                  isBn={isBn}
                  replayKey={replayKey}
                />
                <span className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 text-center">
                  {ring.label}
                </span>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-slate-500 text-center">
            {isBn
              ? `উপবৃত্তি ও বৃত্তিপ্রাপ্ত: ${fmt(analytics.stipendCount + analytics.scholarshipCount)} জন`
              : `Stipend & Scholarship: ${analytics.stipendCount + analytics.scholarshipCount} students`}
          </div>
        </GlassBentoCard>
      </div>

      {/* Row 6: 3-Column Activity & Target Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassBentoCard index={16} replayKey={replayKey} className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                {isBn ? 'হাজিরা হিটম্যাপ' : 'Attendance Heatmap'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isBn ? `${fmt(activeHeatDays)} দিনে হাজিরা রেকর্ড` : `${activeHeatDays} days recorded`}
              </p>
            </div>
            <div className="flex items-center bg-white/60 dark:bg-slate-800/60 p-0.5 rounded-full text-[10.5px]">
              {(['weekly', 'monthly'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setHeatmapMode(m)}
                  className={`px-2 py-0.5 rounded-full font-semibold cursor-pointer ${
                    heatmapMode === m ? 'bg-[#1C1917] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m === 'weekly' ? (isBn ? '৭ দিন' : 'Weekly') : isBn ? '২৮ দিন' : 'Monthly'}
                </button>
              ))}
            </div>
          </div>
          <AttendanceHeatmapGrid cells={heatmapSubset} />
        </GlassBentoCard>

        <div className="space-y-4 flex flex-col justify-between">
          <GlassBentoCard index={17} replayKey={replayKey} className="p-4 space-y-2 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--glass-accent)]">
                {isBn ? 'পরবর্তী সময়সূচি (UP NEXT)' : 'UP NEXT'}
              </span>
              <Clock className="w-4 h-4 text-slate-400" />
            </div>
            {analytics.upcomingSchedule[0] ? (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 truncate">
                    {analytics.upcomingSchedule[0].title}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {analytics.upcomingSchedule[0].date} • {analytics.upcomingSchedule[0].time}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/schedule')}
                  className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--glass-accent)] text-white cursor-pointer shrink-0"
                >
                  {isBn ? 'দেখুন' : 'View'}
                </button>
              </div>
            ) : (
              <div className="text-xs text-slate-500">
                {isBn ? 'নতুন ক্লাস বা পরীক্ষা যোগ করতে রুটিনে যান।' : 'Open schedule to add exams or events.'}
              </div>
            )}
          </GlassBentoCard>

          <GlassBentoCard index={18} replayKey={replayKey} darkHighlight className="p-4 text-white space-y-2 flex-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-[var(--glass-accent-from)]" />
                <span>{isBn ? 'পোর্টাল সিঙ্ক স্ট্যাটাস' : 'Portal Sync & Security'}</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                {isBn ? 'সুরক্ষিত' : 'Protected'}
              </span>
            </div>
            <p className="text-[11px] text-white/75">
              {isBn
                ? `অফলাইন-ফার্স্ট ডাটাবেজ সক্রিয় • কিউতে ${fmt(analytics.messageQueue.length)}টি বার্তা`
                : `Offline-first DB active • ${analytics.messageQueue.length} queued SMS records`}
            </p>
            <button
              type="button"
              onClick={() => navigate('/settings/appearance')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-white hover:underline cursor-pointer"
            >
              {isBn ? 'অ্যাপিয়ারেন্স ও গ্লাস কাস্টমাইজ করুন' : 'Customize Glass Theme'} <ArrowRight className="w-3 h-3" />
            </button>
          </GlassBentoCard>
        </div>

        <GlassBentoCard index={19} replayKey={replayKey} className="p-4 flex flex-col items-center justify-between gap-3">
          <div className="w-full flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {isBn ? 'ফি আদায়ের লক্ষ্যমাত্রা' : 'Monthly Fee Target'}
            </h3>
            <Calendar className="w-4 h-4 text-slate-400" />
          </div>

          <CircularProgressRing
            percentage={analytics.targetAchievementPct}
            size={104}
            strokeWidth={10}
            trackColor="rgba(28, 25, 23, 0.1)"
            progressColor="var(--glass-accent, #E56B4E)"
            textColorClass="text-[#1C1917] dark:text-slate-100"
            isBn={isBn}
            replayKey={replayKey}
          />

          <div className="w-full grid grid-cols-3 gap-2 pt-2 border-t border-white/50 dark:border-slate-700/60 text-center">
            <div>
              <div className="text-[10px] text-slate-500">{isBn ? 'আদায়' : 'Collected'}</div>
              <div className="text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                ৳{fmt(analytics.totalCollectedAllTime)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">{isBn ? 'বকেয়া' : 'Pending'}</div>
              <div className="text-xs font-bold tabular-nums text-[var(--glass-accent)]">
                ৳{fmt(analytics.totalPendingDues)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">{isBn ? 'লক্ষ্য' : 'Target'}</div>
              <div className="text-xs font-bold tabular-nums text-[#1C1917] dark:text-slate-100">
                ৳{fmt(analytics.totalTargetFees)}
              </div>
            </div>
          </div>
        </GlassBentoCard>
      </div>

      {/* Row 7: 2-Column Feed Row (Latest Notices & Campus Media + Live Notifications) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <GlassBentoCard index={20} replayKey={replayKey} className="lg:col-span-7 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {isBn ? 'সর্বশেষ নোটিশ ও ক্যাম্পাস আপডেট' : 'Latest Notices & Campus Media'}
            </h3>
            <Link
              to="/inbox"
              className="text-[11px] font-semibold text-[var(--glass-accent)] hover:underline"
            >
              {isBn ? 'সব দেখুন →' : 'Open Inbox →'}
            </Link>
          </div>

          {analytics.notices.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              {isBn ? 'এখনো কোনো নোটিশ প্রকাশ করা হয়নি।' : 'No notices published yet.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div
                onClick={() => navigate('/inbox')}
                className="p-3.5 rounded-2xl bg-gradient-to-r from-[#1C1917] to-[#292524] text-white cursor-pointer hover:opacity-95 transition-opacity"
              >
                <div className="flex items-center justify-between gap-2 text-[10.5px] text-white/70">
                  <span>{isBn ? 'প্রধান নোটিশ' : 'FEATURED NOTICE'}</span>
                  <span>{analytics.notices[0].publishDate}</span>
                </div>
                <div className="text-sm font-bold mt-1">
                  {isBn
                    ? analytics.notices[0].titleBn || analytics.notices[0].titleEn
                    : analytics.notices[0].titleEn || analytics.notices[0].titleBn}
                </div>
                {(analytics.notices[0].summaryBn || analytics.notices[0].bodyBn) && (
                  <p className="text-xs text-white/80 mt-1 line-clamp-2">
                    {analytics.notices[0].summaryBn || analytics.notices[0].bodyBn}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analytics.notices.slice(1, 5).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => navigate('/inbox')}
                    className="p-2.5 rounded-xl bg-white/55 dark:bg-slate-800/55 border border-white/75 dark:border-slate-700 cursor-pointer hover:bg-white/80"
                  >
                    <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 truncate">
                      {isBn ? n.titleBn || n.titleEn : n.titleEn || n.titleBn}
                    </div>
                    <div className="text-[10.5px] text-slate-500 mt-0.5">{n.publishDate}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </GlassBentoCard>

        <GlassBentoCard index={21} replayKey={replayKey} className="lg:col-span-5 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-[var(--glass-accent)]" />
              <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                {isBn ? 'লাইভ নোটিফিকেশন ফিড' : 'Live Notifications'}
              </h3>
            </div>
            <Link
              to="/activity-log"
              className="text-[11px] font-semibold text-[var(--glass-accent)] hover:underline"
            >
              {isBn ? 'বিস্তারিত →' : 'All →'}
            </Link>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {analytics.combinedFeed.slice(0, 6).map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(item.link)}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/55 dark:bg-slate-800/55 hover:bg-white/80 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center text-[10px] font-bold shrink-0">
                  {item.avatarText}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11.5px] font-semibold text-[#1C1917] dark:text-slate-100 truncate">
                    {item.title}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{item.body || item.timeLabel}</div>
                </div>
              </div>
            ))}
          </div>
        </GlassBentoCard>
      </div>

      {/* Row 8: 3-Column Bottom Summary Row (Pipeline + Top Performing Classes + Live Activity Log) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassBentoCard index={22} replayKey={replayKey} className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? 'ভর্তি ও পরীক্ষা পাইপলাইন' : 'Academic Pipeline'}
          </h3>
          <div className="space-y-2.5">
            {analytics.pipelineStages.map((stage) => (
              <div key={stage.id} className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">{stage.label}</span>
                  <span className="tabular-nums text-[#1C1917] dark:text-slate-100">
                    {fmt(stage.count)} ({fmt(stage.pct)}%)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${stage.pct}%`,
                      background:
                        'linear-gradient(90deg, var(--glass-accent-from, #EE7F5C), var(--glass-accent-to, #D95B3E))',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={23} replayKey={replayKey} className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? 'শীর্ষ শ্রেণিসমূহ' : 'Top Performing Classes'}
          </h3>
          <div className="space-y-2">
            {analytics.topClasses.map((cls, idx) => (
              <div
                key={cls.id}
                className="flex items-center justify-between p-2 rounded-xl bg-white/55 dark:bg-slate-800/55"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#1C1917] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    {isBn ? toBengaliNumber(idx + 1) : idx + 1}
                  </span>
                  <span className="text-xs font-bold text-[#1C1917] dark:text-slate-100 truncate">
                    {cls.name}
                  </span>
                </div>
                <span className="text-[11px] font-bold tabular-nums text-[var(--glass-accent)]">
                  {cls.avgPct > 0
                    ? isBn
                      ? `${toBengaliNumber(cls.avgPct)}% গড়`
                      : `${cls.avgPct}% avg`
                    : isBn
                    ? `${toBengaliNumber(cls.studentCount)} জন`
                    : `${cls.studentCount} std`}
                </span>
              </div>
            ))}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={24} replayKey={replayKey} className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {isBn ? 'সাম্প্রতিক অডিট লগ' : 'Live Activity Log'}
            </h3>
            <Link
              to="/activity-log"
              className="text-[11px] font-semibold text-[var(--glass-accent)] hover:underline"
            >
              {isBn ? 'সব দেখুন →' : 'View all →'}
            </Link>
          </div>
          <div className="space-y-2">
            {analytics.combinedFeed.slice(0, 4).map((ev) => (
              <div
                key={ev.id}
                onClick={() => navigate(ev.link)}
                className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white/55 dark:bg-slate-800/55 cursor-pointer hover:bg-white/80"
              >
                <span className="text-[11.5px] font-medium text-[#1C1917] dark:text-slate-100 truncate">
                  {ev.title}
                </span>
                <span className="text-[10px] text-slate-500 shrink-0 tabular-nums">{ev.timeLabel}</span>
              </div>
            ))}
          </div>
        </GlassBentoCard>
      </div>

      {/* Collapsible Class-Section Overview Table */}
      <GlassBentoCard index={25} replayKey={replayKey} className="p-4">
        <button
          type="button"
          onClick={() => setShowMatrix((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-bold text-[#1C1917] dark:text-slate-100 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--glass-accent)]" />
            {isBn
              ? 'শ্রেণি ও শাখাভিত্তিক বিস্তারিত শিক্ষার্থী ম্যাট্রিক্স'
              : 'Detailed Class & Section Student Matrix'}
          </span>
          {showMatrix ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showMatrix && (
          <div className="pt-4">
            <StudentClassOverview />
          </div>
        )}
      </GlassBentoCard>
    </div>
  );
};

export default Dashboard;
