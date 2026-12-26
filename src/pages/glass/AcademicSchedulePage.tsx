import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, Clock, Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSchoolGlassAnalytics } from '../../hooks/useSchoolGlassAnalytics';
import { toBengaliNumber } from '../../utils/bengaliUtils';
import { GlassBentoCard } from '../../components/ui/GlassMetrics';

const AcademicSchedulePage: React.FC = () => {
  const { language, classRoutineConfig, classRoutines, academicClasses } = useAppStore();
  const data = useSchoolGlassAnalytics();
  const isBn = language === 'bn';
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));

  const now = new Date();
  const [selectedDay, setSelectedDay] = useState<number>(now.getDate());
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const firstWeekday = new Date(now.getFullYear(), now.getMonth(), 1).getDay();

  const selectedDateIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    selectedDay
  ).padStart(2, '0')}`;

  const dayEvents = useMemo(() => {
    return data.upcomingSchedule.filter((ev) => ev.date === selectedDateIso);
  }, [data.upcomingSchedule, selectedDateIso]);

  const weekdays = isBn
    ? ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-slate-100 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5" style={{ color: 'var(--glass-accent, #E56B4E)' }} />
            <span>{isBn ? 'ক্লাস রুটিন ও একাডেমিক সময়সূচি' : 'Class Routine & Academic Schedule'}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {now.toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/academic/class-routine"
            className="h-10 sm:h-9 px-4 rounded-full bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isBn ? '+ রুটিন / ইভেন্ট ব্যবস্থাপনা' : '+ Manage Routine'}</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Monthly Calendar */}
        <GlassBentoCard index={0} className="lg:col-span-7 p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-slate-500">
            {weekdays.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstWeekday }).map((_, idx) => (
              <div key={`empty_${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
                day
              ).padStart(2, '0')}`;
              const hasEvents = data.upcomingSchedule.some((e) => e.date === iso);
              const isSelected = day === selectedDay;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1C1917] text-white shadow-md scale-[1.03]'
                      : 'bg-white/55 dark:bg-slate-800/70 hover:bg-white text-[#1C1917] dark:text-slate-100 border border-white/60'
                  }`}
                >
                  <span className="tabular-nums">{fmt(day)}</span>
                  {hasEvents && (
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-0.5"
                      style={{
                        backgroundColor: isSelected ? '#EE7F5C' : 'var(--glass-accent, #E56B4E)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </GlassBentoCard>

        {/* Daily Agenda & Class Periods */}
        <GlassBentoCard index={1} className="lg:col-span-5 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/50 pb-2.5">
            <div>
              <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
                {isBn ? `তারিখের সময়সূচি: ${fmt(selectedDateIso)}` : `Agenda: ${selectedDateIso}`}
              </div>
              <div className="text-[11px] text-slate-500">
                {isBn
                  ? `${fmt(classRoutineConfig?.periods?.length || 0)}টি পিরিয়ড • ${fmt((classRoutines || []).length)}টি রুটিন স্লট`
                  : `${classRoutineConfig?.periods?.length || 0} periods configured`}
              </div>
            </div>
          </div>

          {dayEvents.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {isBn ? 'নির্ধারিত পরীক্ষা / ইভেন্ট' : 'Scheduled Exams & Events'}
              </div>
              {dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-xl bg-white/65 dark:bg-slate-800/70 border border-white/70 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#1C1917] dark:text-slate-100">{ev.title}</div>
                    <div className="text-[11px] text-slate-500">{ev.subtitle}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#1C1917] text-white text-[10px] font-semibold">
                    {ev.time}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {isBn ? 'দৈনিক ক্লাস পিরিয়ড সময়সূচি' : 'Daily Class Periods'}
            </div>
            {(classRoutineConfig?.periods || []).map((p) => {
              const slotCount = (classRoutines || []).filter((r) => r.periodId === p.id).length;
              return (
                <div
                  key={p.id}
                  className="p-2.5 rounded-xl bg-white/55 dark:bg-slate-800/60 border border-white/60 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" style={{ color: 'var(--glass-accent, #E56B4E)' }} />
                    <span className="font-bold">
                      {isBn ? `${p.labelBn} পিরিয়ড` : `${p.labelEn} Period`}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({fmt(slotCount)} {isBn ? 'ক্লাস' : 'classes'})
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white/80 text-slate-700">
                    {fmt(p.startTime)}–{fmt(p.endTime)}
                  </span>
                </div>
              );
            })}
            {(academicClasses || []).length > 0 && (
              <Link
                to="/academic/class-routine"
                className="block text-center text-xs font-bold pt-1 hover:underline"
                style={{ color: 'var(--glass-accent, #E56B4E)' }}
              >
                {isBn ? 'পূর্ণাঙ্গ মাস্টার রুটিন ও PDF দেখুন →' : 'Open Full Master Routine →'}
              </Link>
            )}
          </div>
        </GlassBentoCard>
      </div>
    </div>
  );
};

export default AcademicSchedulePage;
