import React from 'react';
import { useLanguage } from './LanguageContext';
import { motion } from 'motion/react';
import { Languages } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm transition-all duration-300">
      <Languages className="w-3.5 h-3.5 text-zinc-400" />
      <div className="flex relative">
        {(['TH', 'EN'] as const).map((lang) => {
          const isActive = language === lang;
          return (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`relative px-2.5 py-0.5 text-xs font-mono font-medium rounded-full transition-colors z-10 ${
                isActive ? 'text-zinc-900 dark:text-white' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
              }`}
              style={{ minWidth: '32px' }}
            >
              {lang}
              {isActive && (
                <motion.div
                  layoutId="activeLanguagePill"
                  className="absolute inset-0 bg-zinc-100 dark:bg-zinc-800 rounded-full -z-10"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
