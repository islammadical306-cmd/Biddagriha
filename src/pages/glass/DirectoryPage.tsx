import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Search, UserPlus, Users } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { toBengaliNumber, getRelationalClassName } from '../../utils/bengaliUtils';
import { isActiveStudent } from '../../utils/studentStatus';
import { GlassBentoCard } from '../../components/ui/GlassMetrics';

type DirectoryFilter = 'all' | 'teachers' | 'students' | 'leave';

const DirectoryPage: React.FC = () => {
  const { language, staff, students, academicClasses } = useAppStore();
  const isBn = language === 'bn';
  const fmt = (v: string | number) => (isBn ? toBengaliNumber(v) : String(v));

  const [filter, setFilter] = useState<DirectoryFilter>('all');
  const [query, setQuery] = useState('');

  const directoryItems = useMemo(() => {
    const staffCards = (staff || []).map((st) => ({
      id: `staff_${st.id}`,
      kind: 'teacher' as const,
      name: isBn ? st.nameBn || st.name : st.name || st.nameBn,
      subtitle: isBn ? st.designationBn || st.designation : st.designation || st.designationBn,
      phone: st.mobile || '',
      photo: st.photo || '',
      onLeave: st.status === 'on_leave',
      profileLink: '/hr',
    }));

    const studentCards = (students || []).filter(isActiveStudent).map((stu) => ({
      id: `stu_${stu.id}`,
      kind: 'student' as const,
      name: isBn ? stu.nameBn || stu.name : stu.name || stu.nameBn,
      subtitle: `${getRelationalClassName(stu.classId || stu.class, isBn, academicClasses) || ''} • ${
        isBn ? 'রোল' : 'Roll'
      } ${fmt(stu.roll || '—')}`,
      phone: stu.guardianMobile || stu.mobile || '',
      photo: stu.photo || stu.photoUrl || '',
      onLeave: false,
      profileLink: '/students/list',
    }));

    let combined = [...staffCards, ...studentCards];
    if (filter === 'teachers') combined = combined.filter((c) => c.kind === 'teacher');
    if (filter === 'students') combined = combined.filter((c) => c.kind === 'student');
    if (filter === 'leave') combined = combined.filter((c) => c.onLeave);

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      combined = combined.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(q) ||
          (c.subtitle || '').toLowerCase().includes(q) ||
          (c.phone || '').includes(q)
      );
    }
    return combined;
  }, [staff, students, academicClasses, isBn, filter, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1C1917] dark:text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5" style={{ color: 'var(--glass-accent, #E56B4E)' }} />
            <span>{isBn ? 'শিক্ষক ও শিক্ষার্থী ডিরেক্টরি' : 'Teachers & Students Directory'}</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/70 text-slate-700">
              {fmt(directoryItems.length)}
            </span>
          </h1>
        </div>

        <Link
          to="/students/admission"
          className="h-10 sm:h-9 px-4 rounded-full bg-[#1C1917] hover:bg-[#292524] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{isBn ? '+ নতুন যোগ করুন' : '+ Add New'}</span>
        </Link>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex flex-wrap gap-1 bg-white/50 dark:bg-slate-800/70 p-1 rounded-full border border-white/60">
          {(
            [
              ['all', isBn ? 'সকল' : 'All'],
              ['teachers', isBn ? 'শিক্ষক ও স্টাফ' : 'Teachers'],
              ['students', isBn ? 'শিক্ষার্থী' : 'Students'],
              ['leave', isBn ? 'ছুটিতে' : 'On Leave'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                filter === id
                  ? 'bg-[#1C1917] text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isBn ? 'নাম, রোল বা পদবি খুঁজুন...' : 'Search name, role, or roll...'}
            className="w-full pl-9 pr-3 py-2 rounded-full bg-white/65 dark:bg-slate-800/80 border border-white/70 text-xs focus:outline-none focus:ring-2"
          />
        </div>
      </div>

      {directoryItems.length === 0 ? (
        <GlassBentoCard className="p-10 text-center text-xs text-slate-500">
          {isBn ? 'কোনো সদস্য পাওয়া যায়নি।' : 'No matching profiles found.'}
        </GlassBentoCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {directoryItems.slice(0, 60).map((item, idx) => (
            <GlassBentoCard key={item.id} index={idx % 12} className="p-4 flex flex-col items-center text-center justify-between gap-3">
              <div className="relative">
                {item.photo ? (
                  <img
                    src={item.photo}
                    alt={item.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"
                  />
                ) : (
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-base border-2 border-white shadow-sm"
                    style={{
                      background:
                        item.kind === 'teacher'
                          ? 'linear-gradient(135deg, var(--glass-accent-from, #EE7F5C), var(--glass-accent-to, #D95B3E))'
                          : 'linear-gradient(135deg, #1C1917, #44403C)',
                    }}
                  >
                    {(item.name || 'U').trim().charAt(0)}
                  </div>
                )}
                <span
                  className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    item.onLeave ? 'bg-amber-400' : 'bg-emerald-500'
                  }`}
                />
              </div>

              <div className="min-w-0 w-full">
                <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 truncate">
                  {item.name}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                  {item.subtitle}
                </div>
              </div>

              <div className="w-full flex items-center gap-1.5 pt-1">
                <Link
                  to="/inbox"
                  className="flex-1 py-1.5 px-2 rounded-full bg-white/75 hover:bg-white text-[#1C1917] text-[11px] font-semibold inline-flex items-center justify-center gap-1 border border-white/80"
                >
                  <Mail className="w-3 h-3" />
                  <span>{isBn ? 'বার্তা' : 'Message'}</span>
                </Link>
                {item.phone ? (
                  <a
                    href={`tel:${item.phone}`}
                    className="flex-1 py-1.5 px-2 rounded-full bg-[#1C1917] hover:bg-[#292524] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Phone className="w-3 h-3" />
                    <span>{isBn ? 'কল' : 'Call'}</span>
                  </a>
                ) : (
                  <Link
                    to={item.profileLink}
                    className="flex-1 py-1.5 px-2 rounded-full bg-[#1C1917] hover:bg-[#292524] text-white text-[11px] font-semibold inline-flex items-center justify-center"
                  >
                    {isBn ? 'প্রোফাইল' : 'Profile'}
                  </Link>
                )}
              </div>
            </GlassBentoCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default DirectoryPage;
