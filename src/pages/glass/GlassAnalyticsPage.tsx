import React, { useState } from 'react';
import { BarChart3, Download, PieChart, TrendingUp, Users, Wallet, CheckCircle2, Award } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSchoolGlassAnalytics } from '../../hooks/useSchoolGlassAnalytics';
import {
  AttendanceHeatmapGrid,
  CircularProgressRing,
  GlassBentoCard,
  GlassDonutChart,
  GlassStackedBarChart,
  OdometerNumber,
  SemiCircleGauge,
} from '../../components/ui/GlassMetrics';
import { toBengaliNumber } from '../../utils/bengaliUtils';
import { exportInstitutionalTablePdf } from '../../utils/institutionalPrintPdf';

const GlassAnalyticsPage: React.FC = () => {
  const { language, institution, staff } = useAppStore();
  const isBn = language === 'bn';
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));
  const data = useSchoolGlassAnalytics();
  const [rangeMode, setRangeMode] = useState<'3m' | '6m'>('6m');

  const chartData = (data.hasFinanceBars ? data.monthBuckets : data.classStackedBars).slice(
    rangeMode === '3m' ? -3 : -6
  );

  const handleDownloadPdf = async () => {
    await exportInstitutionalTablePdf({
      institution,
      staff,
      isBn,
      title: isBn ? 'বিদ্যাগৃহ — অ্যানালিটিক্স ও পারফরম্যান্স রিপোর্ট' : 'Analytics & Institutional Summary Report',
      columns: [
        { header: isBn ? 'শ্রেণি' : 'Class' },
        { header: isBn ? 'সক্রিয় শিক্ষার্থী' : 'Students', align: 'center', width: '110px' },
        { header: isBn ? 'গড় ফলাফল (%)' : 'Avg Score (%)', align: 'center', width: '110px' },
      ],
      rows: data.topClasses.map((c) => [c.name, fmt(c.studentCount), `${fmt(c.avgPct)}%`]),
      filename: `Institutional_Analytics_${data.todayIso}.pdf`,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? 'অ্যানালিটিক্স ও পরিসংখ্যান' : 'Analytics Overview'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isBn
              ? 'শিক্ষার্থী, উপস্থিতি, ফি আদায় ও ফলাফলের লাইভ বিশ্লেষণ'
              : 'Live enrollment, attendance, fee collection, and exam analytics'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="h-10 sm:h-9 px-4 rounded-full bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isBn ? 'রিপোর্ট ডাউনলোড' : 'Download report'}</span>
        </button>
      </div>

      {/* 4 KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <GlassBentoCard index={0} className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center text-[#1C1917]">
              <Users className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700">
              {isBn ? 'সক্রিয়' : 'Active'}
            </span>
          </div>
          <div className="text-2xl font-bold text-[#1C1917] dark:text-slate-100">
            <OdometerNumber value={data.totalStudents} isBn={isBn} />
          </div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? 'মোট শিক্ষার্থী' : 'Total Students'}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={1} className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center text-[#1C1917]">
              <CheckCircle2 className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700">
              {fmt(data.presentTodayCount)} {isBn ? 'উপস্থিত' : 'Present'}
            </span>
          </div>
          <div className="text-2xl font-bold text-[#1C1917] dark:text-slate-100">
            <OdometerNumber value={data.attendanceRateToday} isBn={isBn} suffix="%" />
          </div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? 'আজকের উপস্থিতির হার' : "Today's Attendance Rate"}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={2} accentHighlight className="p-4 space-y-2 text-white">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20">
              {isBn ? 'এই মাস' : 'This Month'}
            </span>
          </div>
          <div className="text-2xl font-bold">
            <OdometerNumber value={data.monthlyFeeCollection} isBn={isBn} prefix="৳" />
          </div>
          <div className="text-xs font-semibold text-white/90">
            {isBn ? 'মাসিক ফি আদায়' : 'Monthly Fee Collection'}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={3} className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center text-[#1C1917]">
              <Award className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700">
              {fmt(data.examRecordsCount)} {isBn ? 'রেকর্ড' : 'Records'}
            </span>
          </div>
          <div className="text-2xl font-bold text-[#1C1917] dark:text-slate-100">
            <OdometerNumber value={data.passRatePct} isBn={isBn} suffix="%" />
          </div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? 'সামগ্রিক পাসের হার' : 'Overall Pass Rate'}
          </div>
        </GlassBentoCard>
      </div>

      {/* Full-Width Stacked Bar Chart */}
      <GlassBentoCard index={4} className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" style={{ color: 'var(--glass-accent, #E56B4E)' }} />
            <h2 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
              {data.hasFinanceBars
                ? isBn
                  ? 'মাসিক ফি আদায় ও ব্যয়ের তুলনা'
                  : 'Monthly Collection & Expense Overview'
                : isBn
                ? 'শ্রেণিভিত্তিক ছাত্র-ছাত্রী বিন্যাস'
                : 'Students by Class Breakdown'}
            </h2>
          </div>
          <div className="inline-flex bg-white/50 dark:bg-slate-800 p-0.5 rounded-full border border-white/60 text-[11px]">
            <button
              type="button"
              onClick={() => setRangeMode('3m')}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                rangeMode === '3m' ? 'bg-[#1C1917] text-white' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {isBn ? '৩ মাস' : '3 months'}
            </button>
            <button
              type="button"
              onClick={() => setRangeMode('6m')}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                rangeMode === '6m' ? 'bg-[#1C1917] text-white' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {isBn ? '৬ মাস' : '6 months'}
            </button>
          </div>
        </div>
        <GlassStackedBarChart data={chartData} isBn={isBn} height={190} />
      </GlassBentoCard>

      {/* 3-Column Mid Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassBentoCard index={5} className="p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1C1917] dark:text-slate-100">
            <PieChart className="w-4 h-4" style={{ color: 'var(--glass-accent, #E56B4E)' }} />
            <span>{isBn ? 'শিক্ষার্থী অনুপাত' : 'Student Composition'}</span>
          </div>
          <div className="flex items-center justify-around gap-3">
            <GlassDonutChart
              slices={[
                { id: 'boys', label: isBn ? 'ছাত্র' : 'Boys', value: data.maleCount, color: '#1C1917' },
                { id: 'girls', label: isBn ? 'ছাত্রী' : 'Girls', value: data.femaleCount, color: 'var(--glass-accent, #E56B4E)' },
              ]}
              centerValue={fmt(data.totalStudents)}
              centerSublabel={isBn ? 'মোট' : 'Total'}
            />
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1C1917]" />
                <span>{isBn ? 'ছাত্র' : 'Boys'}: <strong>{fmt(data.maleCount)}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--glass-accent, #E56B4E)' }} />
                <span>{isBn ? 'ছাত্রী' : 'Girls'}: <strong>{fmt(data.femaleCount)}</strong></span>
              </div>
            </div>
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={6} className="p-4 space-y-3">
          <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? 'ভর্তি ও মূল্যায়ন পাইপলাইন' : 'Academic Pipeline'}
          </div>
          <div className="space-y-2.5">
            {data.pipelineStages.map((st) => (
              <div key={st.id} className="space-y-1 text-[11px]">
                <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{st.label}</span>
                  <span className="tabular-nums">{fmt(st.count)} ({fmt(st.pct)}%)</span>
                </div>
                <div className="h-2 rounded-full bg-black/8 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${st.pct}%`,
                      background: 'linear-gradient(90deg, var(--glass-accent-from, #EE7F5C), var(--glass-accent-to, #D95B3E))',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={7} className="p-4 flex flex-col items-center justify-between text-center gap-2">
          <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 self-start">
            {isBn ? 'মাসিক ফি আদায় লক্ষ্যমাত্রা' : 'Monthly Fee Target'}
          </div>
          <CircularProgressRing
            percentage={data.targetAchievementPct}
            size={104}
            trackColor="rgba(28, 25, 23, 0.1)"
            progressColor="var(--glass-accent, #E56B4E)"
            textColorClass="text-[#1C1917] dark:text-slate-100"
            isBn={isBn}
          />
          <div className="w-full grid grid-cols-3 gap-1 text-[11px] pt-1 border-t border-white/50">
            <div>
              <div className="text-slate-500">{isBn ? 'আদায়' : 'Collected'}</div>
              <div className="font-bold tabular-nums">৳{fmt(data.totalCollectedAllTime)}</div>
            </div>
            <div>
              <div className="text-slate-500">{isBn ? 'বকেয়া' : 'Pending'}</div>
              <div className="font-bold tabular-nums">৳{fmt(data.totalPendingDues)}</div>
            </div>
            <div>
              <div className="text-slate-500">{isBn ? 'মোট' : 'Target'}</div>
              <div className="font-bold tabular-nums">৳{fmt(data.totalTargetFees)}</div>
            </div>
          </div>
        </GlassBentoCard>
      </div>

      {/* 3-Column Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassBentoCard index={8} className="p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1C1917] dark:text-slate-100">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>{isBn ? 'শীর্ষ শ্রেণি ও পারফরম্যান্স' : 'Top Performing Classes'}</span>
          </div>
          <div className="space-y-2">
            {data.topClasses.map((cls, i) => (
              <div key={cls.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-white/45 dark:bg-slate-800/60">
                <span className="font-semibold">
                  {fmt(i + 1)}. {cls.name}
                </span>
                <span className="text-[11px] font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {fmt(cls.studentCount)} {isBn ? 'জন' : 'std'} • {fmt(cls.avgPct)}%
                </span>
              </div>
            ))}
          </div>
        </GlassBentoCard>

        <GlassBentoCard index={9} className="p-4 space-y-3">
          <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? '২৮ দিনের উপস্থিতি হিটম্যাপ' : '28-Day Attendance Heatmap'}
          </div>
          <AttendanceHeatmapGrid cells={data.heatmapCells} />
        </GlassBentoCard>

        <GlassBentoCard index={10} className="p-4 flex flex-col justify-between gap-3">
          <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? 'দৈনিক একাডেমিক ঘণ্টা ও কর্মক্ষমতা' : 'Daily Academic Hours & Metrics'}
          </div>
          <SemiCircleGauge
            valueLabel={isBn ? `${fmt(data.totalAcademicHours)} ঘণ্টা` : `${data.totalAcademicHours} hrs`}
            subLabel={isBn ? `${fmt(data.periodsCount)} পিরিয়ড রুটিন` : `${data.periodsCount} Period Routine`}
            percentage={Math.min(100, Math.round((data.periodsCount / 8) * 100))}
          />
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { label: isBn ? 'উপস্থিতি' : 'Attendance', pct: data.attendanceRateToday },
              { label: isBn ? 'পাসের হার' : 'Pass Rate', pct: data.passRatePct },
              { label: isBn ? 'লক্ষ্য' : 'Target', pct: data.targetAchievementPct },
            ].map((ring) => (
              <div key={ring.label} className="flex flex-col items-center gap-1">
                <CircularProgressRing
                  percentage={ring.pct}
                  size={54}
                  strokeWidth={6}
                  trackColor="rgba(28, 25, 23, 0.1)"
                  progressColor="var(--glass-accent, #E56B4E)"
                  textColorClass="text-[#1C1917] dark:text-slate-100"
                  isBn={isBn}
                />
                <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 text-center">
                  {ring.label}
                </span>
              </div>
            ))}
          </div>
        </GlassBentoCard>
      </div>
    </div>
  );
};

export default GlassAnalyticsPage;
