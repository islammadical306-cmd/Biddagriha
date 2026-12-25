import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Layers,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { db } from '../../../db/database';
import { useAppStore } from '../../../store/useAppStore';
import {
  CurriculumSubjectMapping,
  ExamOperationRecord,
  SubjectItem,
} from '../../../types';
import {
  ExamQuestionCqItem,
  ExamQuestionMcqItem,
  ExamQuestionPaperPayload,
} from '../../../types/institutionalOperations';
import { isClassMatch, isGroupMatch } from '../../../utils/academicRelations';
import { toBengaliNumber } from '../../../utils/bengaliUtils';
import { generateId } from '../../../utils/generateId';
import {
  AnswerKeyPrintSheet,
  OmrSheetPrintSheet,
  QuestionPaperPrintSheet,
  exportAnswerKeyPdf,
  exportOmrSheetPdf,
  exportQuestionPaperPdf,
} from '../../../utils/questionOmrPdf';
import { toast } from '../../../utils/toast';

interface QuestionPaperAndOmrBuilderProps {
  selectedSession: string;
  selectedExamId: string;
}

type BuilderTab = 'cq' | 'mcq' | 'omr' | 'preview';
type PrintTarget = 'question' | 'omr' | 'answer-key';

const FORMAT_MODES: {
  id: ExamQuestionPaperPayload['formatMode'];
  labelBn: string;
  labelEn: string;
}[] = [
  {
    id: 'cq_mcq',
    labelBn: 'সৃজনশীল (CQ) ও বহুনির্বাচনি (MCQ)',
    labelEn: 'Creative (CQ) + MCQ',
  },
  {
    id: 'written_short_mcq',
    labelBn: 'রচনামূলক / সংক্ষিপ্ত + MCQ',
    labelEn: 'Written / Short + MCQ',
  },
  {
    id: 'madrasah_combined',
    labelBn: 'মাদ্রাসা / সাধারণ সমন্বিত ফরম্যাট',
    labelEn: 'Madrasah Combined Format',
  },
  {
    id: 'mcq_omr_only',
    labelBn: 'শুধুমাত্র বহুনির্বাচনি (MCQ) ও OMR',
    labelEn: 'MCQ & OMR Only',
  },
];

