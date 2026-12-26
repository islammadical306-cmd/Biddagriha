import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { useAppStore } from '../store/useAppStore';
import { getAuditLogs } from '../security/auditLog';
import { toBengaliNumber } from '../utils/bengaliUtils';
import type { LiveNotificationItem } from './useSchoolGlassAnalytics';

/**
 * Lightweight notification feed hook for persistent Layout shell.
 * Avoids scanning large financial/attendance tables on every navigation.
 */
export function useLiveNotifications() {
  const language = useAppStore((s) => s.language);
  const websiteConfig = useAppStore((s) => s.websiteConfig);
  const isBn = language === 'bn';
  const todayIso = new Date().toISOString().slice(0, 10);

  const messageQueue =
    useLiveQuery(
      () => db.messageQueue.orderBy('createdAt').reverse().limit(10).toArray(),
      []
    ) || [];

  const auditLogs = getAuditLogs();

  return useMemo(() => {
    const notices = (websiteConfig?.notices || [])
      .slice()
      .sort((a, b) => (b.publishDate || '').localeCompare(a.publishDate || ''));

    const combinedFeed: LiveNotificationItem[] = [
      ...notices.slice(0, 6).map((n) => ({
        id: `notice_${n.id}`,
        title: isBn ? n.titleBn || n.titleEn || '' : n.titleEn || n.titleBn,
        body: n.summaryBn || n.bodyBn || '',
        timeLabel: isBn ? toBengaliNumber(n.publishDate || todayIso) : n.publishDate || todayIso,
        timestamp: n.publishDate || n.createdAt || todayIso,
        category: 'notice' as const,
        avatarText: 'নো',
        link: '/inbox',
      })),
      ...messageQueue.slice(0, 4).map((m: any) => ({
        id: `sms_${m.id}`,
        title: isBn ? `এসএমএস (${m.contactNumber})` : `SMS (${m.contactNumber})`,
        body: m.messageText || '',
        timeLabel: (m.createdAt || '').slice(0, 10),
        timestamp: m.createdAt || todayIso,
        category: 'sms' as const,
        avatarText: 'SM',
        link: '/communication?tab=sms',
      })),
      ...(auditLogs || []).slice(0, 6).map((ev) => ({
        id: `sec_${ev.id}`,
        title: ev.action || (isBn ? 'সিস্টেম লগ' : 'System Event'),
        body: `${ev.username || 'System'} • ${ev.status}`,
        timeLabel: String(ev.timestamp || todayIso).slice(0, 10),
        timestamp: ev.timestamp || todayIso,
        category: 'security' as const,
        avatarText: 'SY',
        link: '/activity-log',
      })),
    ].sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));

    return { combinedFeed };
  }, [websiteConfig?.notices, messageQueue, auditLogs, isBn, todayIso]);
}
