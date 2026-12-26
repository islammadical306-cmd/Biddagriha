import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, FolderOpen, Image as ImageIcon, Plus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { toBengaliNumber } from '../../utils/bengaliUtils';
import { GlassBentoCard } from '../../components/ui/GlassMetrics';

const MediaLibraryPage: React.FC = () => {
  const { language, websiteConfig, syllabi, institution } = useAppStore();
  const isBn = language === 'bn';
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));
  const [tab, setTab] = useState<'recent' | 'saved'>('recent');

  const mediaCards = useMemo(() => {
    const gallery = (websiteConfig?.gallery || []).map((g) => ({
      id: `gal_${g.id}`,
      title: g.titleBn || (isBn ? 'ক্যাম্পাস ছবি' : 'Campus Media'),
      meta: `${g.category || 'Gallery'} • ${g.date || ''}`,
      thumb: g.imageUrl,
      kind: 'image' as const,
      saved: true,
      link: '/website',
    }));

    const noticeDocs = (websiteConfig?.notices || []).map((n) => ({
      id: `not_${n.id}`,
      title: isBn ? n.titleBn : n.titleEn || n.titleBn,
      meta: `${isBn ? 'নোটিশ' : 'Notice'} • ${fmt(n.publishDate)}`,
      thumb: n.attachmentUrl || '',
      kind: 'doc' as const,
      saved: Boolean(n.pinned),
      link: '/system?tab=notices',
    }));

    const syllabusDocs = (syllabi || []).map((s) => ({
      id: `syl_${s.id}`,
      title: `${s.subjectNameBn} — ${s.unitTitleBn}`,
      meta: `${isBn ? 'সিলেবাস' : 'Syllabus'} • ${fmt(s.academicYear)}`,
      thumb: '',
      kind: 'doc' as const,
      saved: s.status === 'published',
      link: '/academic/curriculum',
    }));

    const all = [...gallery, ...noticeDocs, ...syllabusDocs];
    return tab === 'saved' ? all.filter((item) => item.saved) : all;
  }, [websiteConfig, syllabi, isBn, tab]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-slate-100 flex items-center gap-2">
            <FolderOpen className="w-5 h-5" style={{ color: 'var(--glass-accent, #E56B4E)' }} />
            <span>{isBn ? 'মিডিয়া ও ডকুমেন্টস লাইব্রেরি' : 'Media & Documents Library'}</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {institution?.nameBn || institution?.name} —{' '}
            {isBn ? 'গ্যালারি, নোটিশ ও সিলেবাস ফাইলসমূহ' : 'Campus media, notices, and syllabus files'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-white/55 dark:bg-slate-800 p-1 rounded-full border border-white/60 text-xs">
            <button
              type="button"
              onClick={() => setTab('recent')}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                tab === 'recent' ? 'bg-[#1C1917] text-white' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {isBn ? 'সাম্প্রতিক' : 'Recent'}
            </button>
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                tab === 'saved' ? 'bg-[#1C1917] text-white' : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {isBn ? 'প্রকাশিত / পিনড' : 'Saved'}
            </button>
          </div>

          <Link
            to="/website"
            className="h-10 sm:h-9 px-4 rounded-full bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isBn ? '+ আপলোড করুন' : '+ Upload'}</span>
          </Link>
        </div>
      </div>

      {mediaCards.length === 0 ? (
        <GlassBentoCard className="p-10 text-center text-xs text-slate-500">
          {isBn
            ? 'এখনো কোনো মিডিয়া বা নথি যুক্ত করা হয়নি। ওয়েবসাইট গ্যালারি বা নোটিশ থেকে যুক্ত করুন।'
            : 'No media or documents found yet.'}
        </GlassBentoCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {mediaCards.map((item, idx) => (
            <GlassBentoCard key={item.id} index={idx % 10} className="overflow-hidden flex flex-col justify-between">
              <div className="h-28 bg-white/40 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                {item.thumb ? (
                  <img src={item.thumb} alt={item.title} className="w-full h-full object-cover" />
                ) : item.kind === 'image' ? (
                  <ImageIcon className="w-8 h-8 text-slate-400" />
                ) : (
                  <FileText className="w-8 h-8" style={{ color: 'var(--glass-accent, #E56B4E)' }} />
                )}
              </div>
              <div className="p-3 space-y-1.5">
                <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 line-clamp-2">
                  {item.title}
                </div>
                <div className="text-[10.5px] text-slate-500 truncate">{item.meta}</div>
                <Link
                  to={item.link}
                  className="inline-block text-[11px] font-bold hover:underline"
                  style={{ color: 'var(--glass-accent, #E56B4E)' }}
                >
                  {isBn ? 'খুলুন →' : 'Open →'}
                </Link>
              </div>
            </GlassBentoCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaLibraryPage;