export const QuestionPaperAndOmrBuilder: React.FC<QuestionPaperAndOmrBuilderProps> = ({
  selectedSession,
  selectedExamId,
}) => {
  const {
    language,
    institution,
    academicClasses,
    academicGroups,
    curriculumMappings,
    curriculums,
    subjects,
    syllabi,
    examTerms,
    staff,
  } = useAppStore();

  const isBn = language === 'bn';
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));

  const currentExam =
    (examTerms || []).find((e) => e.id === selectedExamId) || examTerms?.[0] || null;
  const effectiveExamId = currentExam?.id || selectedExamId || 'exam_default';

  const savedRecords =
    useLiveQuery(
      () =>
        db.examOperationRecords
          .where('examId')
          .equals(effectiveExamId)
          .filter((r) => r.recordType === 'question_paper' && Boolean(r.questionPaper))
          .toArray(),
      [effectiveExamId]
    ) || [];

  const sortedClasses = useMemo(
    () =>
      [...(academicClasses || [])].sort(
        (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      ),
    [academicClasses]
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(
    () => sortedClasses[0]?.id || ''
  );
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [selectedSubjectKey, setSelectedSubjectKey] = useState<string>('');
  const [activeTab, setActiveTab] = useState<BuilderTab>('cq');
  const [printTarget, setPrintTarget] = useState<PrintTarget>('question');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  useEffect(() => {
    if (!selectedClassId && sortedClasses.length > 0) {
      setSelectedClassId(sortedClasses[0].id);
    }
  }, [selectedClassId, sortedClasses]);

  const defaultCurriculumId = useMemo(() => {
    const def = (curriculums || []).find((c) => c.isDefault) || curriculums?.[0];
    return def?.id;
  }, [curriculums]);

  const availableSubjectEntries = useMemo(() => {
    const mappings = (curriculumMappings || []).filter((m) => {
      if (m.isActive === false) return false;
      if (defaultCurriculumId && m.curriculumId && m.curriculumId !== defaultCurriculumId) {
        return false;
      }
      if (selectedClassId && !isClassMatch(m, selectedClassId, sortedClasses)) {
        return false;
      }
      if (
        selectedGroupId &&
        selectedGroupId !== 'all' &&
        !isGroupMatch(m, selectedGroupId, academicGroups) &&
        m.groupId &&
        m.groupId !== 'all'
      ) {
        return false;
      }
      return true;
    });

    if (mappings.length > 0) {
      return mappings.map((m) => ({
        key: m.id,
        mapping: m as CurriculumSubjectMapping,
        subject: undefined as SubjectItem | undefined,
        name: m.name,
        nameBn: m.nameBn || m.name,
        code: m.subjectCode || '',
        fullMarks: Number(m.fullMarks) || 100,
        passMarks: Number(m.passMarks) || 33,
        cqMarks: Number(m.cqMarks ?? 0),
        mcqMarks: Number(m.mcqMarks ?? 0),
      }));
    }

    return (subjects || [])
      .filter((s) => s.isActive !== false && (!selectedClassId || !s.classId || s.classId === selectedClassId))
      .map((s) => ({
        key: s.id,
        mapping: undefined as CurriculumSubjectMapping | undefined,
        subject: s,
        name: s.name,
        nameBn: s.nameBn || s.name,
        code: s.code || '',
        fullMarks: Number(s.fullMarks) || 100,
        passMarks: Number(s.passMarks) || 33,
        cqMarks: Number(s.cqMarks ?? 70),
        mcqMarks: Number(s.mcqMarks ?? 30),
      }));
  }, [
    sortedClasses,
    selectedClassId,
    selectedGroupId,
    academicGroups,
    curriculumMappings,
    defaultCurriculumId,
    subjects,
  ]);

  useEffect(() => {
    if (
      availableSubjectEntries.length > 0 &&
      !availableSubjectEntries.some((s) => s.key === selectedSubjectKey)
    ) {
      setSelectedSubjectKey(availableSubjectEntries[0].key);
    }
  }, [availableSubjectEntries, selectedSubjectKey]);

  const currentSubjectMeta = useMemo(
    () =>
      availableSubjectEntries.find((s) => s.key === selectedSubjectKey) ||
      availableSubjectEntries[0] ||
      null,
    [availableSubjectEntries, selectedSubjectKey]
  );

  // Matching Syllabus entries from SyllabusManager
  const matchingSyllabi = useMemo(() => {
    if (!currentSubjectMeta) return [];
    return (syllabi || []).filter(
      (syl) =>
        (!selectedClassId || syl.classId === selectedClassId) &&
        (syl.subjectId === currentSubjectMeta.key ||
          syl.subjectId === currentSubjectMeta.code ||
          syl.subjectNameBn === currentSubjectMeta.nameBn ||
          syl.subjectNameEn === currentSubjectMeta.name)
    );
  }, [syllabi, selectedClassId, currentSubjectMeta]);

  const createInitialPayload = (): ExamQuestionPaperPayload => {
    const cq = currentSubjectMeta ? currentSubjectMeta.cqMarks : 70;
    const mcq = currentSubjectMeta ? currentSubjectMeta.mcqMarks : 30;
    const full = currentSubjectMeta ? currentSubjectMeta.fullMarks : cq + mcq || 100;
    const mode: ExamQuestionPaperPayload['formatMode'] =
      cq === 0 && mcq > 0 ? 'mcq_omr_only' : 'cq_mcq';

    return {
      id: generateId('qpaper_'),
      examId: effectiveExamId,
      session: selectedSession,
      classId: selectedClassId,
      groupId: selectedGroupId !== 'all' ? selectedGroupId : undefined,
      subjectMappingId: currentSubjectMeta?.key,
      subjectCode: currentSubjectMeta?.code || '',
      subjectName: currentSubjectMeta?.name || '',
      subjectNameBn: currentSubjectMeta?.nameBn || '',
      formatMode: mode,
      setCode: 'ক',
      examDurationText:
        mode === 'mcq_omr_only'
          ? isBn
            ? '৩০ মিনিট'
            : '30 Minutes'
          : isBn
          ? '২ ঘণ্টা ৩০ মিনিট'
          : '2 Hours 30 Mins',
      mcqDurationText: mcq > 0 ? (isBn ? `${fmt(mcq)} মিনিট` : `${mcq} Mins`) : '',
      fullMarks: full,
      cqMarks: cq,
      mcqMarks: mcq,
      passMarks: currentSubjectMeta?.passMarks ?? 33,
      cqInstruction:
        cq >= 70
          ? 'নিচের উদ্দীপকগুলো পড় এবং যেকোনো ৭টি প্রশ্নের উত্তর দাও'
          : cq > 0
          ? 'যেকোনো ৫টি প্রশ্নের উত্তর দাও'
          : '',
      mcqInstruction:
        mcq > 0
          ? `সকল প্রশ্নের উত্তর দাও। প্রতিটি প্রশ্নের মান ১। উত্তরপত্রে (OMR) সঠিক বৃত্তটি কালো কালির কলম দিয়ে সম্পূর্ণ ভরাট কর।`
          : '',
      specialNote: 'প্রশ্নপত্রে কোনো প্রকার দাগ বা চিহ্ন দেওয়া সম্পূর্ণ নিষেধ।',
      omrTotalQuestions: mcq > 0 ? mcq : 30,
      omrOptionStyle: isBn ? 'bn' : 'en',
      omrIncludeRollGrid: true,
      omrIncludeRegGrid: false,
      omrIncludeSetCode: true,
      omrIncludeSubjectCode: true,
      cqQuestions: [],
      mcqQuestions: [],
      updatedAt: new Date().toISOString(),
    };
  };

  const [paper, setPaper] = useState<ExamQuestionPaperPayload>(createInitialPayload);

  // Sync metadata automatically when switching subject (unless loading saved paper)
  const applyCurriculumStructure = (scaffoldEmptySlots: boolean) => {
    if (!currentSubjectMeta) {
      toast.error(isBn ? 'প্রথমে কারিকুলাম থেকে একটি বিষয় নির্বাচন করুন।' : 'Select a subject first.');
      return;
    }

    const cq = currentSubjectMeta.cqMarks;
    const mcq = currentSubjectMeta.mcqMarks;
    const full = currentSubjectMeta.fullMarks || cq + mcq;
    const nextMode: ExamQuestionPaperPayload['formatMode'] =
      cq === 0 && mcq > 0
        ? 'mcq_omr_only'
        : cq > 0 && mcq === 0
        ? 'written_short_mcq'
        : paper.formatMode === 'mcq_omr_only'
        ? 'cq_mcq'
        : paper.formatMode;

    let nextCqQuestions = paper.cqQuestions;
    let nextMcqQuestions = paper.mcqQuestions;

    if (scaffoldEmptySlots) {
      if (cq > 0) {
        const defaultCqCount = cq >= 70 ? 11 : cq >= 50 ? 8 : Math.max(1, Math.round(cq / 10));
        const isBoardCq = nextMode === 'cq_mcq' || nextMode === 'madrasah_combined';
        nextCqQuestions = Array.from({ length: defaultCqCount }, (_, idx) => ({
          id: generateId('cq_'),
          order: idx + 1,
          stemText: '',
          ...(isBoardCq
            ? {
                partA: '',
                partB: '',
                partC: '',
                partD: '',
                marksA: 1,
                marksB: 2,
                marksC: 3,
                marksD: 4,
              }
            : {}),
          totalMarks: 10,
        }));
      } else {
        nextCqQuestions = [];
      }

      if (mcq > 0) {
        const targetMcqCount = Math.min(100, Math.max(1, mcq));
        nextMcqQuestions = Array.from({ length: targetMcqCount }, (_, idx) => ({
          id: generateId('mcq_'),
          order: idx + 1,
          questionText: '',
          optionA: '',
          optionB: '',
          optionC: '',
          optionD: '',
          correctOption: 'A',
        }));
      } else {
        nextMcqQuestions = [];
      }
    }

    setPaper((prev) => ({
      ...prev,
      examId: effectiveExamId,
      session: selectedSession,
      classId: selectedClassId,
      groupId: selectedGroupId !== 'all' ? selectedGroupId : undefined,
      subjectMappingId: currentSubjectMeta.key,
      subjectCode: currentSubjectMeta.code,
      subjectName: currentSubjectMeta.name,
      subjectNameBn: currentSubjectMeta.nameBn,
      formatMode: nextMode,
      fullMarks: full,
      cqMarks: cq,
      mcqMarks: mcq,
      passMarks: currentSubjectMeta.passMarks,
      omrTotalQuestions: mcq > 0 ? mcq : prev.omrTotalQuestions || 30,
      cqQuestions: nextCqQuestions,
      mcqQuestions: nextMcqQuestions,
      updatedAt: new Date().toISOString(),
    }));

    toast.success(
      scaffoldEmptySlots
        ? isBn
          ? `${currentSubjectMeta.nameBn}-এর কারিকুলাম অনুযায়ী প্রশ্ন ও OMR কাঠামো তৈরি হয়েছে।`
          : 'Question & OMR structure generated from curriculum.'
        : isBn
        ? 'কারিকুলাম নম্বর সেট করা হয়েছে।'
        : 'Curriculum marks applied.'
    );
  };

  // Auto-update basic subject link when subject changes & paper has no unsaved questions
  useEffect(() => {
    if (!currentSubjectMeta) return;
    setPaper((prev) => {
      if (prev.subjectMappingId === currentSubjectMeta.key) return prev;
      return {
        ...prev,
        examId: effectiveExamId,
        session: selectedSession,
        classId: selectedClassId,
        groupId: selectedGroupId !== 'all' ? selectedGroupId : undefined,
        subjectMappingId: currentSubjectMeta.key,
        subjectCode: currentSubjectMeta.code,
        subjectName: currentSubjectMeta.name,
        subjectNameBn: currentSubjectMeta.nameBn,
        fullMarks: currentSubjectMeta.fullMarks,
        cqMarks: currentSubjectMeta.cqMarks,
        mcqMarks: currentSubjectMeta.mcqMarks,
        passMarks: currentSubjectMeta.passMarks,
        omrTotalQuestions:
          currentSubjectMeta.mcqMarks > 0
            ? currentSubjectMeta.mcqMarks
            : prev.omrTotalQuestions,
      };
    });
  }, [currentSubjectMeta, effectiveExamId, selectedSession, selectedClassId, selectedGroupId]);

  const classLabel = useMemo(() => {
    const cls = sortedClasses.find((c) => c.id === (paper.classId || selectedClassId));
    return cls ? (isBn ? cls.nameBn || cls.name : cls.name) : '';
  }, [sortedClasses, paper.classId, selectedClassId, isBn]);

  const groupLabel = useMemo(() => {
    const gid = paper.groupId || selectedGroupId;
    if (!gid || gid === 'all') return '';
    const grp = (academicGroups || []).find((g) => g.id === gid);
    return grp ? (isBn ? grp.nameBn || grp.name : grp.name) : '';
  }, [academicGroups, paper.groupId, selectedGroupId, isBn]);

  // Add / Update / Remove CQ Questions
  const handleAddCqQuestion = () => {
    const isBoardCq = paper.formatMode === 'cq_mcq' || paper.formatMode === 'madrasah_combined';
    const nextItem: ExamQuestionCqItem = {
      id: generateId('cq_'),
      order: paper.cqQuestions.length + 1,
      stemText: '',
      ...(isBoardCq
        ? {
            partA: '',
            partB: '',
            partC: '',
            partD: '',
            marksA: 1,
            marksB: 2,
            marksC: 3,
            marksD: 4,
          }
        : {}),
      totalMarks: 10,
    };
    setPaper((prev) => ({
      ...prev,
      cqQuestions: [...prev.cqQuestions, nextItem],
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateCqQuestion = (id: string, patch: Partial<ExamQuestionCqItem>) => {
    setPaper((prev) => ({
      ...prev,
      cqQuestions: prev.cqQuestions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const removeCqQuestion = (id: string) => {
    setPaper((prev) => ({
      ...prev,
      cqQuestions: prev.cqQuestions
        .filter((q) => q.id !== id)
        .map((q, i) => ({ ...q, order: i + 1 })),
      updatedAt: new Date().toISOString(),
    }));
  };

  // Add / Update / Remove MCQ Questions
  const handleAddMcqQuestion = () => {
    const nextItem: ExamQuestionMcqItem = {
      id: generateId('mcq_'),
      order: paper.mcqQuestions.length + 1,
      questionText: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctOption: 'A',
    };
    setPaper((prev) => ({
      ...prev,
      mcqQuestions: [...prev.mcqQuestions, nextItem],
      omrTotalQuestions: Math.max(prev.omrTotalQuestions, prev.mcqQuestions.length + 1),
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateMcqQuestion = (id: string, patch: Partial<ExamQuestionMcqItem>) => {
    setPaper((prev) => ({
      ...prev,
      mcqQuestions: prev.mcqQuestions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const removeMcqQuestion = (id: string) => {
    setPaper((prev) => ({
      ...prev,
      mcqQuestions: prev.mcqQuestions
        .filter((q) => q.id !== id)
        .map((q, i) => ({ ...q, order: i + 1 })),
      updatedAt: new Date().toISOString(),
    }));
  };

  // Save to Dexie
  const handleSavePaper = async () => {
    const now = new Date().toISOString();
    const updatedPaper: ExamQuestionPaperPayload = {
      ...paper,
      examId: effectiveExamId,
      session: selectedSession,
      updatedAt: now,
    };
    const record: ExamOperationRecord = {
      id: updatedPaper.id,
      examId: effectiveExamId,
      session: selectedSession,
      recordType: 'question_paper',
      date: now.slice(0, 10),
      subjectName: updatedPaper.subjectNameBn || updatedPaper.subjectName,
      questionPaper: updatedPaper,
      updatedAt: now,
    };
    await db.examOperationRecords.put(record);
    setPaper(updatedPaper);
    toast.success(isBn ? 'প্রশ্নপত্র ও OMR সেটাপ সংরক্ষিত হয়েছে।' : 'Question paper & OMR saved.');
  };

  const handleLoadSaved = (rec: ExamOperationRecord) => {
    if (!rec.questionPaper) return;
    setPaper(rec.questionPaper);
    setSelectedClassId(rec.questionPaper.classId);
    setSelectedGroupId(rec.questionPaper.groupId || 'all');
    if (rec.questionPaper.subjectMappingId) {
      setSelectedSubjectKey(rec.questionPaper.subjectMappingId);
    }
    toast.success(isBn ? 'সংরক্ষিত প্রশ্নপত্র লোড হয়েছে।' : 'Saved question paper loaded.');
  };

  const handleDeleteSaved = async (id: string) => {
    await db.examOperationRecords.delete(id);
    toast.success(isBn ? 'সংরক্ষিত প্রশ্নপত্র মুছে ফেলা হয়েছে।' : 'Deleted saved paper.');
  };

  const triggerDirectPrint = (target: PrintTarget) => {
    setPrintTarget(target);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleExportPdf = async (target: PrintTarget) => {
    setIsExporting(true);
    try {
      const commonProps = {
        paper,
        institution,
        examTerm: currentExam,
        classNameLabel: classLabel,
        groupNameLabel: groupLabel || undefined,
        staff,
        isBn,
      };
      if (target === 'omr') {
        await exportOmrSheetPdf(commonProps);
      } else if (target === 'answer-key') {
        await exportAnswerKeyPdf(commonProps);
      } else {
        await exportQuestionPaperPdf(commonProps);
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-hidden print:block print:h-auto print:overflow-visible">
      {/* Main Interactive Workspace (Hidden while Printing) */}
      <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto pr-0.5 print:hidden">
        {/* Curriculum-Linked Question Setup Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-indigo-600" />
                <span>
                  {isBn
                    ? 'প্রশ্নপত্র ও OMR শীট সেটাপ বক্স (কারিকুলাম অনুযায়ী)'
                    : 'Question Paper & OMR Setup Box (Curriculum Linked)'}
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isBn
                  ? `${currentExam?.nameBn || currentExam?.name || 'পরীক্ষা'} (${fmt(selectedSession)}) — শ্রেণি ও বিষয় নির্বাচন করলে কারিকুলামের পূর্ণমান অনুযায়ী প্রশ্ন ও OMR প্রস্তুত হবে।`
                  : 'Select class & subject to configure marks, format, and OMR bubbles directly from curriculum.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyCurriculumStructure(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isBn ? 'কারিকুলাম অনুযায়ী কাঠামো তৈরি' : 'Build from Curriculum'}</span>
              </button>
              <button
                type="button"
                onClick={handleSavePaper}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-2xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isBn ? 'সংরক্ষণ করুন' : 'Save Paper'}</span>
              </button>
            </div>
          </div>

          {/* Row 1: Class, Group, Subject, Format Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isBn ? 'শ্রেণি' : 'Class'}
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 bg-white font-semibold"
              >
                {sortedClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isBn ? c.nameBn || c.name : c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isBn ? 'বিভাগ / গ্রুপ' : 'Group'}
              </label>
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 bg-white font-semibold"
              >
                <option value="all">{isBn ? 'সকল বিভাগ (সাধারণ)' : 'All / General'}</option>
                {(academicGroups || []).map((g) => (
                  <option key={g.id} value={g.id}>
                    {isBn ? g.nameBn || g.name : g.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isBn ? 'বিষয় (কারিকুলাম থেকে)' : 'Curriculum Subject'}
              </label>
              <select
                value={selectedSubjectKey}
                onChange={(e) => setSelectedSubjectKey(e.target.value)}
                className="w-full rounded-lg border border-indigo-300 bg-indigo-50/40 px-2.5 py-2 font-bold text-indigo-950"
              >
                {availableSubjectEntries.length === 0 ? (
                  <option value="">{isBn ? 'কোনো বিষয় পাওয়া যায়নি' : 'No subjects'}</option>
                ) : (
                  availableSubjectEntries.map((s) => (
                    <option key={s.key} value={s.key}>
                      {isBn ? s.nameBn : s.name} {s.code ? `(${fmt(s.code)})` : ''} — {fmt(s.fullMarks)}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isBn ? 'প্রশ্নের ধরন ও ফরম্যাট' : 'Question Format'}
              </label>
              <select
                value={paper.formatMode}
                onChange={(e) =>
                  setPaper((p) => ({
                    ...p,
                    formatMode: e.target.value as ExamQuestionPaperPayload['formatMode'],
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 bg-white font-semibold"
              >
                {FORMAT_MODES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {isBn ? m.labelBn : m.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Marks Breakdown, Set Code, Duration */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                {isBn ? 'পূর্ণমান' : 'Full Marks'}
              </label>
              <input
                type="number"
                min={1}
                value={paper.fullMarks}
                onChange={(e) => setPaper((p) => ({ ...p, fullMarks: Number(e.target.value) || 0 }))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                {isBn ? 'CQ / লিখিত নম্বর' : 'Written / CQ Marks'}
              </label>
              <input
                type="number"
                min={0}
                value={paper.cqMarks}
                onChange={(e) => setPaper((p) => ({ ...p, cqMarks: Number(e.target.value) || 0 }))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                {isBn ? 'MCQ / OMR নম্বর' : 'MCQ / OMR Marks'}
              </label>
              <input
                type="number"
                min={0}
                value={paper.mcqMarks}
                onChange={(e) => {
                  const val = Number(e.target.value) || 0;
                  setPaper((p) => ({
                    ...p,
                    mcqMarks: val,
                    omrTotalQuestions: val > 0 ? val : p.omrTotalQuestions,
                  }));
                }}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                {isBn ? 'সেট কোড' : 'Set Code'}
              </label>
              <select
                value={paper.setCode}
                onChange={(e) =>
                  setPaper((p) => ({ ...p, setCode: e.target.value as 'ক' | 'খ' | 'গ' | 'ঘ' }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white font-bold"
              >
                {(['ক', 'খ', 'গ', 'ঘ'] as const).map((s) => (
                  <option key={s} value={s}>
                    {isBn ? `সেট - ${s}` : `Set - ${s}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                {isBn ? 'মোট সময়' : 'Exam Time'}
              </label>
              <input
                type="text"
                value={paper.examDurationText}
                onChange={(e) => setPaper((p) => ({ ...p, examDurationText: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 mb-1">
                {isBn ? 'MCQ সময়' : 'MCQ Time'}
              </label>
              <input
                type="text"
                value={paper.mcqDurationText || ''}
                onChange={(e) => setPaper((p) => ({ ...p, mcqDurationText: e.target.value }))}
                placeholder="৩০ মিনিট"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
              />
            </div>
          </div>

          {/* Syllabus Reference Pill if available */}
          {matchingSyllabi.length > 0 && (
            <div className="bg-teal-50 border border-teal-200 rounded-lg px-3 py-2 text-[11px] text-teal-900 flex flex-wrap items-center gap-2">
              <BookOpen className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="font-bold">
                {isBn ? 'নির্ধারিত সিলেবাস অধ্যায়:' : 'Linked Syllabus Topics:'}
              </span>
              <span className="text-teal-800">
                {matchingSyllabi
                  .map((s) => `${s.unitTitleBn}${s.topicsBn ? `: ${s.topicsBn}` : ''}`)
                  .filter(Boolean)
                  .join(' • ')}
              </span>
            </div>
          )}

          {/* Saved Papers Strip */}
          {savedRecords.length > 0 && (
            <div className="pt-1 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-bold text-slate-600 inline-flex items-center gap-1">
                <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                {isBn ? 'সংরক্ষিত প্রশ্নপত্র:' : 'Saved Papers:'}
              </span>
              {savedRecords.map((rec) => {
                const qp = rec.questionPaper!;
                const isLoaded = qp.id === paper.id;
                return (
                  <div
                    key={rec.id}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border ${
                      isLoaded
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-800 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadSaved(rec)}
                      className="cursor-pointer hover:underline"
                    >
                      {qp.subjectNameBn || qp.subjectName} ({isBn ? `সেট ${qp.setCode}` : qp.setCode})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(rec.id)}
                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      title={isBn ? 'মুছুন' : 'Delete'}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-1.5 rounded-xl border border-slate-200">
          <div className="flex flex-wrap gap-1">
            {paper.formatMode !== 'mcq_omr_only' && (
              <button
                type="button"
                onClick={() => setActiveTab('cq')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'cq'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? `১. সৃজনশীল / লিখিত (${fmt(paper.cqQuestions.length)})`
                    : `1. Written / CQ (${paper.cqQuestions.length})`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('mcq')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'mcq'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {isBn
                  ? `২. বহুনির্বাচনি MCQ (${fmt(paper.mcqQuestions.length)})`
                  : `2. MCQ (${paper.mcqQuestions.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('omr')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'omr'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isBn ? '৩. OMR শীট ও প্রিন্ট' : '3. OMR Sheet & Print'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isBn ? '৪. প্রশ্নপত্র প্রিভিউ ও প্রিন্ট' : '4. Question Preview & Print'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => triggerDirectPrint('question')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isBn ? 'প্রশ্ন প্রিন্ট' : 'Print Paper'}</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExportPdf('question')}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isBn ? 'প্রশ্ন PDF' : 'Paper PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDirectPrint('omr')}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isBn ? 'OMR প্রিন্ট' : 'Print OMR'}</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExportPdf('omr')}
              className="px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isBn ? 'OMR PDF' : 'OMR PDF'}</span>
            </button>
          </div>
        </div>

        {/* Tab 1: CQ / Written Question Builder */}
        {activeTab === 'cq' && paper.formatMode !== 'mcq_omr_only' && (
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isBn ? 'লিখিত / সৃজনশীল নির্দেশনা' : 'Written Section Instruction'}
                </label>
                <input
                  type="text"
                  value={paper.cqInstruction}
                  onChange={(e) => setPaper((p) => ({ ...p, cqInstruction: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isBn ? 'বিশেষ দ্রষ্টব্য (প্রশ্নপত্রের শীর্ষে)' : 'Special Note'}
                </label>
                <input
                  type="text"
                  value={paper.specialNote || ''}
                  onChange={(e) => setPaper((p) => ({ ...p, specialNote: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-800">
                {isBn
                  ? `প্রশ্ন তালিকা (${fmt(paper.cqQuestions.length)}টি)`
                  : `Questions (${paper.cqQuestions.length})`}
              </div>
              <button
                type="button"
                onClick={handleAddCqQuestion}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBn ? 'নতুন প্রশ্ন যোগ করুন' : 'Add Question'}</span>
              </button>
            </div>

            {paper.cqQuestions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                {isBn
                  ? 'উপরের "কারিকুলাম অনুযায়ী কাঠামো তৈরি" অথবা "নতুন প্রশ্ন যোগ করুন" বাটনে ক্লিক করে লিখিত/সৃজনশীল প্রশ্ন যোগ করুন।'
                  : 'Click "Build from Curriculum" or "Add Question" to start creating written questions.'}
              </div>
            ) : (
              <div className="space-y-3">
                {paper.cqQuestions.map((q, idx) => {
                  const isBoardCq =
                    paper.formatMode === 'cq_mcq' || paper.formatMode === 'madrasah_combined';
                  return (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-indigo-800">
                          {isBn ? `প্রশ্ন নং ${fmt(idx + 1)}` : `Question #${idx + 1}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                            <span>{isBn ? 'নম্বর:' : 'Marks:'}</span>
                            <input
                              type="number"
                              min={1}
                              value={q.totalMarks}
                              onChange={(e) =>
                                updateCqQuestion(q.id, { totalMarks: Number(e.target.value) || 1 })
                              }
                              className="w-14 rounded border border-slate-300 px-1.5 py-0.5 text-center font-mono font-bold bg-white"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => removeCqQuestion(q.id)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                            title={isBn ? 'মুছুন' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={q.stemText}
                        onChange={(e) => updateCqQuestion(q.id, { stemText: e.target.value })}
                        placeholder={
                          isBoardCq
                            ? isBn
                              ? 'উদ্দীপক / মূল বর্ণনা লিখুন...'
                              : 'Enter question stem...'
                            : isBn
                            ? 'মূল প্রশ্ন লিখুন...'
                            : 'Enter question...'
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
                      />

                      {isBoardCq && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {(
                            [
                              ['partA', 'marksA', 'ক (জ্ঞানমূলক)', 1],
                              ['partB', 'marksB', 'খ (অনুধাবনমূলক)', 2],
                              ['partC', 'marksC', 'গ (প্রয়োগমূলক)', 3],
                              ['partD', 'marksD', 'ঘ (উচ্চতর দক্ষতা)', 4],
                            ] as const
                          ).map(([textKey, markKey, label, defMark]) => (
                            <div key={textKey} className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={(q[textKey] as string) || ''}
                                onChange={(e) =>
                                  updateCqQuestion(q.id, { [textKey]: e.target.value })
                                }
                                placeholder={label}
                                className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                              />
                              <input
                                type="number"
                                min={0}
                                value={Number(q[markKey] ?? defMark)}
                                onChange={(e) =>
                                  updateCqQuestion(q.id, {
                                    [markKey]: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-12 rounded-lg border border-slate-300 px-1.5 py-1.5 text-center font-mono bg-white"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: MCQ Question Builder */}
        {activeTab === 'mcq' && (
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="text-xs">
              <label className="block font-bold text-slate-700 mb-1">
                {isBn ? 'বহুনির্বাচনি (MCQ) অংশের নির্দেশনা' : 'MCQ Section Instruction'}
              </label>
              <input
                type="text"
                value={paper.mcqInstruction}
                onChange={(e) => setPaper((p) => ({ ...p, mcqInstruction: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-800">
                {isBn
                  ? `MCQ প্রশ্ন তালিকা (${fmt(paper.mcqQuestions.length)}টি)`
                  : `MCQ Questions (${paper.mcqQuestions.length})`}
              </div>
              <div className="flex flex-wrap gap-2">
                {paper.mcqQuestions.length > 0 && (
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleExportPdf('answer-key')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isBn ? 'উত্তর সংকেত PDF' : 'Answer Key PDF'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAddMcqQuestion}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isBn ? 'নতুন MCQ যোগ করুন' : 'Add MCQ'}</span>
                </button>
              </div>
            </div>

            {paper.mcqQuestions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                {isBn
                  ? 'উপরের "কারিকুলাম অনুযায়ী কাঠামো তৈরি" অথবা "নতুন MCQ যোগ করুন" বাটনে ক্লিক করে বহুনির্বাচনি প্রশ্ন তৈরি করুন।'
                  : 'Click "Build from Curriculum" or "Add MCQ" to create MCQ items.'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {paper.mcqQuestions.map((m, idx) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-indigo-800">
                        {isBn ? `MCQ ${fmt(idx + 1)}` : `MCQ #${idx + 1}`}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <span>{isBn ? 'সঠিক উত্তর:' : 'Answer:'}</span>
                          <select
                            value={m.correctOption}
                            onChange={(e) =>
                              updateMcqQuestion(m.id, {
                                correctOption: e.target.value as 'A' | 'B' | 'C' | 'D',
                              })
                            }
                            className="rounded border border-emerald-300 bg-white px-2 py-0.5 font-bold"
                          >
                            <option value="A">{paper.omrOptionStyle === 'bn' ? 'ক' : 'A'}</option>
                            <option value="B">{paper.omrOptionStyle === 'bn' ? 'খ' : 'B'}</option>
                            <option value="C">{paper.omrOptionStyle === 'bn' ? 'গ' : 'C'}</option>
                            <option value="D">{paper.omrOptionStyle === 'bn' ? 'ঘ' : 'D'}</option>
                          </select>
                        </label>
                        <button
                          type="button"
                          onClick={() => removeMcqQuestion(m.id)}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={m.questionText}
                      onChange={(e) => updateMcqQuestion(m.id, { questionText: e.target.value })}
                      placeholder={isBn ? 'বহুনির্বাচনি প্রশ্নটি লিখুন...' : 'Enter MCQ question...'}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 bg-white font-semibold"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {(
                        [
                          ['optionA', paper.omrOptionStyle === 'bn' ? 'ক)' : 'A)'],
                          ['optionB', paper.omrOptionStyle === 'bn' ? 'খ)' : 'B)'],
                          ['optionC', paper.omrOptionStyle === 'bn' ? 'গ)' : 'C)'],
                          ['optionD', paper.omrOptionStyle === 'bn' ? 'ঘ)' : 'D)'],
                        ] as const
                      ).map(([field, optLabel]) => (
                        <div key={field} className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-600 shrink-0">{optLabel}</span>
                          <input
                            type="text"
                            value={m[field]}
                            onChange={(e) => updateMcqQuestion(m.id, { [field]: e.target.value })}
                            placeholder={isBn ? 'অপশন' : 'Option'}
                            className="w-full rounded-lg border border-slate-300 px-2 py-1 bg-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: OMR Sheet Setup & Live Preview */}
        {activeTab === 'omr' && (
          <div className="space-y-3">
            <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isBn ? 'OMR মোট প্রশ্ন (বৃত্ত সারি)' : 'OMR Question Count'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={paper.omrTotalQuestions}
                    onChange={(e) =>
                      setPaper((p) => ({
                        ...p,
                        omrTotalQuestions: Math.max(10, Math.min(100, Number(e.target.value) || 30)),
                      }))
                    }
                    className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono font-bold"
                  />
                  {[20, 30, 40, 50, 100].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setPaper((p) => ({ ...p, omrTotalQuestions: cnt }))}
                      className={`px-2 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                        paper.omrTotalQuestions === cnt
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {fmt(cnt)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isBn ? 'বৃত্তের অক্ষর স্টাইল' : 'Bubble Label Style'}
                </label>
                <select
                  value={paper.omrOptionStyle}
                  onChange={(e) =>
                    setPaper((p) => ({ ...p, omrOptionStyle: e.target.value as 'bn' | 'en' }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white font-semibold"
                >
                  <option value="bn">{isBn ? 'বাংলা (ক, খ, গ, ঘ)' : 'Bengali (ক, খ, গ, ঘ)'}</option>
                  <option value="en">{isBn ? 'ইংরেজি (A, B, C, D)' : 'English (A, B, C, D)'}</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-4 sm:pt-5">
                {(
                  [
                    ['omrIncludeRollGrid', isBn ? 'রোল নম্বর গ্রিড' : 'Roll Grid'],
                    ['omrIncludeRegGrid', isBn ? 'রেজি./আইডি গ্রিড' : 'Reg/ID Grid'],
                    ['omrIncludeSubjectCode', isBn ? 'বিষয় কোড গ্রিড' : 'Subject Code'],
                    ['omrIncludeSetCode', isBn ? 'সেট কোড বৃত্ত' : 'Set Code'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(paper[key])}
                      onChange={(e) => setPaper((p) => ({ ...p, [key]: e.target.checked }))}
                      className="rounded border-slate-300 text-emerald-600"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-slate-100 rounded-xl border border-slate-200 p-4 overflow-x-auto flex justify-center">
              <div className="shadow-md border border-slate-300">
                <OmrSheetPrintSheet
                  paper={paper}
                  institution={institution}
                  examTerm={currentExam}
                  classNameLabel={classLabel}
                  groupNameLabel={groupLabel || undefined}
                  staff={staff}
                  isBn={isBn}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Full Question Paper Live A4 Preview */}
        {activeTab === 'preview' && (
          <div className="bg-slate-100 rounded-xl border border-slate-200 p-4 overflow-x-auto flex justify-center">
            <div className="shadow-md border border-slate-300">
              <QuestionPaperPrintSheet
                paper={paper}
                institution={institution}
                examTerm={currentExam}
                classNameLabel={classLabel}
                groupNameLabel={groupLabel || undefined}
                staff={staff}
                isBn={isBn}
              />
            </div>
          </div>
        )}
      </div>

      {/* Dedicated A4 Print Container (Visible ONLY during window.print()) */}
      <div className="hidden print:block">
        {printTarget === 'omr' ? (
          <OmrSheetPrintSheet
            paper={paper}
            institution={institution}
            examTerm={currentExam}
            classNameLabel={classLabel}
            groupNameLabel={groupLabel || undefined}
            staff={staff}
            isBn={isBn}
          />
        ) : printTarget === 'answer-key' ? (
          <AnswerKeyPrintSheet
            paper={paper}
            institution={institution}
            examTerm={currentExam}
            classNameLabel={classLabel}
            groupNameLabel={groupLabel || undefined}
            staff={staff}
            isBn={isBn}
          />
        ) : (
          <QuestionPaperPrintSheet
            paper={paper}
            institution={institution}
            examTerm={currentExam}
            classNameLabel={classLabel}
            groupNameLabel={groupLabel || undefined}
            staff={staff}
            isBn={isBn}
          />
        )}
      </div>
    </div>
  );
};
