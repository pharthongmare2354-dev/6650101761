import React, { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { useLanguage } from './LanguageContext';

export interface DropdownOption {
  id: string;
  nameTH: string;
  nameEN: string;
}

interface PopoverDropdownProps {
  options: DropdownOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  placeholder?: string;
  label?: string;
}

export const PopoverDropdown: React.FC<PopoverDropdownProps> = ({
  options,
  selectedId,
  onSelect,
  placeholder = 'Select...',
  label,
}) => {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownId = useId();

  const selectedOption = options.find((opt) => opt.id === selectedId);
  const selectedLabel = selectedOption
    ? language === 'TH'
      ? selectedOption.nameTH
      : selectedOption.nameEN
    : '';

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard accessibility
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
        setActiveIndex(0);
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        setIsOpen(false);
        triggerRef.current?.focus();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) => (prev < options.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < options.length) {
          onSelect(options[activeIndex].id);
          setIsOpen(false);
          triggerRef.current?.focus();
        }
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  // Keep activeIndex in sync when hovering
  const handleMouseEnterOption = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <div className="flex flex-col gap-1.5 w-full text-left" ref={containerRef}>
      {label && (
        <span className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
          {label}
        </span>
      )}
      
      <div className="relative">
        <button
          id={dropdownId}
          ref={triggerRef}
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen) setActiveIndex(options.findIndex(o => o.id === selectedId));
          }}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`flex items-center justify-between w-full px-4 py-3 text-sm transition-all duration-300 bg-zinc-50/50 dark:bg-zinc-900/50 hover:bg-zinc-50 dark:hover:bg-zinc-900 border ${
            isOpen
              ? 'border-zinc-900 dark:border-white ring-2 ring-zinc-900/5 dark:ring-white/5'
              : 'border-zinc-200 dark:border-zinc-800'
          } rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white/20`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
            <span className={`truncate ${selectedOption ? 'text-zinc-900 dark:text-zinc-100 font-medium' : 'text-zinc-400'}`}>
              {selectedLabel || placeholder}
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-zinc-400 transition-transform duration-300 shrink-0 ${
              isOpen ? 'rotate-180 text-zinc-900 dark:text-white' : ''
            }`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}
              className="absolute z-50 w-full mt-2 bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xl rounded-2xl overflow-hidden backdrop-blur-xl"
            >
              <div
                role="listbox"
                aria-labelledby={dropdownId}
                className="max-h-60 overflow-y-auto no-scrollbar p-1.5"
              >
                {options.map((option, idx) => {
                  const isSelected = option.id === selectedId;
                  const isHighlighted = idx === activeIndex;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => handleMouseEnterOption(idx)}
                      onClick={() => {
                        onSelect(option.id);
                        setIsOpen(false);
                        triggerRef.current?.focus();
                      }}
                      className={`flex items-center justify-between w-full px-3 py-2.5 text-sm rounded-xl transition-all duration-200 text-left ${
                        isHighlighted
                          ? 'bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white font-medium'
                          : 'text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="truncate">
                          {language === 'TH' ? option.nameTH : option.nameEN}
                        </span>
                        {language === 'TH' && option.nameEN !== option.nameTH && (
                          <span className="text-[10px] text-zinc-400 font-mono truncate leading-tight mt-0.5">
                            {option.nameEN}
                          </span>
                        )}
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-zinc-900 dark:text-white shrink-0 ml-2" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
