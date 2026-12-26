import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Bell, CalendarClock, ArrowRight, ShieldCheck, MessageSquare, FileText } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useSchoolGlassAnalytics } from '../../hooks/useSchoolGlassAnalytics';
import { GlassBentoCard } from '../../components/ui/GlassMetrics';
import { toBengaliNumber } from '../../utils/bengaliUtils';

export const ActivityLogPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useAppStore();
  const isBn = language === 'bn';
  const analytics = useSchoolGlassAnalytics();

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'notice' | 'sms' | 'exam' | 'security'>('all');
  const [notifTab, setNotifTab] = useState<'all' | 'mentions' | 'alerts'>('all');

  const filteredActivity = useMemo(() => {
    if (categoryFilter === 'all') return analytics.combinedFeed;
    return analytics.combinedFeed.filter((item) => item.category === categoryFilter);
  }, [analytics.combinedFeed, categoryFilter]);

  const filteredNotifications = useMemo(() => {
    if (notifTab === 'all') return analytics.combinedFeed.slice(0, 6);
    if (notifTab === 'mentions') {
      return analytics.combinedFeed.filter((i) => i.category === 'sms' || i.category === 'notice').slice(0, 6);
    }
    return analytics.combinedFeed.filter((i) => i.category === 'security' || i.category === 'exam').slice(0, 6);
  }, [analytics.combinedFeed, notifTab]);

  const nextSchedule = analytics.upcomingSchedule[0];

  const categoryIcon = (cat: string) => {
    if (cat === 'notice') return Bell;
    if (cat === 'sms') return MessageSquare;
    if (cat === 'exam') return FileText;
    return ShieldCheck;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? 'অ্যাক্টিভিটি ও অডিট লগ' : 'Portal Activity Log'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isBn
              ? 'সিস্টেম অডিট, নোটিশ, এসএমএস ও পরীক্ষার কার্যক্রমের ধারাবাহিক বিবরণী'
              : 'Chronological audit trail of notices, SMS dispatches, exams, and system events'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-white/55 dark:bg-slate-800/60 p-1 rounded-full border border-white/75 dark:border-slate-700">
          {(
            [
              { id: 'all', bn: 'সব', en: 'All' },
              { id: 'notice', bn: 'নোটিশ', en: 'Notices' },
              { id: 'sms', bn: 'এসএমএস', en: 'SMS' },
              { id: 'exam', bn: 'পরীক্ষা', en: 'Exams' },
              { id: 'security', bn: 'সিস্টেম', en: 'System' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategoryFilter(f.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                categoryFilter === f.id
                  ? 'bg-[#1C1917] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#1C1917]'
              }`}
            >
              {isBn ? f.bn : f.en}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Full Chronological Activity Trail */}
        <GlassBentoCard index={0} className="lg:col-span-8 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--glass-accent)]" />
              <h2 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                {isBn ? 'সকল কার্যক্রম (All Activity)' : 'All Activity'}
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
              {isBn
                ? `${toBengaliNumber(filteredActivity.length)}টি এন্ট্রি`
                : `${filteredActivity.length} entries`}
            </span>
          </div>

          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {filteredActivity.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500">
                {isBn ? 'এই ক্যাটাগরিতে কোনো লগ পাওয়া যায়নি।' : 'No activity entries found.'}
              </div>
            ) : (
              filteredActivity.map((item) => {
                const Icon = categoryIcon(item.category);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.link)}
                    className="w-full flex items-start gap-3 p-3 rounded-2xl bg-white/55 dark:bg-slate-800/55 border border-white/75 dark:border-slate-700 hover:bg-white/80 text-left transition-all cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1C1917] dark:text-slate-100 truncate">
                          {item.title}
                        </span>
                        <span className="text-[10.5px] text-slate-500 shrink-0 tabular-nums">
                          {item.timeLabel}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                        {item.body || (isBn ? 'বিস্তারিত দেখতে ক্লিক করুন' : 'Click to view details')}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </GlassBentoCard>

        {/* Right Column: Up Next + Notifications + Pipeline */}
        <div className="lg:col-span-4 space-y-4">
          <GlassBentoCard index={1} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--glass-accent)]">
                {isBn ? 'পরবর্তী সময়সূচি (UP NEXT)' : 'UP NEXT'}
              </span>
              <CalendarClock className="w-4 h-4 text-slate-400" />
            </div>
            {nextSchedule ? (
              <div>
                <div className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                  {nextSchedule.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {nextSchedule.date} • {nextSchedule.time}
                  {nextSchedule.subtitle ? ` (${nextSchedule.subtitle})` : ''}
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/schedule')}
                  className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[var(--glass-accent)] text-white hover:opacity-90 cursor-pointer"
                >
                  {isBn ? 'রুটিন দেখুন' : 'View'} <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {isBn ? 'আসন্ন কোনো ইভেন্ট বা পরীক্ষা নির্ধারিত নেই।' : 'No upcoming events scheduled.'}
              </p>
            )}
          </GlassBentoCard>

          <GlassBentoCard index={2} className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
                {isBn ? 'নোটিফিকেশনস' : 'Notifications'}
              </h3>
              <div className="flex items-center gap-1">
                {(['all', 'mentions', 'alerts'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNotifTab(t)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                      notifTab === t
                        ? 'bg-[#1C1917] text-white'
                        : 'text-slate-500 hover:text-[#1C1917]'
                    }`}
                  >
                    {t === 'all' ? (isBn ? 'সব' : 'All') : t === 'mentions' ? (isBn ? 'বার্তা' : 'Notices') : isBn ? 'সতর্কতা' : 'Alerts'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {filteredNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => navigate(n.link)}
                  className="p-2.5 rounded-xl bg-white/55 dark:bg-slate-800/55 border border-white/75 dark:border-slate-700 cursor-pointer hover:bg-white/80"
                >
                  <div className="text-[11.5px] font-semibold text-[#1C1917] dark:text-slate-100 truncate">
                    {n.title}
                  </div>
                  <div className="text-[10.5px] text-slate-500 truncate">{n.body || n.timeLabel}</div>
                </div>
              ))}
            </div>
          </GlassBentoCard>

          <GlassBentoCard index={3} className="p-4 space-y-3">
            <h3 className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
              {isBn ? 'একাডেমিক পাইপলাইন সারসংক্ষেপ' : 'Academic Pipeline'}
            </h3>
            <div className="space-y-2.5">
              {analytics.pipelineStages.map((stage) => (
                <div key={stage.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="text-slate-700 dark:text-slate-200">{stage.label}</span>
                    <span className="font-bold tabular-nums text-[#1C1917] dark:text-slate-100">
                      {isBn ? toBengaliNumber(stage.count) : stage.count} ({isBn ? toBengaliNumber(stage.pct) : stage.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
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
        </div>
      </div>
    </div>
  );
};

export default ActivityLogPage;
