import React, { useState } from 'react';
import {
  Palette,
  Sparkles,
  RotateCcw,
  Building2,
  UserCheck,
  Save,
  Monitor,
  Sliders,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { GLASS_ACCENT_SWATCHES } from '../../constants/glassTheme';
import { GlassBentoCard } from '../../components/ui/GlassMetrics';
import { toBengaliNumber } from '../../utils/bengaliUtils';

export const AppearanceSettingsPage: React.FC = () => {
  const {
    language,
    uiPreferences,
    updateUiPreferences,
    institution,
    updateInstitution,
  } = useAppStore();
  const { currentUser, activeRole } = useAuthStore();
  const isBn = language === 'bn';

  const [schoolNameBn, setSchoolNameBn] = useState(institution?.nameBn || '');
  const [schoolNameEn, setSchoolNameEn] = useState(institution?.name || '');
  const [eiin, setEiin] = useState(institution?.eiin || '');
  const [mobile, setMobile] = useState(institution?.mobile || '');
  const [email, setEmail] = useState(institution?.email || '');

  const frost = uiPreferences?.glassFrost ?? 68;
  const activeAccent = uiPreferences?.accentPreset || 'coral';
  const reduceMotion = Boolean(uiPreferences?.reduceMotion);
  const dockMode = uiPreferences?.sidebarDockMode || 'float';

  const handleReplayIntro = () => {
    window.dispatchEvent(new CustomEvent('biddagriha:replay-intro'));
    toast.success(isBn ? 'ইন্ট্রো অ্যানিমেশন পুনরায় চালানো হয়েছে' : 'Intro animation replayed');
  };

  const handleSaveInstitution = (e: React.FormEvent) => {
    e.preventDefault();
    updateInstitution({
      nameBn: schoolNameBn.trim() || institution.nameBn,
      name: schoolNameEn.trim() || institution.name,
      eiin: eiin.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
    });
    toast.success(
      isBn
        ? 'প্রতিষ্ঠানের তথ্য সফলভাবে সংরক্ষণ করা হয়েছে'
        : 'Institution details saved'
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1C1917] dark:text-slate-100">
          {isBn ? 'অ্যাপিয়ারেন্স ও গ্লাস সেটিংস' : 'Appearance & Liquid Glass Settings'}
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {isBn
            ? 'লাইভ অ্যাকসেন্ট কালার, গ্লাস ফ্রস্ট, মোশন এবং প্রতিষ্ঠানের পরিচিতি নিয়ন্ত্রণ করুন'
            : 'Customize live accent palette, glass frost blur, motion physics, and school profile'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Card 1: Appearance (6 Accent Swatches + Glass Frost Slider 0-100%) */}
        <GlassBentoCard index={0} className="lg:col-span-6 p-5 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                {isBn ? 'অ্যাপিয়ারেন্স ও কালার সিস্টেম' : 'Appearance'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isBn
                  ? 'রিয়েল-টাইমে অ্যাকসেন্ট ও গ্লাস ব্লার পরিবর্তন করুন'
                  : 'Changes accent tokens, hero card, and rings in real time'}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#1C1917] dark:text-slate-200">
              {isBn ? 'অ্যাকসেন্ট কালার (৬টি প্রিসেট)' : 'Accent Color Swatches'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {GLASS_ACCENT_SWATCHES.map((sw) => {
                const selected = activeAccent === sw.id;
                return (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() => updateUiPreferences({ accentPreset: sw.id })}
                    className={`flex items-center gap-2.5 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#1C1917] text-white border-[#1C1917] shadow-md'
                        : 'bg-white/60 dark:bg-slate-800/60 border-white/80 dark:border-slate-700 text-[#1C1917] dark:text-slate-200 hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full shrink-0 border border-white/70 shadow-xs"
                      style={{ background: `linear-gradient(135deg, ${sw.from}, ${sw.to})` }}
                    />
                    <span className="text-[11.5px] font-semibold truncate">
                      {isBn ? sw.nameBn : sw.nameEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-white/50 dark:border-slate-700/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1C1917] dark:text-slate-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[var(--glass-accent)]" />
                {isBn ? 'গ্লাস ফ্রস্ট তীব্রতা (Glass Frost)' : 'Glass Frost Intensity'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] tabular-nums">
                {isBn ? `${toBengaliNumber(frost)}%` : `${frost}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={frost}
              onChange={(e) => updateUiPreferences({ glassFrost: Number(e.target.value) })}
              className="w-full accent-[var(--glass-accent)] cursor-pointer"
              aria-label={isBn ? 'গ্লাস ফ্রস্ট স্লাইডার' : 'Glass Frost Slider'}
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>{isBn ? '০% (স্বচ্ছ)' : '0% (Clear)'}</span>
              <span>{isBn ? '৫০% (সুষম)' : '50% (Balanced)'}</span>
              <span>{isBn ? '১০০% (ঘন ফ্রস্ট)' : '100% (Deep Frost)'}</span>
            </div>
          </div>
        </GlassBentoCard>

        {/* Card 2: Motion & Layout Controls */}
        <GlassBentoCard index={1} className="lg:col-span-6 p-5 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                {isBn ? 'মোশন ও লেআউট নিয়ন্ত্রণ' : 'Motion & Layout'}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isBn
                  ? 'অ্যানিমেশন, ফ্লোটিং ডক এবং ইন্ট্রো রিপ্লে নিয়ন্ত্রণ'
                  : 'Control spring transitions, floating sidebar dock, and intro cascade'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/55 dark:bg-slate-800/55 border border-white/75 dark:border-slate-700">
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
                  {isBn ? 'রিডিউস মোশন (Reduce Motion)' : 'Reduce Motion'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isBn
                    ? 'স্প্রিং অ্যানিমেশন ও ভারী ব্লার ট্রানজিশন বন্ধ রাখে'
                    : 'Disables spring physics and blur dissolve animations'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reduceMotion}
                onClick={() => updateUiPreferences({ reduceMotion: !reduceMotion })}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  reduceMotion ? 'bg-[var(--glass-accent)]' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    reduceMotion ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/55 dark:bg-slate-800/55 border border-white/75 dark:border-slate-700">
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-[var(--glass-accent)]" />
                  {isBn ? 'সাইডবার ডক স্টাইল' : 'Sidebar Dock Mode'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isBn ? 'ফ্লোটিং গ্লাস বা স্ট্যান্ডার্ড ডক' : 'Switch between floating dock or anchored sidebar'}
                </div>
              </div>
              <div className="flex items-center gap-1 bg-white/70 dark:bg-slate-900/60 p-1 rounded-full border border-white/80 dark:border-slate-700">
                {(['float', 'dock'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateUiPreferences({ sidebarDockMode: m })}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      dockMode === m
                        ? 'bg-[#1C1917] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {m === 'float' ? (isBn ? 'ফ্লোট' : 'Float') : isBn ? 'ডক' : 'Dock'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/55 dark:bg-slate-800/55 border border-white/75 dark:border-slate-700">
              <div>
                <div className="text-xs font-bold text-[#1C1917] dark:text-slate-100">
                  {isBn ? 'ইন্ট্রো অ্যানিমেশন রিপ্লে' : 'Replay Intro Animation'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isBn
                    ? 'ড্যাশবোর্ড কার্ড ও ওডোমিটার কাউন্টার পুনরায় দেখুন'
                    : 'Re-run staggered card cascade and rolling KPI numbers'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleReplayIntro}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#1C1917] text-white hover:opacity-90 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isBn ? 'রিপ্লে' : 'Replay'}
              </button>
            </div>
          </div>
        </GlassBentoCard>

        {/* Card 3: School & Profile Identity */}
        <GlassBentoCard index={2} className="lg:col-span-12 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-white/50 dark:border-slate-700/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--glass-accent-soft)] text-[var(--glass-accent)] flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1C1917] dark:text-slate-100">
                  {isBn ? 'প্রতিষ্ঠান ও প্রোফাইল পরিচিতি' : 'School & Profile Information'}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {isBn
                    ? `লগইনকৃত ব্যবহারকারী: ${currentUser?.name || currentUser?.username || 'Admin'} (${activeRole || 'admin'})`
                    : `Logged in as ${currentUser?.name || currentUser?.username || 'Admin'} (${activeRole || 'admin'})`}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <UserCheck className="w-3.5 h-3.5" />
              {currentUser?.username || 'admin'}
            </span>
          </div>

          <form onSubmit={handleSaveInstitution} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isBn ? 'প্রতিষ্ঠানের নাম (বাংলা)' : 'School Name (Bangla)'}
              </label>
              <input
                type="text"
                value={schoolNameBn}
                onChange={(e) => setSchoolNameBn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-slate-700 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isBn ? 'প্রতিষ্ঠানের নাম (ইংরেজি)' : 'School Name (English)'}
              </label>
              <input
                type="text"
                value={schoolNameEn}
                onChange={(e) => setSchoolNameEn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-slate-700 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isBn ? 'ইআইআইএন (EIIN)' : 'EIIN'}
              </label>
              <input
                type="text"
                value={eiin}
                onChange={(e) => setEiin(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-slate-700 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isBn ? 'মোবাইল নম্বর' : 'Mobile'}
              </label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-white/80 dark:border-slate-700 text-xs"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={activeRole === 'teacher'}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1C1917] text-white hover:opacity-90 disabled:opacity-45 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {isBn ? 'তথ্য সংরক্ষণ' : 'Save Profile'}
              </button>
            </div>
            {email && (
              <div className="sm:col-span-2 lg:col-span-5 text-[11px] text-slate-500">
                {isBn ? 'ইমেইল:' : 'Email:'} {email}
              </div>
            )}
          </form>
        </GlassBentoCard>
      </div>
    </div>
  );
};

export default AppearanceSettingsPage;
