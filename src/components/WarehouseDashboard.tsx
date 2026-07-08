import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { UserProfile, ProofNote, NoteStatus } from '../types';
import { dbService, PREDEFINED_RECIPIENTS } from '../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Warehouse, Radio, Clock, CheckCircle2, AlertCircle, ArrowUpRight, Sparkles } from 'lucide-react';

interface WarehouseDashboardProps {
  user: UserProfile;
  onSignOut: () => void;
}

export const WarehouseDashboard: React.FC<WarehouseDashboardProps> = ({ user, onSignOut }) => {
  const { t, language } = useLanguage();
  
  // Data states
  const [notes, setNotes] = useState<ProofNote[]>([]);
  const [loadingNotes, setLoadingNotes] = useState<boolean>(true);
  
  // Simulator state
  const [simulatedInfo, setSimulatedInfo] = useState<string | null>(null);
  const [acknowledgingIds, setAcknowledgingIds] = useState<Set<string>>(new Set());

  // Load notes from db
  const fetchNotes = () => {
    setNotes(dbService.getNotes());
  };

  useEffect(() => {
    // Initial fetch
    fetchNotes();
    setLoadingNotes(false);

    // Subscribe to database updates for instant real-time live feed!
    const unsubscribe = dbService.subscribeToUpdates(() => {
      fetchNotes();
    });

    return () => unsubscribe();
  }, []);

  // One-click Acknowledgment System
  const handleAcknowledge = async (noteId: string) => {
    // Optimistic UI: update state in 1 click
    setAcknowledgingIds((prev) => {
      const next = new Set(prev);
      next.add(noteId);
      return next;
    });

    // Optimistically update the list state immediately
    setNotes((prevNotes) =>
      prevNotes.map((note) => {
        if (note.id === noteId) {
          return {
            ...note,
            status: NoteStatus.ACKNOWLEDGED,
            acknowledgedAt: new Date().toISOString(),
            acknowledgedById: user.id,
            acknowledgedByName: user.name,
          };
        }
        return note;
      })
    );

    // Simulate 300ms network roundtrip to database
    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      dbService.acknowledgeNote(noteId, { id: user.id, name: user.name });
    } catch (e) {
      console.error('Failed to acknowledge note', e);
      // Revert if error (refetch)
      fetchNotes();
    } finally {
      setAcknowledgingIds((prev) => {
        const next = new Set(prev);
        next.delete(noteId);
        return next;
      });
    }
  };

  // Simulate an incoming delivery staff logging a Proof Note
  const handleSimulateDelivery = () => {
    const mockSenders = [
      'นายสุรเดช เรืองยศ (Suradech R.)',
      'นายวิชัย มานะสมบูรณ์ (Wichai M.)',
      'นกน้อย ขนส่งด่วน (Noknoi Delivery)',
      'สมชาย แซ่ลิ้ม (Somchai S.)',
    ];

    const mockDetails = [
      'กล่องพัสดุด่วน กล่องส้ม เบอร์ C-42',
      'ซองเอกสารจัดซื้อวัสดุก่อสร้าง โครงการบี',
      'ถุงกระสอบชิ้นส่วนลูกปืนและเพลาขับอะไหล่',
      'ลังกระดาษเครื่องเขียนและแท็บเล็ตตรวจคลัง',
      'ถังสารเคมีทำความสะอาดห้องเครื่องสูบน้ำ x3'
    ];

    // Pick random values
    const randomSender = mockSenders[Math.floor(Math.random() * mockSenders.length)];
    const randomDetail = mockDetails[Math.floor(Math.random() * mockDetails.length)];
    const randomRecipient = PREDEFINED_RECIPIENTS[Math.floor(Math.random() * PREDEFINED_RECIPIENTS.length)];

    // Create Simulated note in Database
    const simulatedNote = dbService.createNote(
      { id: `simulated_sender_${Math.floor(Math.random() * 100)}`, name: randomSender },
      randomRecipient.id,
      randomDetail
    );

    // Show temporary banner of simulated entry
    const destName = language === 'TH' ? randomRecipient.nameTH : randomRecipient.nameEN;
    setSimulatedInfo(
      t.simulationNote
        .replace('{item}', randomDetail)
        .replace('{dest}', destName)
    );

    setTimeout(() => {
      setSimulatedInfo(null);
    }, 4500);
  };

  // Split notes into Pending and Acknowledged
  const pendingNotes = notes.filter((n) => n.status === NoteStatus.PENDING);
  const acknowledgedNotes = notes.filter((n) => n.status === NoteStatus.ACKNOWLEDGED);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-800/50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center relative">
              <Warehouse className="w-4 h-4" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-950 animate-ping" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm tracking-tight">{t.appName}</h2>
              <span className="text-[10px] text-zinc-500 font-medium font-sans uppercase">
                {t.roleWarehouse}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-right">
              <span className="text-xs text-zinc-400 font-mono">ID: {user.id}</span>
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate max-w-[120px]">
                {user.name.split(' ')[0]}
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

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        
        {/* Banner Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold tracking-wider">
                <Radio className="w-2.5 h-2.5 animate-pulse" /> Live Feed
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              {t.warehouseFeedTitle}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.warehouseFeedDesc}
            </p>
          </div>

          {/* Simulator Controls - Clean & Minimal (Aesthetic Anti-AI-slop Helper) */}
          <button
            onClick={handleSimulateDelivery}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-all duration-200 active:scale-95 shadow-sm cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.btnSimulate}</span>
          </button>
        </div>

        {/* Simulation Alert Banner */}
        <AnimatePresence>
          {simulatedInfo && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -5, scale: 0.98 }}
              className="flex items-center gap-2.5 p-3.5 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 rounded-xl text-xs border border-zinc-800 dark:border-zinc-200 shadow-md"
            >
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              <span className="font-medium truncate">{simulatedInfo}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pending Section */}
        <div className="space-y-4">
          <h2 className="font-display font-bold text-base flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <AlertCircle className="w-4 h-4" />
            <span>{t.incomingPendingTitle} ({pendingNotes.length})</span>
          </h2>

          <div className="space-y-3">
            {loadingNotes ? (
              // Skeletons
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-24 bg-white dark:bg-zinc-900 rounded-xl animate-pulse border border-zinc-200/50 dark:border-zinc-800/50" />
              ))
            ) : pendingNotes.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {pendingNotes.map((note) => {
                  const isAcking = acknowledgingIds.has(note.id);
                  return (
                    <motion.div
                      key={note.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
                      className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xs"
                    >
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                            {note.id}
                          </span>
                          <span className="text-[10px] bg-amber-500/5 text-amber-600 dark:text-amber-400 border border-amber-500/10 px-2 py-0.5 rounded-full font-medium font-sans">
                            {t.statusPending}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 leading-normal">
                          {note.noteDetail}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                          <span>
                            {t.fromLabel} <strong className="font-medium text-zinc-700 dark:text-zinc-300">{note.senderName}</strong>
                          </span>
                          <span className="text-zinc-300 dark:text-zinc-700">|</span>
                          <span>
                            {t.toLabel} <strong className="font-medium text-zinc-700 dark:text-zinc-300">{note.receiverName}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Tactile Big Click Acknowledge Button */}
                      <button
                        onClick={() => handleAcknowledge(note.id)}
                        disabled={isAcking}
                        className="w-full sm:w-auto self-stretch sm:self-center shrink-0 px-5 py-3 text-sm font-semibold text-zinc-900 hover:text-white dark:text-white bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/20 hover:bg-zinc-900 dark:hover:bg-amber-500 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isAcking ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            <span>{t.btnAcknowledging}</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{t.btnAcknowledge}</span>
                          </>
                        )}
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            ) : (
              <div className="text-center py-12 bg-white dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800/40 rounded-2xl">
                <p className="text-xs text-zinc-400">{t.noPendingItems}</p>
              </div>
            )}
          </div>
        </div>

        {/* Acknowledged History */}
        <div className="space-y-4">
          <h2 className="font-display font-bold text-base flex items-center gap-2 text-zinc-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{t.historicalAcknowledgedTitle} ({acknowledgedNotes.length})</span>
          </h2>

          <div className="space-y-3">
            {loadingNotes ? (
              <div className="h-20 bg-white rounded-xl animate-pulse" />
            ) : acknowledgedNotes.length > 0 ? (
              <div className="space-y-2.5">
                {acknowledgedNotes.map((note) => {
                  return (
                    <div
                      key={note.id}
                      className="p-4 bg-white/60 dark:bg-zinc-900/40 border border-zinc-200/40 dark:border-zinc-800/40 rounded-xl hover:bg-white dark:hover:bg-zinc-900 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[10px] text-zinc-400">
                            {note.id}
                          </span>
                          <span className="text-[10px] bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10 px-2 py-0.2 rounded-full font-sans font-medium">
                            {t.statusAcknowledged}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 leading-normal truncate">
                          {note.noteDetail}
                        </p>
                        <div className="text-[11px] text-zinc-400 flex flex-wrap gap-x-3">
                          <span>{t.fromLabel} <strong className="font-medium text-zinc-600 dark:text-zinc-400">{note.senderName}</strong></span>
                          <span>•</span>
                          <span>{t.toLabel} <strong className="font-medium text-zinc-600 dark:text-zinc-400">{note.receiverName}</strong></span>
                        </div>
                      </div>

                      {/* Audit stamp details */}
                      <div className="shrink-0 flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800/40 pt-2.5 sm:pt-0 gap-1.5 text-[10px] text-zinc-400">
                        <span className="text-right">
                          {t.acknowledgedBy} <strong className="text-zinc-600 dark:text-zinc-300">{note.acknowledgedByName?.split(' ')[0]}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {note.acknowledgedAt ? new Date(note.acknowledgedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 bg-white dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800/40 rounded-2xl">
                <p className="text-xs text-zinc-400">{t.noAcknowledgedItems}</p>
              </div>
            )}
          </div>
        </div>

      </main>

    </div>
  );
};
