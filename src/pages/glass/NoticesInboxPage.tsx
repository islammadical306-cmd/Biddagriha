import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Send,
  Search,
  MessageSquare,
  ExternalLink,
  CheckCircle2,
  Clock,
  Phone,
  Megaphone,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { useSchoolGlassAnalytics } from '../../hooks/useSchoolGlassAnalytics';
import { GlassBentoCard } from '../../components/ui/GlassMetrics';
import { enqueueMessage, processMessageQueue } from '../../services/messagingAdapter';
import { toBengaliNumber } from '../../utils/bengaliUtils';
import { isActiveStudent } from '../../utils/studentStatus';

interface ThreadContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  type: 'staff' | 'student' | 'notice';
  avatar: string;
}

export const NoticesInboxPage: React.FC = () => {
  const navigate = useNavigate();
  const { language, staff, students, smsConfig } = useAppStore();
  const isBn = language === 'bn';
  const analytics = useSchoolGlassAnalytics();

  const [tab, setTab] = useState<'all' | 'notices' | 'sms'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>('notices-board');
  const [draftMsg, setDraftMsg] = useState('');
  const [sending, setSending] = useState(false);

  const threads = useMemo<ThreadContact[]>(() => {
    const q = search.trim().toLowerCase();
    const list: ThreadContact[] = [
      {
        id: 'notices-board',
        name: isBn ? 'অফিসিয়াল নোটিশ বোর্ড' : 'Official Notice Board',
        role: isBn ? `${toBengaliNumber(analytics.notices.length)}টি নোটিশ` : `${analytics.notices.length} notices`,
        phone: '',
        type: 'notice',
        avatar: 'NB',
      },
      ...(staff || [])
        .filter((s) => Boolean(s.mobile))
        .slice(0, 12)
        .map((s) => ({
          id: `staff_${s.id}`,
          name: isBn ? s.nameBn || s.name : s.name,
          role: isBn ? s.designationBn || s.designation || 'শিক্ষক' : s.designation || 'Staff',
          phone: s.mobile || '',
          type: 'staff' as const,
          avatar: (s.nameBn || s.name || 'T').slice(0, 2).toUpperCase(),
        })),
      ...(students || [])
        .filter(isActiveStudent)
        .filter((st) => st.guardianMobile || st.mobile)
        .slice(0, 10)
        .map((st) => ({
          id: `stu_${st.id}`,
          name: isBn ? st.nameBn || st.name : st.name,
          role: isBn ? `${st.class || ''} • অভিভাবক` : `${st.class || ''} • Guardian`,
          phone: st.guardianMobile || st.mobile || '',
          type: 'student' as const,
          avatar: (st.nameBn || st.name || 'S').slice(0, 2).toUpperCase(),
        })),
    ];

    return list.filter((item) => {
      if (tab === 'notices' && item.type !== 'notice') return false;
      if (tab === 'sms' && item.type === 'notice') return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.phone.includes(q)
      );
    });
  }, [analytics.notices.length, staff, students, tab, search, isBn]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedId) || threads[0],
    [threads, selectedId]
  );

  const threadMessages = useMemo(() => {
    if (!activeThread || activeThread.type === 'notice') return [];
    const normalizedPhone = activeThread.phone.replace(/[^\d]/g, '').slice(-10);
    return analytics.messageQueue
      .filter((m: any) => {
        const p = String(m.contactNumber || '').replace(/[^\d]/g, '').slice(-10);
        return (normalizedPhone && p === normalizedPhone) || m.recipientId === activeThread.id;
      })
      .slice()
      .reverse();
  }, [activeThread, analytics.messageQueue]);

  const handleSendSms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || activeThread.type === 'notice' || !activeThread.phone) return;
    if (!draftMsg.trim()) return;
    setSending(true);
    try {
      await enqueueMessage(activeThread.id, activeThread.phone, draftMsg.trim(), 'inbox_direct');
      if (smsConfig?.enabled && smsConfig?.apiUrl) {
        const res = await processMessageQueue(smsConfig);
        toast.success(
          isBn
            ? `এসএমএস প্রক্রিয়াকৃত: ${toBengaliNumber(res.sent)}টি প্রেরিত`
            : `SMS processed: ${res.sent} sent`
        );
      } else {
        toast.success(
          isBn
            ? 'এসএমএস লোকাল কিউতে সংরক্ষিত হয়েছে'
            : 'Message saved to SMS queue'
        );
      }
      setDraftMsg('');
    } catch (err: any) {
      toast.error(err?.message || (isBn ? 'বার্তা পাঠানো ব্যর্থ হয়েছে' : 'Failed to send SMS'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-slate-100">
            {isBn ? 'নোটিশ ও বার্তা ইনবক্স' : 'Notices & Messages Inbox'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isBn
              ? 'প্রতিষ্ঠানের নোটিশ বোর্ড, শিক্ষক ও অভিভাবকের সরাসরি এসএমএস ইনবক্স'
              : 'Live school notice feed and direct SMS communication inbox'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/system?tab=notices')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-slate-700 text-[#1C1917] dark:text-slate-100 hover:bg-white cursor-pointer"
          >
            <Megaphone className="w-3.5 h-3.5" />
            {isBn ? 'নতুন নোটিশ প্রকাশ' : 'Publish Notice'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/communication')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#1C1917] text-white hover:opacity-90 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {isBn ? 'বাল্ক এসএমএস কেন্দ্র' : 'Bulk SMS Center'}
          </button>
        </div>
      </div>

      {/* Split Pane Glass Inbox */}
      <GlassBentoCard index={0} className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          {/* Left Thread List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/50 dark:border-slate-700/60 p-3 flex flex-col gap-3">
            <div className="flex items-center gap-1 bg-white/50 dark:bg-slate-800/60 p-1 rounded-full border border-white/70 dark:border-slate-700">
              {(['all', 'notices', 'sms'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`flex-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    tab === t
                      ? 'bg-[#1C1917] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#1C1917]'
                  }`}
                >
                  {t === 'all'
                    ? isBn
                      ? 'সকল'
                      : 'All'
                    : t === 'notices'
                    ? isBn
                      ? 'নোটিশ'
                      : 'Notices'
                    : isBn
                    ? 'এসএমএস'
                    : 'SMS'}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isBn ? 'নাম বা নম্বর খুঁজুন...' : 'Search contact or notice...'}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-white/75 dark:border-slate-700 text-xs text-[#1C1917] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--glass-accent)]/30"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 max-h-[380px] lg:max-h-[440px] pr-0.5">
              {threads.map((item) => {
                const selected = activeThread?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#1C1917] text-white shadow-md'
                        : 'bg-white/45 dark:bg-slate-800/45 hover:bg-white/75 text-[#1C1917] dark:text-slate-100'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        selected
                          ? 'bg-[var(--glass-accent)] text-white'
                          : 'bg-[var(--glass-accent-soft)] text-[var(--glass-accent)]'
                      }`}
                    >
                      {item.type === 'notice' ? <Bell className="w-4 h-4" /> : item.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{item.name}</div>
                      <div
                        className={`text-[10.5px] truncate ${
                          selected ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.role}
                        {item.phone ? ` • ${item.phone}` : ''}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Conversation / Notice Feed Panel */}
          <div className="lg:col-span-8 flex flex-col justify-between p-4">
            {activeThread?.type === 'notice' ? (
              <div className="space-y-3 overflow-y-auto max-h-[500px] pr-1">
                <div className="flex items-center justify-between pb-2 border-b border-white/50 dark:border-slate-700/60">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[var(--glass-accent)]" />
                    <h2 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                      {isBn ? 'সাম্প্রতিক ওয়েবসাইট ও সিস্টেম নোটিশ' : 'Published Notices'}
                    </h2>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {isBn
                      ? `মোট ${toBengaliNumber(analytics.notices.length)}টি`
                      : `${analytics.notices.length} total`}
                  </span>
                </div>

                {analytics.notices.length === 0 ? (
                  <div className="py-16 text-center text-xs text-slate-500">
                    {isBn
                      ? 'এখনো কোনো নোটিশ প্রকাশিত হয়নি।'
                      : 'No published notices found.'}
                  </div>
                ) : (
                  analytics.notices.map((n) => (
                    <div
                      key={n.id}
                      className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-slate-700 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
                          {isBn ? n.titleBn || n.titleEn : n.titleEn || n.titleBn}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--glass-accent-soft)] text-[var(--glass-accent)]">
                          {isBn ? toBengaliNumber(n.publishDate || '') : n.publishDate}
                        </span>
                      </div>
                      {(n.summaryBn || n.bodyBn) && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {n.summaryBn || n.bodyBn}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            ) : activeThread ? (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-white/50 dark:border-slate-700/60">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[var(--glass-accent)] text-white flex items-center justify-center text-xs font-bold">
                      {activeThread.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                        {activeThread.name}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                        <Phone className="w-3 h-3" />
                        <span>{activeThread.phone}</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {smsConfig?.enabled
                      ? isBn
                        ? 'গেটওয়ে সক্রিয়'
                        : 'Gateway Active'
                      : isBn
                      ? 'লোকাল কিউ'
                      : 'Local Queue'}
                  </span>
                </div>

                <div className="flex-1 py-4 space-y-2.5 overflow-y-auto max-h-[340px]">
                  {threadMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 text-xs text-slate-500 gap-2">
                      <MessageSquare className="w-7 h-7 text-slate-400" />
                      <span>
                        {isBn
                          ? 'এই প্রাপকের সাথে পূর্ববর্তী কোনো এসএমএস রেকর্ড নেই। নিচে বার্তা লিখে পাঠান।'
                          : 'No previous SMS messages with this contact. Write a message below.'}
                      </span>
                    </div>
                  ) : (
                    threadMessages.map((msg: any) => (
                      <div key={msg.id} className="flex justify-end">
                        <div
                          className="max-w-[82%] px-3.5 py-2.5 rounded-2xl rounded-br-sm text-white text-xs shadow-sm space-y-1"
                          style={{
                            background:
                              'linear-gradient(135deg, var(--glass-accent-from, #EE7F5C), var(--glass-accent-to, #D95B3E))',
                          }}
                        >
                          <p className="leading-relaxed">{msg.messageText}</p>
                          <div className="flex items-center justify-end gap-1.5 text-[10px] text-white/80">
                            {msg.status === 'provider-accepted' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            <span>{String(msg.createdAt || '').slice(0, 16).replace('T', ' ')}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleSendSms}
                  className="flex items-center gap-2 pt-3 border-t border-white/50 dark:border-slate-700/60"
                >
                  <input
                    type="text"
                    value={draftMsg}
                    onChange={(e) => setDraftMsg(e.target.value)}
                    placeholder={
                      isBn
                        ? `${activeThread.name}-কে এসএমএস লিখুন...`
                        : `Write SMS to ${activeThread.name}...`
                    }
                    className="flex-1 px-4 py-2.5 rounded-full bg-white/75 dark:bg-slate-800/75 border border-white/85 dark:border-slate-700 text-xs text-[#1C1917] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--glass-accent)]/35"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draftMsg.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-white bg-[#1C1917] hover:opacity-90 disabled:opacity-45 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isBn ? 'পাঠান' : 'Send'}
                  </button>
                </form>
              </>
            ) : null}
          </div>
        </div>
      </GlassBentoCard>
    </div>
  );
};

export default NoticesInboxPage;
