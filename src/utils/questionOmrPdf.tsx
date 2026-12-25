import React from 'react';
import { ExamTerm, Institution, StaffMember } from '../types';
import { ExamQuestionPaperPayload } from '../types/institutionalOperations';
import { toBengaliNumber } from './bengaliUtils';
import {
  exportReactElementToPdf,
  formatInstitutionAddressLine,
  resolveHeadmasterSignatory,
} from './institutionalPrintPdf';

interface PrintableBaseProps {
  paper: ExamQuestionPaperPayload;
  institution?: Institution | null;
  examTerm?: ExamTerm | null;
  classNameLabel: string;
  groupNameLabel?: string;
  staff?: StaffMember[] | null;
  isBn?: boolean;
}

const FONT_FAMILY = "'Noto Serif Bengali', 'SolaimanLipi', 'Kalpurush', sans-serif";

const optionLetterBn = (opt: 'A' | 'B' | 'C' | 'D', style: 'bn' | 'en') => {
  if (style === 'en') return opt;
  return opt === 'A' ? 'ক' : opt === 'B' ? 'খ' : opt === 'C' ? 'গ' : 'ঘ';
};

export const QuestionPaperPrintSheet: React.FC<PrintableBaseProps> = ({
  paper,
  institution,
  examTerm,
  classNameLabel,
  groupNameLabel,
  isBn = true,
}) => {
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));
  const instName = isBn
    ? institution?.nameBn || institution?.name || 'বিদ্যাগৃহ শিক্ষা প্রতিষ্ঠান'
    : institution?.name || institution?.nameBn || 'Institution Name';
  const instAddress = formatInstitutionAddressLine(institution, isBn);
  const examTitle = isBn
    ? examTerm?.nameBn || examTerm?.name || 'বার্ষিক / সাময়িক পরীক্ষা'
    : examTerm?.name || examTerm?.nameBn || 'Examination';
  const subjectTitle = isBn
    ? paper.subjectNameBn || paper.subjectName
    : paper.subjectName || paper.subjectNameBn;

  const hasCq =
    paper.formatMode !== 'mcq_omr_only' &&
    (paper.cqQuestions.length > 0 || paper.cqMarks > 0);
  const hasMcq = paper.mcqQuestions.length > 0 || paper.mcqMarks > 0;

  return (
    <div
      style={{
        width: '794px',
        minHeight: '1123px',
        background: '#ffffff',
        color: '#0f172a',
        fontFamily: FONT_FAMILY,
        padding: '32px 38px',
        boxSizing: 'border-box',
      }}
    >
      {/* Official Exam Paper Header */}
      <div
        style={{
          borderBottom: '2px solid #0f172a',
          paddingBottom: '10px',
          marginBottom: '14px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>
          {instName}
        </div>
        {instAddress && (
          <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
            {instAddress}
          </div>
        )}
        <div
          style={{
            marginTop: '6px',
            fontSize: '15px',
            fontWeight: 700,
            color: '#0f172a',
          }}
        >
          {examTitle} — {fmt(paper.session)}
        </div>
        <div
          style={{
            marginTop: '4px',
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '14px',
            fontSize: '13px',
            fontWeight: 700,
          }}
        >
          <span>
            {isBn ? 'শ্রেণি' : 'Class'}: {classNameLabel}
          </span>
          {groupNameLabel && (
            <span>
              {isBn ? 'বিভাগ' : 'Group'}: {groupNameLabel}
            </span>
          )}
          <span>
            {isBn ? 'বিষয়' : 'Subject'}: {subjectTitle}
            {paper.subjectCode ? ` (${fmt(paper.subjectCode)})` : ''}
          </span>
        </div>

        <div
          style={{
            marginTop: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12.5px',
            fontWeight: 700,
            borderTop: '1px dashed #94a3b8',
            paddingTop: '6px',
          }}
        >
          <span>
            {isBn ? 'সময়' : 'Time'}: {paper.examDurationText}
          </span>
          <span
            style={{
              border: '1.5px solid #0f172a',
              padding: '2px 10px',
              borderRadius: '4px',
              fontSize: '12px',
            }}
          >
            {isBn ? `সেট কোড: ${paper.setCode}` : `Set: ${paper.setCode}`}
          </span>
          <span>
            {isBn ? 'পূর্ণমান' : 'Full Marks'}: {fmt(paper.fullMarks)}
          </span>
        </div>

        {paper.specialNote && (
          <div
            style={{
              marginTop: '6px',
              fontSize: '11.5px',
              fontStyle: 'italic',
              color: '#1e293b',
            }}
          >
            [{isBn ? 'বিশেষ দ্রষ্টব্য:' : 'Note:'} {paper.specialNote}]
          </div>
        )}
      </div>

      {/* Part A: CQ / Written Section */}
      {hasCq && (
        <div style={{ marginBottom: '18px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              borderBottom: '1px solid #cbd5e1',
              paddingBottom: '4px',
              marginBottom: '8px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 800 }}>
              {paper.formatMode === 'written_short_mcq'
                ? isBn
                  ? 'ক-বিভাগ: রচনামূলক ও সংক্ষিপ্ত প্রশ্ন'
                  : 'Part A: Written & Short Questions'
                : isBn
                ? 'ক-বিভাগ: সৃজনশীল (রচনামূলক) প্রশ্ন'
                : 'Part A: Creative (Written) Questions'}
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 700 }}>
              {isBn ? `নম্বর: ${fmt(paper.cqMarks)}` : `Marks: ${paper.cqMarks}`}
            </div>
          </div>

          {paper.cqInstruction && (
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#1e293b',
                marginBottom: '10px',
              }}
            >
              [{paper.cqInstruction}]
            </div>
          )}

          {paper.cqQuestions.length === 0 ? (
            <div
              style={{
                fontSize: '12px',
                color: '#64748b',
                padding: '10px',
                border: '1px dashed #cbd5e1',
                borderRadius: '6px',
              }}
            >
              {isBn
                ? 'এখনো কোনো সৃজনশীল / লিখিত প্রশ্ন যুক্ত করা হয়নি।'
                : 'No written questions added yet.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {paper.cqQuestions.map((q, idx) => (
                <div key={q.id} style={{ fontSize: '12.5px', lineHeight: 1.55 }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                    <span style={{ fontWeight: 800, minWidth: '22px' }}>
                      {fmt(idx + 1)}।
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ fontWeight: 600, whiteSpace: 'pre-line' }}>
                          {q.stemText || (isBn ? 'উদ্দীপক / মূল প্রশ্ন...' : 'Question stem...')}
                        </span>
                        {!q.partA && !q.partB && !q.partC && !q.partD && (
                          <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                            [{fmt(q.totalMarks)}]
                          </span>
                        )}
                      </div>

                      {(q.partA || q.partB || q.partC || q.partD) && (
                        <div
                          style={{
                            marginTop: '4px',
                            paddingLeft: '8px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                          }}
                        >
                          {q.partA && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                              <span>
                                <strong>{isBn ? 'ক.' : 'a.'}</strong> {q.partA}
                              </span>
                              <span style={{ fontWeight: 700 }}>{fmt(q.marksA ?? 1)}</span>
                            </div>
                          )}
                          {q.partB && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                              <span>
                                <strong>{isBn ? 'খ.' : 'b.'}</strong> {q.partB}
                              </span>
                              <span style={{ fontWeight: 700 }}>{fmt(q.marksB ?? 2)}</span>
                            </div>
                          )}
                          {q.partC && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                              <span>
                                <strong>{isBn ? 'গ.' : 'c.'}</strong> {q.partC}
                              </span>
                              <span style={{ fontWeight: 700 }}>{fmt(q.marksC ?? 3)}</span>
                            </div>
                          )}
                          {q.partD && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                              <span>
                                <strong>{isBn ? 'ঘ.' : 'd.'}</strong> {q.partD}
                              </span>
                              <span style={{ fontWeight: 700 }}>{fmt(q.marksD ?? 4)}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Part B: MCQ Section */}
      {hasMcq && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              borderBottom: '1px solid #cbd5e1',
              paddingBottom: '4px',
              marginBottom: '8px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 800 }}>
              {hasCq
                ? isBn
                  ? 'খ-বিভাগ: বহুনির্বাচনি (MCQ) অভীক্ষা'
                  : 'Part B: Multiple Choice Questions (MCQ)'
                : isBn
                ? 'বহুনির্বাচনি (MCQ) অভীক্ষা'
                : 'Multiple Choice Questions (MCQ)'}
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 700 }}>
              {paper.mcqDurationText ? `${paper.mcqDurationText} • ` : ''}
              {isBn ? `নম্বর: ${fmt(paper.mcqMarks)}` : `Marks: ${paper.mcqMarks}`}
            </div>
          </div>

          {paper.mcqInstruction && (
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#1e293b',
                marginBottom: '10px',
              }}
            >
              [{paper.mcqInstruction}]
            </div>
          )}

          {paper.mcqQuestions.length === 0 ? (
            <div
              style={{
                fontSize: '12px',
                color: '#64748b',
                padding: '10px',
                border: '1px dashed #cbd5e1',
                borderRadius: '6px',
              }}
            >
              {isBn
                ? 'এখনো কোনো বহুনির্বাচনি (MCQ) প্রশ্ন যুক্ত করা হয়নি।'
                : 'No MCQ questions added yet.'}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                columnGap: '22px',
                rowGap: '10px',
              }}
            >
              {paper.mcqQuestions.map((m, idx) => (
                <div
                  key={m.id}
                  style={{
                    fontSize: '12px',
                    lineHeight: 1.45,
                    breakInside: 'avoid',
                    borderBottom: '1px dotted #e2e8f0',
                    paddingBottom: '6px',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>
                    {fmt(idx + 1)}। {m.questionText || (isBn ? 'প্রশ্ন...' : 'Question...')}
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '3px 10px',
                      marginTop: '3px',
                      paddingLeft: '12px',
                    }}
                  >
                    <span>
                      ({optionLetterBn('A', paper.omrOptionStyle)}) {m.optionA}
                    </span>
                    <span>
                      ({optionLetterBn('B', paper.omrOptionStyle)}) {m.optionB}
                    </span>
                    <span>
                      ({optionLetterBn('C', paper.omrOptionStyle)}) {m.optionC}
                    </span>
                    <span>
                      ({optionLetterBn('D', paper.omrOptionStyle)}) {m.optionD}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const BubbleCircle: React.FC<{ label: string; size?: number }> = ({ label, size = 16 }) => (
  <span
    style={{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '9999px',
      border: '1.2px solid #0f172a',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: `${Math.max(8, size - 7)}px`,
      fontWeight: 700,
      lineHeight: 1,
      color: '#0f172a',
      backgroundColor: '#ffffff',
      flexShrink: 0,
    }}
  >
    {label}
  </span>
);

const DigitBubbleMatrix: React.FC<{
  title: string;
  digitsCount: number;
  isBn: boolean;
}> = ({ title, digitsCount, isBn }) => {
  const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return (
    <div
      style={{
        border: '1.4px solid #0f172a',
        borderRadius: '6px',
        padding: '6px 8px',
        backgroundColor: '#ffffff',
      }}
    >
      <div
        style={{
          fontSize: '10.5px',
          fontWeight: 800,
          textAlign: 'center',
          borderBottom: '1px solid #cbd5e1',
          paddingBottom: '3px',
          marginBottom: '5px',
        }}
      >
        {title}
      </div>
      {/* Write-in Boxes */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '3px',
          marginBottom: '5px',
        }}
      >
        {Array.from({ length: digitsCount }).map((_, col) => (
          <div
            key={col}
            style={{
              width: '18px',
              height: '20px',
              border: '1.2px solid #0f172a',
              borderRadius: '2px',
            }}
          />
        ))}
      </div>
      {/* 0-9 Bubbles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5px' }}>
        {digits.map((d) => (
          <div
            key={d}
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '5px',
            }}
          >
            {Array.from({ length: digitsCount }).map((_, col) => (
              <BubbleCircle key={col} label={isBn ? toBengaliNumber(d) : d} size={15} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const OmrSheetPrintSheet: React.FC<PrintableBaseProps> = ({
  paper,
  institution,
  examTerm,
  classNameLabel,
  groupNameLabel,
  isBn = true,
}) => {
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));
  const instName = isBn
    ? institution?.nameBn || institution?.name || 'বিদ্যাগৃহ শিক্ষা প্রতিষ্ঠান'
    : institution?.name || institution?.nameBn || 'Institution Name';
  const instAddress = formatInstitutionAddressLine(institution, isBn);
  const examTitle = isBn
    ? examTerm?.nameBn || examTerm?.name || 'পরীক্ষা'
    : examTerm?.name || examTerm?.nameBn || 'Examination';
  const subjectTitle = isBn
    ? paper.subjectNameBn || paper.subjectName
    : paper.subjectName || paper.subjectNameBn;

  const totalBubbles = Math.max(10, Math.min(100, Number(paper.omrTotalQuestions) || 30));
  const colCount = totalBubbles <= 20 ? 2 : 3;
  const rowsPerCol = Math.ceil(totalBubbles / colCount);
  const columns = Array.from({ length: colCount }, (_, cIdx) => {
    const start = cIdx * rowsPerCol;
    const end = Math.min(totalBubbles, start + rowsPerCol);
    return Array.from({ length: Math.max(0, end - start) }, (__, rIdx) => start + rIdx + 1);
  });

  const optLabels: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

  return (
    <div
      data-pdf-page="omr"
      style={{
        width: '794px',
        height: '1123px',
        background: '#ffffff',
        color: '#0f172a',
        fontFamily: FONT_FAMILY,
        padding: '22px 26px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        border: '2px solid #0f172a',
      }}
    >
      {/* Top OMR Corner Alignment Fiducials & Header */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '6px',
          }}
        >
          <span style={{ width: '14px', height: '14px', background: '#0f172a', display: 'inline-block' }} />
          <div style={{ textAlign: 'center', flex: 1, padding: '0 10px' }}>
            <div style={{ fontSize: '18px', fontWeight: 800 }}>{instName}</div>
            {instAddress && (
              <div style={{ fontSize: '10.5px', color: '#334155' }}>{instAddress}</div>
            )}
            <div
              style={{
                display: 'inline-block',
                marginTop: '3px',
                padding: '2px 12px',
                background: '#0f172a',
                color: '#ffffff',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 800,
              }}
            >
              {isBn ? 'OMR বহুনির্বাচনি উত্তরপত্র (Answer Sheet)' : 'OMR Answer Sheet'}
            </div>
          </div>
          <span style={{ width: '14px', height: '14px', background: '#0f172a', display: 'inline-block' }} />
        </div>

        {/* Exam Metadata Strip */}
        <div
          style={{
            border: '1.3px solid #0f172a',
            borderRadius: '5px',
            padding: '6px 10px',
            fontSize: '11px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '4px 10px',
            marginBottom: '10px',
            background: '#f8fafc',
          }}
        >
          <div>
            <strong>{isBn ? 'পরীক্ষা:' : 'Exam:'}</strong> {examTitle} ({fmt(paper.session)})
          </div>
          <div>
            <strong>{isBn ? 'শ্রেণি:' : 'Class:'}</strong> {classNameLabel}
            {groupNameLabel ? ` (${groupNameLabel})` : ''}
          </div>
          <div>
            <strong>{isBn ? 'বিষয়:' : 'Subject:'}</strong> {subjectTitle}
            {paper.subjectCode ? ` [${fmt(paper.subjectCode)}]` : ''}
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <strong>{isBn ? 'পরীক্ষার্থীর নাম:' : 'Student Name:'}</strong>{' '}
            ...............................................................................
          </div>
          <div>
            <strong>{isBn ? 'তারিখ:' : 'Date:'}</strong> ............................
          </div>
        </div>

        {/* Top Bubble Grids (Roll, Reg/ID, Subject Code, Set Code & Instructions) */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'stretch',
            marginBottom: '12px',
          }}
        >
          {paper.omrIncludeRollGrid && (
            <DigitBubbleMatrix
              title={isBn ? 'রোল নম্বর (Roll No.)' : 'Roll Number'}
              digitsCount={6}
              isBn={isBn}
            />
          )}

          {paper.omrIncludeRegGrid && (
            <DigitBubbleMatrix
              title={isBn ? 'আইডি / রেজি. নম্বর' : 'Student ID / Reg.'}
              digitsCount={8}
              isBn={isBn}
            />
          )}

          {paper.omrIncludeSubjectCode && (
            <DigitBubbleMatrix
              title={isBn ? 'বিষয় কোড' : 'Sub Code'}
              digitsCount={3}
              isBn={isBn}
            />
          )}

          {/* Set Code & Fill Instructions Box */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {paper.omrIncludeSetCode && (
              <div
                style={{
                  border: '1.4px solid #0f172a',
                  borderRadius: '6px',
                  padding: '6px 8px',
                }}
              >
                <div style={{ fontSize: '10.5px', fontWeight: 800, textAlign: 'center', marginBottom: '5px' }}>
                  {isBn ? 'প্রশ্নপত্রের সেট কোড' : 'Question Set Code'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                  {(['ক', 'খ', 'গ', 'ঘ'] as const).map((sc, idx) => {
                    const enSc = ['A', 'B', 'C', 'D'][idx];
                    return (
                      <div key={sc} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
                        <span style={{ fontSize: '10px', fontWeight: 700 }}>
                          {paper.omrOptionStyle === 'bn' ? sc : enSc}
                        </span>
                        <BubbleCircle label={paper.omrOptionStyle === 'bn' ? sc : enSc} size={17} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              style={{
                flex: 1,
                border: '1.2px solid #0f172a',
                borderRadius: '6px',
                padding: '7px 9px',
                fontSize: '10px',
                lineHeight: 1.45,
                background: '#f8fafc',
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: '3px' }}>
                {isBn ? 'বৃত্ত ভরাটের নিয়মাবলি:' : 'Instructions:'}
              </div>
              <div>• {isBn ? 'কালো বলপয়েন্ট কলম দিয়ে সঠিক বৃত্তটি সম্পূর্ণ কালো করুন।' : 'Fill the circle completely with black ballpoint pen.'}</div>
              <div>• {isBn ? 'অর্ধেক ভরাট, টিক (✓) বা ক্রস (✗) চিহ্ন গ্রহণযোগ্য নয়।' : 'Partial fills, ticks, or crosses are invalid.'}</div>
              <div>• {isBn ? 'উত্তরপত্রে কোনো প্রকার ভাঁজ বা অপ্রয়োজনীয় দাগ দেবেন না।' : 'Do not fold or crease this OMR sheet.'}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px', fontWeight: 700 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {isBn ? 'সঠিক:' : 'Right:'}
                  <span style={{ width: '14px', height: '14px', borderRadius: '9999px', background: '#0f172a', display: 'inline-block' }} />
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {isBn ? 'ভুল:' : 'Wrong:'}
                  <BubbleCircle label="✓" size={14} />
                  <BubbleCircle label="✗" size={14} />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Answer Bubbles Matrix */}
        <div
          style={{
            border: '1.5px solid #0f172a',
            borderRadius: '6px',
            padding: '10px 12px',
          }}
        >
          <div
            style={{
              fontSize: '11.5px',
              fontWeight: 800,
              textAlign: 'center',
              marginBottom: '8px',
              borderBottom: '1px solid #cbd5e1',
              paddingBottom: '4px',
            }}
          >
            {isBn
              ? `উত্তরমালা (প্রশ্ন ১ থেকে ${fmt(totalBubbles)} পর্যন্ত)`
              : `Answer Grid (Questions 1 to ${totalBubbles})`}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${colCount}, 1fr)`,
              gap: '14px',
            }}
          >
            {columns.map((nums, cIdx) => (
              <div
                key={cIdx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: totalBubbles > 60 ? '4px' : '6px',
                  borderRight: cIdx < colCount - 1 ? '1px dashed #cbd5e1' : 'none',
                  paddingRight: cIdx < colCount - 1 ? '10px' : '0',
                }}
              >
                {nums.map((qNum) => (
                  <div
                    key={qNum}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 800,
                        minWidth: '24px',
                        textAlign: 'right',
                      }}
                    >
                      {fmt(String(qNum).padStart(2, '0'))}.
                    </span>
                    <div style={{ display: 'flex', gap: '7px', flex: 1, justifyContent: 'space-around' }}>
                      {optLabels.map((op) => (
                        <BubbleCircle
                          key={op}
                          label={optionLetterBn(op, paper.omrOptionStyle)}
                          size={totalBubbles > 60 ? 15 : 17}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Signatures & Marks Box */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '12px',
            paddingTop: '10px',
            borderTop: '1.2px solid #cbd5e1',
            fontSize: '11px',
          }}
        >
          <div style={{ textAlign: 'center', minWidth: '170px' }}>
            <div style={{ borderBottom: '1px solid #0f172a', height: '20px', marginBottom: '3px' }} />
            <strong>{isBn ? 'পরীক্ষার্থীর পূর্ণ স্বাক্ষর' : "Student's Signature"}</strong>
          </div>

          <div
            style={{
              border: '1.2px solid #0f172a',
              borderRadius: '4px',
              padding: '5px 14px',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {isBn ? 'প্রাপ্ত নম্বর:' : 'Obtained Marks:'} ............ / {fmt(paper.mcqMarks || totalBubbles)}
          </div>

          <div style={{ textAlign: 'center', minWidth: '170px' }}>
            <div style={{ borderBottom: '1px solid #0f172a', height: '20px', marginBottom: '3px' }} />
            <strong>{isBn ? 'কক্ষ পরিদর্শকের স্বাক্ষর ও তারিখ' : "Invigilator's Signature"}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AnswerKeyPrintSheet: React.FC<PrintableBaseProps> = ({
  paper,
  institution,
  examTerm,
  classNameLabel,
  groupNameLabel,
  staff,
  isBn = true,
}) => {
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));
  const instName = isBn
    ? institution?.nameBn || institution?.name || 'বিদ্যাগৃহ'
    : institution?.name || institution?.nameBn || 'Institution';
  const examTitle = isBn ? examTerm?.nameBn || examTerm?.name || '' : examTerm?.name || '';
  const subjectTitle = isBn ? paper.subjectNameBn || paper.subjectName : paper.subjectName;
  const signatory = resolveHeadmasterSignatory(institution, staff, isBn);

  return (
    <div
      style={{
        width: '794px',
        minHeight: '1123px',
        background: '#ffffff',
        color: '#0f172a',
        fontFamily: FONT_FAMILY,
        padding: '32px 38px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '10px', marginBottom: '16px' }}>
        <div style={{ fontSize: '19px', fontWeight: 800 }}>{instName}</div>
        <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>
          {examTitle} — {isBn ? 'বহুনির্বাচনি (MCQ) উত্তর সংকেত (Answer Key)' : 'MCQ Answer Key'}
        </div>
        <div style={{ fontSize: '12.5px', fontWeight: 700, marginTop: '4px' }}>
          {isBn ? 'শ্রেণি' : 'Class'}: {classNameLabel}
          {groupNameLabel ? ` • ${groupNameLabel}` : ''} • {isBn ? 'বিষয়' : 'Subject'}: {subjectTitle} •{' '}
          {isBn ? `সেট কোড: ${paper.setCode}` : `Set: ${paper.setCode}`}
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
        <thead>
          <tr style={{ background: '#f1f5f9' }}>
            <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', width: '54px' }}>
              {isBn ? 'নম্বর' : 'No.'}
            </th>
            <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'left' }}>
              {isBn ? 'প্রশ্ন' : 'Question'}
            </th>
            <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', width: '75px' }}>
              {isBn ? 'সঠিক বৃত্ত' : 'Option'}
            </th>
            <th style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'left' }}>
              {isBn ? 'সঠিক উত্তর' : 'Correct Answer'}
            </th>
          </tr>
        </thead>
        <tbody>
          {paper.mcqQuestions.map((m, idx) => {
            const ansText =
              m.correctOption === 'A'
                ? m.optionA
                : m.correctOption === 'B'
                ? m.optionB
                : m.correctOption === 'C'
                ? m.optionC
                : m.optionD;
            return (
              <tr key={m.id}>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'center', fontWeight: 700 }}>
                  {fmt(idx + 1)}
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px 8px' }}>{m.questionText}</td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px 8px', textAlign: 'center', fontWeight: 800 }}>
                  ({optionLetterBn(m.correctOption, paper.omrOptionStyle)})
                </td>
                <td style={{ border: '1px solid #cbd5e1', padding: '6px 8px', fontWeight: 600 }}>{ansText}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ marginTop: '48px', display: 'flex', justifyContent: 'space-between', fontSize: '11.5px' }}>
        <div>
          <div style={{ borderTop: '1px solid #334155', paddingTop: '4px', minWidth: '170px', textAlign: 'center' }}>
            {isBn ? 'বিষয় শিক্ষক / প্রশ্ন প্রণেতা' : 'Subject Teacher'}
          </div>
        </div>
        <div>
          <div style={{ borderTop: '1px solid #334155', paddingTop: '4px', minWidth: '170px', textAlign: 'center' }}>
            {signatory.name ? `${signatory.name} (${signatory.title})` : signatory.title}
          </div>
        </div>
      </div>
    </div>
  );
};

export async function exportQuestionPaperPdf(props: PrintableBaseProps): Promise<boolean> {
  const safeName = (props.paper.subjectName || 'QuestionPaper').replace(/[^a-zA-Z0-9_-]+/g, '_');
  return exportReactElementToPdf(
    <QuestionPaperPrintSheet {...props} />,
    `Question_Paper_${safeName}_${props.paper.session}.pdf`,
    'portrait'
  );
}

export async function exportOmrSheetPdf(props: PrintableBaseProps): Promise<boolean> {
  const safeName = (props.paper.subjectName || 'OMR').replace(/[^a-zA-Z0-9_-]+/g, '_');
  return exportReactElementToPdf(
    <OmrSheetPrintSheet {...props} />,
    `OMR_Sheet_${safeName}_${props.paper.session}.pdf`,
    'portrait'
  );
}

export async function exportAnswerKeyPdf(props: PrintableBaseProps): Promise<boolean> {
  const safeName = (props.paper.subjectName || 'AnswerKey').replace(/[^a-zA-Z0-9_-]+/g, '_');
  return exportReactElementToPdf(
    <AnswerKeyPrintSheet {...props} />,
    `Answer_Key_${safeName}_${props.paper.session}.pdf`,
    'portrait'
  );
}
