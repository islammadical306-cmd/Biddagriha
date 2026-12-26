import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { useAppStore } from '../store/useAppStore';
import { getAuditLogs } from '../security/auditLog';
import { findClass } from '../utils/academicRelations';
import { toBengaliNumber, getBengaliClassName } from '../utils/bengaliUtils';
import { isActiveStudent } from '../utils/studentStatus';
import {
  studentHasRevenueScholarshipFacility,
  studentHasStipendFacility,
} from '../utils/specialFacilityUtils';

export interface LiveNotificationItem {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  timestamp: string;
  category: 'notice' | 'sms' | 'exam' | 'security';
  avatarText: string;
  link: string;
}

export function useSchoolGlassAnalytics() {
  const {
    language,
    students,
    staff,
    academicClasses,
    academicSections,
    academicGroups,
    examResults,
    examTerms,
    examRoutines,
    classRoutines,
    classRoutineConfig,
    syllabi,
    websiteConfig,
    financialTransactions: storeTransactions,
  } = useAppStore();
  const auditLogs = getAuditLogs();

  const isBn = language === 'bn';
  const todayIso = new Date().toISOString().slice(0, 10);
  const currentMonthKey = todayIso.slice(0, 7);

  const dexieTransactions = useLiveQuery(() => db.financialTransactions.toArray(), []) || [];
  const receipts = useLiveQuery(() => db.receipts.toArray(), []) || [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) || [];
  const studentAttendance = useLiveQuery(() => db.studentAttendance.toArray(), []) || [];
  const staffAttendance = useLiveQuery(() => db.staffAttendance.toArray(), []) || [];
  const leaveRequests = useLiveQuery(() => db.leaveRequests.toArray(), []) || [];
  const holidays = useLiveQuery(() => db.holidays.toArray(), []) || [];
  const ccaEvents = useLiveQuery(() => db.ccaEventsCalendar.toArray(), []) || [];
  const messageQueue =
    useLiveQuery(() => db.messageQueue.orderBy('createdAt').reverse().limit(40).toArray(), []) || [];
  const examOps = useLiveQuery(() => db.examOperationRecords.toArray(), []) || [];

  return useMemo(() => {
    const activeStudents = (students || []).filter(isActiveStudent);
    const totalStudents = activeStudents.length;

    let maleCount = 0;
    let femaleCount = 0;
    let otherGenderCount = 0;
    let stipendCount = 0;
    let scholarshipCount = 0;

    activeStudents.forEach((st) => {
      const g = String(st.gender || '').trim().toLowerCase();
      if (g === 'female' || g === 'girl' || g === 'ছাত্রী' || g === 'নারী' || g === 'f') {
        femaleCount += 1;
      } else if (g === 'male' || g === 'boy' || g === 'ছাত্র' || g === 'পুরুষ' || g === 'm') {
        maleCount += 1;
      } else {
        otherGenderCount += 1;
      }
      if (studentHasStipendFacility(st)) stipendCount += 1;
      if (studentHasRevenueScholarshipFacility(st)) scholarshipCount += 1;
    });

    // Attendance metrics
    const todayStudentAtt = studentAttendance.filter((a: any) => a.date === todayIso);
    const presentTodayCount = todayStudentAtt.filter(
      (a: any) => a.status === 'present' || a.status === 'late'
    ).length;
    const attendanceRateToday =
      todayStudentAtt.length > 0
        ? Math.round((presentTodayCount / todayStudentAtt.length) * 100)
        : totalStudents > 0 && staffAttendance.filter((s: any) => s.date === todayIso && s.status === 'present').length > 0
        ? Math.round(
            (staffAttendance.filter((s: any) => s.date === todayIso && s.status === 'present').length /
              Math.max(1, (staff || []).length)) *
              100
          )
        : 0;

    // 28-day Attendance Heatmap
    const heatmapCells = Array.from({ length: 28 }, (_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() - (27 - idx));
      const iso = d.toISOString().slice(0, 10);
      const dayAtt = studentAttendance.filter((a: any) => a.date === iso);
      const dayPresent = dayAtt.filter((a: any) => a.status === 'present' || a.status === 'late').length;
      const ratio = dayAtt.length > 0 ? dayPresent / dayAtt.length : 0;
      return {
        date: iso,
        ratio,
        label: `${iso}: ${dayAtt.length > 0 ? `${Math.round(ratio * 100)}% (${dayPresent}/${dayAtt.length})` : isBn ? 'রেকর্ড নেই' : 'No record'}`,
      };
    });

    // Finance metrics (merge store & Dexie transactions safely by id)
    const txMap = new Map<string, any>();
    (storeTransactions || []).forEach((t: any) => txMap.set(t.id, t));
    dexieTransactions.forEach((t: any) => txMap.set(t.id, t));
    const allTransactions = Array.from(txMap.values());

    const incomeTransactions = allTransactions.filter(
      (t) => t.type === 'income' || t.type === 'fee' || t.type === 'receipt'
    );
    const expenseTransactions = allTransactions.filter((t) => t.type === 'expense');

    const monthlyCollectedFromTx = incomeTransactions
      .filter((t) => String(t.date || '').startsWith(currentMonthKey))
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const monthlyCollectedFromReceipts = receipts
      .filter((r: any) => String(r.date || r.createdAt || '').startsWith(currentMonthKey))
      .reduce((sum, r: any) => sum + (Number(r.totalAmount || r.amount) || 0), 0);
    const monthlyFeeCollection = Math.max(monthlyCollectedFromTx, monthlyCollectedFromReceipts);

    const totalCollectedAllTime = Math.max(
      incomeTransactions.reduce((s, t) => s + (Number(t.amount) || 0), 0),
      receipts.reduce((s, r: any) => s + (Number(r.totalAmount || r.amount) || 0), 0)
    );
    const totalPendingDues = invoices
      .filter((inv: any) => inv.status !== 'paid' && inv.status !== 'cancelled')
      .reduce((s, inv: any) => s + Math.max(0, (Number(inv.netPayable || inv.totalAmount) || 0) - (Number(inv.paidAmount) || 0)), 0);
    const totalTargetFees = Math.max(totalCollectedAllTime + totalPendingDues, monthlyFeeCollection);
    const targetAchievementPct =
      totalTargetFees > 0 ? Math.min(100, Math.round((totalCollectedAllTime / totalTargetFees) * 100)) : 0;

    // 6-Month Stacked Bar Data (Income/Collected vs Expense/Due OR Enrollment Class Distribution if no finance)
    const monthBuckets = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString(isBn ? 'bn-BD' : 'en-US', { month: 'short' });
      const inc = incomeTransactions
        .filter((t) => String(t.date || '').startsWith(key))
        .reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const exp = expenseTransactions
        .filter((t) => String(t.date || '').startsWith(key))
        .reduce((s, t) => s + (Number(t.amount) || 0), 0);
      return {
        id: key,
        label,
        baseValue: inc,
        topValue: exp,
        baseLabel: isBn ? 'আয়/আদায়' : 'Income',
        topLabel: isBn ? 'ব্যয়' : 'Expense',
      };
    });

    const hasFinanceBars = monthBuckets.some((b) => b.baseValue > 0 || b.topValue > 0);

    // Configured Classes
    const configuredClasses = [...(academicClasses || [])]
      .filter((c) => c.status !== 'inactive')
      .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

    const classStackedBars = configuredClasses.slice(0, 6).map((cls) => {
      const matching = activeStudents.filter((st) => {
        const resolved = findClass(st.classId || st.class, academicClasses);
        return resolved?.id === cls.id || resolved?.name === cls.name;
      });
      const girls = matching.filter((st) => {
        const g = String(st.gender || '').trim().toLowerCase();
        return g === 'female' || g === 'girl' || g === 'ছাত্রী' || g === 'নারী' || g === 'f';
      }).length;
      const boys = Math.max(0, matching.length - girls);
      const shortLabel = isBn
        ? (cls.nameBn || getBengaliClassName(cls.name)).replace(/\s*শ্রেণি/g, '')
        : cls.name.replace(/^Class\s+/i, 'Cls ');
      return {
        id: cls.id,
        label: shortLabel,
        baseValue: boys,
        topValue: girls,
        baseLabel: isBn ? 'ছাত্র' : 'Boys',
        topLabel: isBn ? 'ছাত্রী' : 'Girls',
      };
    });

    // Staff Pulse
    const activeLeaveStaffIds = new Set(
      leaveRequests
        .filter((lr: any) => lr.status === 'approved' && lr.startDate <= todayIso && lr.endDate >= todayIso)
        .map((lr: any) => lr.staffId)
    );
    const routineTeacherIds = new Set((classRoutines || []).map((r) => r.teacherId));
    const staffPulse = (staff || []).slice(0, 6).map((s) => {
      const onLeave = s.status === 'on_leave' || activeLeaveStaffIds.has(s.id);
      const inClass = !onLeave && routineTeacherIds.has(s.id);
      return {
        ...s,
        pulseStatus: onLeave ? 'leave' : inClass ? 'in_class' : 'available',
      };
    });

    // Exam & Pass Rate metrics
    const validResults = (examResults || []).filter((r: any) => typeof r.totalObtained === 'number' || typeof r.cqMarksObtained === 'number' || typeof r.mcqMarksObtained === 'number');
    const passedResultsCount = validResults.filter((r: any) => r.isPassed !== false && r.grade !== 'F').length;
    const passRatePct =
      validResults.length > 0 ? Math.round((passedResultsCount / validResults.length) * 100) : 0;

    // Daily Academic Hours Breakdown from Class Routine Periods
    const periodsCount = classRoutineConfig?.periods?.length || 0;
    const dailyRoutineSlotsCount = (classRoutines || []).length;
    const totalAcademicHours = Math.round((periodsCount * 40) / 60 * 10) / 10;

    // Pipeline Stages (Admissions -> Exam Marks -> Passed)
    const uniqueResultStudents = new Set((examResults || []).map((r: any) => r.studentId)).size;
    const pipelineStages = [
      {
        id: 'enrolled',
        label: isBn ? 'ভর্তিকৃত শিক্ষার্থী' : 'Enrolled Students',
        count: totalStudents,
        pct: totalStudents > 0 ? 100 : 0,
      },
      {
        id: 'attendance',
        label: isBn ? 'হাজিরা রেকর্ডকৃত' : 'Attendance Recorded',
        count: todayStudentAtt.length,
        pct: totalStudents > 0 ? Math.min(100, Math.round((todayStudentAtt.length / totalStudents) * 100)) : 0,
      },
      {
        id: 'exam_marks',
        label: isBn ? 'মূল্যায়িত পরীক্ষার্থী' : 'Assessed in Exams',
        count: uniqueResultStudents,
        pct: totalStudents > 0 ? Math.min(100, Math.round((uniqueResultStudents / totalStudents) * 100)) : 0,
      },
      {
        id: 'stipend',
        label: isBn ? 'উপবৃত্তি ও বৃত্তি' : 'Stipend & Scholarship',
        count: stipendCount + scholarshipCount,
        pct:
          totalStudents > 0
            ? Math.min(100, Math.round(((stipendCount + scholarshipCount) / totalStudents) * 100))
            : 0,
      },
    ];

    // Top Performing Classes by average score or enrollment
    const topClasses = configuredClasses
      .map((cls) => {
        const clsResults = (examResults || []).filter((r: any) => r.classId === cls.id);
        const clsStudents = activeStudents.filter((st) => {
          const resolved = findClass(st.classId || st.class, academicClasses);
          return resolved?.id === cls.id;
        });
        const avgPct =
          clsResults.length > 0
            ? Math.round(
                clsResults.reduce((sum: number, r: any) => sum + (Number(r.percentage) || 0), 0) /
                  clsResults.length
              )
            : 0;
        return {
          id: cls.id,
          name: isBn ? cls.nameBn || cls.name : cls.name,
          studentCount: clsStudents.length,
          avgPct,
        };
      })
      .sort((a, b) => b.avgPct - a.avgPct || b.studentCount - a.studentCount)
      .slice(0, 5);

    // Combined Live Notices & Activity Items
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
        link: '/system?tab=notices',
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
      ...examOps.slice(-4).reverse().map((op: any) => ({
        id: `op_${op.id}`,
        title: op.subjectName || op.itemNameBn || op.roomName || (isBn ? 'পরীক্ষা কার্যক্রম' : 'Exam Operation'),
        body: `${op.recordType.replace('_', ' ')} • ${op.date || todayIso}`,
        timeLabel: op.date || todayIso,
        timestamp: op.updatedAt || op.date || todayIso,
        category: 'exam' as const,
        avatarText: 'EX',
        link: '/exam?tab=activities',
      })),
      ...(auditLogs || []).slice(0, 8).map((ev) => ({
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

    // Upcoming Schedule items (Exam routines + Holidays + CCA events)
    const upcomingSchedule = [
      ...(examRoutines || []).slice(0, 3).map((er) => ({
        id: `er_${er.id}`,
        date: er.examDate || todayIso,
        time: er.startTime || '10:00',
        title: er.subjectName || (isBn ? 'পরীক্ষা' : 'Exam'),
        subtitle: er.className || '',
        type: 'exam' as const,
      })),
      ...(ccaEvents || []).slice(0, 2).map((ev) => ({
        id: `cca_${ev.id}`,
        date: ev.startDate || todayIso,
        time: '11:00',
        title: isBn ? ev.titleBn || ev.titleEn || '' : ev.titleEn || ev.titleBn,
        subtitle: isBn ? 'সহ-পাঠক্রমিক' : 'Co-Curricular',
        type: 'event' as const,
      })),
      ...(holidays || []).slice(0, 2).map((h: any) => ({
        id: `hol_${h.id}`,
        date: h.date || h.startDate || todayIso,
        time: isBn ? 'সারা দিন' : 'All Day',
        title: isBn ? h.titleBn || h.title || 'ছুটি' : h.title || 'Holiday',
        subtitle: isBn ? 'প্রতিষ্ঠান ছুটি' : 'Holiday',
        type: 'holiday' as const,
      })),
    ].sort((a, b) => String(a.date).localeCompare(String(b.date)));

    return {
      todayIso,
      totalStudents,
      maleCount,
      femaleCount,
      otherGenderCount,
      femalePct: totalStudents > 0 ? Math.round((femaleCount / totalStudents) * 100) : 0,
      stipendCount,
      scholarshipCount,
      presentTodayCount,
      todayAttendanceTotal: todayStudentAtt.length,
      attendanceRateToday,
      heatmapCells,
      monthlyFeeCollection,
      totalCollectedAllTime,
      totalPendingDues,
      totalTargetFees,
      targetAchievementPct,
      hasFinanceBars,
      monthBuckets,
      classStackedBars,
      configuredClasses,
      totalClasses: configuredClasses.length,
      totalSections: (academicSections || []).length,
      totalGroups: (academicGroups || []).length,
      totalStaff: (staff || []).length,
      activeStaffCount: (staff || []).filter((s) => !s.status || s.status === 'active').length,
      staffPulse,
      examRecordsCount: (examResults || []).length,
      examTermsCount: (examTerms || []).length,
      passRatePct,
      periodsCount,
      dailyRoutineSlotsCount,
      totalAcademicHours,
      syllabiCount: (syllabi || []).length,
      pipelineStages,
      topClasses,
      notices,
      combinedFeed,
      upcomingSchedule,
      recentStudents: activeStudents.slice(0, 6),
      messageQueue,
      allTransactions,
      examOps,
      holidays,
      ccaEvents,
    };
  }, [
    isBn,
    todayIso,
    currentMonthKey,
    students,
    staff,
    academicClasses,
    academicSections,
    academicGroups,
    examResults,
    examTerms,
    examRoutines,
    classRoutines,
    classRoutineConfig,
    syllabi,
    websiteConfig,
    storeTransactions,
    dexieTransactions,
    receipts,
    invoices,
    studentAttendance,
    staffAttendance,
    leaveRequests,
    holidays,
    ccaEvents,
    messageQueue,
    examOps,
    auditLogs,
  ]);
}
