import React from 'react';
import { useAppStore } from '../../store/useAppStore';

export const RouteLoadingFallback: React.FC = () => {
  const language = useAppStore((state) => state.language);
  const isBn = language === 'bn';

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[50vh] p-6 text-center animate-fade-in"
      role="status"
      aria-live="polite"
      aria-label={isBn ? 'পেজ লোড হচ্ছে' : 'Loading page'}
    >
      <div className="relative w-11 h-11 mb-3.5">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-100 border-t-[var(--glass-accent,#4F46E5)] animate-spin" />
      </div>
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {isBn ? 'মডিউল লোড হচ্ছে...' : 'Loading module...'}
      </p>
      <p className="text-xs text-slate-400 mt-1">
        {isBn ? 'অনুগ্রহ করে এক মুহূর্ত অপেক্ষা করুন' : 'Please wait a moment'}
      </p>
    </div>
  );
};
