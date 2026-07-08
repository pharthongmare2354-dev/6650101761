import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { UserProfile, ProofNote, NoteStatus } from '../types';
import { dbService, PREDEFINED_RECIPIENTS } from '../lib/db';
import { PopoverDropdown } from './PopoverDropdown';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, PlusCircle, Search, Clock, MapPin, CheckCircle2, User, ChevronRight } from 'lucide-react';

interface DeliveryDashboardProps {
  user: UserProfile;
  onSignOut: () => void;
}

export const DeliveryDashboard: React.FC<DeliveryDashboardProps> = ({ user, onSignOut }) => {
  const { t, language } = useLanguage();
  
  // Form states
  const [selectedRecipientId, setSelectedRecipientId] = useState<string>('');
  const [itemNote, setItemNote] = useState<string>('');
  const [formStep, setFormStep] = useState<number>(1); // Step tracker for simple 3-click flow

  // Data states
  const [myNotes, setMyNotes] = useState<ProofNote[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Feedback states
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<boolean>(false);

  // Load and subscribe to notes
  const loadMyNotes = () => {
    const allNotes = dbService.getNotes();
    const filtered = allNotes.filter((note) => note.senderId === user.id);
    setMyNotes(filtered);
  };

  useEffect(() => {
    loadMyNotes();
    // Subscribe to DB updates for true real-time synchronization
    const unsubscribe = dbService.subscribeToUpdates(loadMyNotes);
    return () => unsubscribe();
  }, [user.id]);

  // Handle dynamic form step progression
  useEffect(() => {
    if (selectedRecipientId && formStep === 1) {
      setFormStep(2);
    }
  }, [selectedRecipientId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecipientId || !itemNote.trim()) return;

    setSubmitting(true);
    setFormStep(3);

    // Optimistic UI update: Immediately display in local list
    const tempId = `TEMP-${Math.floor(Math.random() * 10000)}`;
    const matchedDest = PREDEFINED_RECIPIENTS.find(r => r.id === selectedRecipientId);
    const destName = matchedDest ? (language === 'TH' ? matchedDest.nameTH : matchedDest.nameEN) : selectedRecipientId;
    
    const optimisticNote: ProofNote = {
      id: tempId,
      senderId: user.id,
      senderName: user.name,
      receiverId: selectedRecipientId,
      receiverName: destName,
      noteDetail: itemNote.trim(),
      status: NoteStatus.PENDING,
      createdAt: new Date().toISOString(),
      acknowledgedAt: null,
      acknowledgedById: null,
      acknowledgedByName: null,
    };

    // Prepend to local state list immediately for perfect instantaneous responsiveness
    setMyNotes((prev) => [optimisticNote, ...prev]);

    // Simulate 350ms server roundtrip
    await new Promise((resolve) => setTimeout(resolve, 350));

    // Persist to local database
    dbService.createNote(
      { id: user.id, name: user.name },
      selectedRecipientId,
      itemNote
    );

    // Clear form inputs & trigger success state
    setItemNote('');
    setSelectedRecipientId('');
    setFormStep(1);
    setSubmitting(false);
    setSuccessMsg(true);

    setTimeout(() => {
      setSuccessMsg(false);
    }, 3000);
  };

  // Filter notes based on local search keyword
  const filteredNotes = myNotes.filter((note) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      note.id.toLowerCase().includes(query) ||
      note.receiverName.toLowerCase().includes(query) ||
      note.noteDetail.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      
      {/* Premium Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-800/50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm tracking-tight">{t.appName}</h2>
              <span className="text-[10px] text-zinc-500 font-medium font-sans uppercase">
                {t.roleDelivery}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-right">
              <span className="text-xs text-zinc-400 font-mono">ID: {user.id}</span>
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate max-w-[120px]">
                {user.name}
              </span>
            </div>
            <button
              onClick={onSignOut}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg transition-all duration-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Canvas Container */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              {language === 'TH' ? `สวัสดีคุณ, ${user.name.split(' ')[0]}` : `Hello, ${user.name.split(' ')[0]}`}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.deliveryFormDesc}
            </p>
          </div>
          
          {/* Quick Click Step Indicator (Aesthetic Anti-AI-slop Helper) */}
          <div className="inline-flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-full text-xs text-zinc-500 border border-zinc-200/40 dark:border-zinc-800/40">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-mono text-[10px] uppercase font-bold">
              {t.clicksCount.replace('{step}', String(formStep))}
            </span>
          </div>
        </div>

        {/* Dynamic Form Module */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-xs relative overflow-hidden">
          
          {/* Status highlight indicator inside card (Flat structure, no cards inside cards) */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20" />

          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Recipient Selector */}
              <div className="space-y-1">
                <PopoverDropdown
                  options={PREDEFINED_RECIPIENTS}
                  selectedId={selectedRecipientId}
                  onSelect={setSelectedRecipientId}
                  label={t.recipientLabel}
                  placeholder={t.recipientPlaceholder}
                />
              </div>

              {/* Note Detail Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                  {t.itemNoteLabel}
                </label>
                <div className="relative">
                  <textarea
                    rows={2}
                    value={itemNote}
                    onChange={(e) => {
                      setItemNote(e.target.value);
                      if (formStep === 2 && e.target.value.trim().length > 0) {
                        setFormStep(3);
                      }
                    }}
                    placeholder={t.itemNotePlaceholder}
                    className="w-full px-4 py-3 text-sm bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white/20 focus:border-zinc-900 dark:focus:border-zinc-100 transition-all duration-200 resize-none"
                    required
                  />
                </div>
              </div>

            </div>

            {/* Success and status indicators */}
            <AnimatePresence>
              {successMsg && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-xs text-emerald-700 dark:text-emerald-400"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>{t.deliverySuccess}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form actions */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
              <span className="text-[10px] text-zinc-400 font-mono tracking-wider uppercase">
                {language === 'TH' ? 'พนักงานจัดส่ง:' : 'Staff Name:'} {user.name.split(' ')[0]}
              </span>
              <button
                type="submit"
                disabled={!selectedRecipientId || !itemNote.trim() || submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 active:scale-[0.98] disabled:opacity-40 disabled:scale-100 rounded-xl transition-all duration-200 shadow-sm cursor-pointer"
              >
                {submitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>{t.submitting}</span>
                  </>
                ) : (
                  <>
                    <span>{t.submitNote}</span>
                    <ChevronRight className="w-4 h-4 stroke-[2]" />
                  </>
                )}
              </button>
            </div>

          </form>

        </div>

        {/* Personal Log History Feed */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-display font-bold text-base">
              {t.mySentHistory}
            </h3>
            
            {/* Inline search bar (Thin outlines, premium focus) */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-zinc-950 dark:focus:ring-white/20 transition-all duration-200"
              />
            </div>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredNotes.length > 0 ? (
                filteredNotes.map((note) => {
                  const isTemp = note.id.startsWith('TEMP-');
                  const isAck = note.status === NoteStatus.ACKNOWLEDGED;
                  
                  return (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
                      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white dark:bg-zinc-900 border ${
                        isTemp 
                          ? 'border-dashed border-zinc-300 dark:border-zinc-700 animate-pulse'
                          : 'border-zinc-200/50 dark:border-zinc-800/50'
                      } rounded-xl hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 gap-4`}
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                            {isTemp ? 'Pending Save...' : note.id}
                          </span>
                          <span className="text-xs text-zinc-400 font-medium inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {note.receiverName}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 leading-normal">
                          {note.noteDetail}
                        </p>
                        <div className="flex items-center gap-3 text-[10px] text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(note.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      {/* Status indicator (No giant icons, clean status layout) */}
                      <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium font-sans border ${
                          isAck
                            ? 'bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border-emerald-500/10'
                            : 'bg-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-500/10'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isAck ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          {isAck ? t.statusAcknowledged : t.statusPending}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-12 bg-white dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800/40 rounded-2xl">
                  <p className="text-xs text-zinc-400">{t.noSentHistory}</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </main>

    </div>
  );
};
