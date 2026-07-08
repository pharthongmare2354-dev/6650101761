import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { UserProfile, ProofNote, NoteStatus } from '../types';
import { dbService, PREDEFINED_RECIPIENTS } from '../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Shield, Search, Filter, Download, X, Copy, Check, Clock, Eye } from 'lucide-react';

interface ManagerDashboardProps {
  user: UserProfile;
  onSignOut: () => void;
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ user, onSignOut }) => {
  const { t, language } = useLanguage();
  
  // Data states
  const [notes, setNotes] = useState<ProofNote[]>([]);
  
  // Filters states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [senderFilter, setSenderFilter] = useState<string>('ALL');
  const [receiverFilter, setReceiverFilter] = useState<string>('ALL');

  // UI feedback states
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState<boolean>(true);

  // Load and subscribe to updates
  const loadNotes = () => {
    setNotes(dbService.getNotes());
  };

  useEffect(() => {
    loadNotes();
    const unsubscribe = dbService.subscribeToUpdates(loadNotes);
    return () => unsubscribe();
  }, []);

  // Extract unique senders list for filter select options
  const uniqueSenders = Array.from(new Set(notes.map((n) => n.senderName)));

  // Handle Clipboard copy
  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Reset all filters
  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setSenderFilter('ALL');
    setReceiverFilter('ALL');
  };

  // Filter logic
  const filteredNotes = notes.filter((note) => {
    // Keyword search
    const query = searchQuery.toLowerCase().trim();
    if (query) {
      const matchQuery =
        note.id.toLowerCase().includes(query) ||
        note.senderName.toLowerCase().includes(query) ||
        note.receiverName.toLowerCase().includes(query) ||
        note.noteDetail.toLowerCase().includes(query);
      if (!matchQuery) return false;
    }

    // Status filter
    if (statusFilter !== 'ALL' && note.status !== statusFilter) {
      return false;
    }

    // Sender filter
    if (senderFilter !== 'ALL' && note.senderName !== senderFilter) {
      return false;
    }

    // Receiver filter
    if (receiverFilter !== 'ALL' && note.receiverId !== receiverFilter) {
      return false;
    }

    return true;
  });

  // Export to real CSV file
  const handleExportCSV = () => {
    // Header columns
    const headers = [
      t.colNoteId,
      t.colSender,
      t.colReceiver,
      t.colDetails,
      t.colStatus,
      t.colCreatedTime,
      t.colAckTime,
      t.colAckBy,
    ];

    // Map records
    const rows = filteredNotes.map((note) => [
      note.id,
      note.senderName,
      note.receiverName,
      note.noteDetail.replace(/"/g, '""'), // Escape double quotes
      note.status,
      note.createdAt,
      note.acknowledgedAt || '',
      note.acknowledgedByName || '',
    ]);

    // Construct CSV String
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((val) => `"${val}"`).join(',')),
    ].join('\n');

    // Create blobs & anchor tag trigger
    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // \ufeff supports Excel opening Thai UTF-8 text correctly!
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ProofNote_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-800/50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-sm tracking-tight">{t.appName}</h2>
              <span className="text-[10px] text-zinc-500 font-medium font-sans uppercase">
                {t.roleManager}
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

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        
        {/* Title area */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              {t.managerConsoleTitle}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.managerConsoleDesc}
            </p>
          </div>

          {/* Export and filter toggle actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border rounded-xl transition-all duration-200 cursor-pointer ${
                showFilters 
                  ? 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white' 
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>{t.searchFiltersTitle}</span>
            </button>

            <button
              onClick={handleExportCSV}
              disabled={filteredNotes.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:scale-100 shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.btnExportCSV}</span>
            </button>
          </div>
        </div>

        {/* Filter Bar (Collapsible with smooth motion) */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shadow-xs">
                
                {/* Keyword search input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    {language === 'TH' ? 'ค้นหาด่วน' : 'Quick Search'}
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full pl-9 pr-4 py-2 text-xs bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-zinc-950 dark:focus:ring-white/20 transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Status select filter */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    {t.filterByStatus}
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-zinc-950 dark:focus:ring-white/20 transition-all duration-200"
                  >
                    <option value="ALL">{t.allStatus}</option>
                    <option value="PENDING">{t.statusPending}</option>
                    <option value="ACKNOWLEDGED">{t.statusAcknowledged}</option>
                  </select>
                </div>

                {/* Sender select filter */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    {t.filterBySender}
                  </label>
                  <select
                    value={senderFilter}
                    onChange={(e) => setSenderFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-zinc-950 dark:focus:ring-white/20 transition-all duration-200"
                  >
                    <option value="ALL">{t.allSenders}</option>
                    {uniqueSenders.map((s, i) => (
                      <option key={i} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Receiver location filter */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    {t.filterByReceiver}
                  </label>
                  <select
                    value={receiverFilter}
                    onChange={(e) => setReceiverFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50/50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-1.5 focus:ring-zinc-950 dark:focus:ring-white/20 transition-all duration-200"
                  >
                    <option value="ALL">{t.allReceivers}</option>
                    {PREDEFINED_RECIPIENTS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {language === 'TH' ? loc.nameTH : loc.nameEN}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
              
              {/* Reset filter trigger */}
              {(searchQuery || statusFilter !== 'ALL' || senderFilter !== 'ALL' || receiverFilter !== 'ALL') && (
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleClearFilters}
                    className="flex items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 font-sans uppercase tracking-wider"
                  >
                    <X className="w-3 h-3" />
                    <span>{t.clearFilters}</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Audit Log Table Grid */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-2xl shadow-xs overflow-hidden">
          
          <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-xs">
            <span className="font-mono text-zinc-400 uppercase tracking-wider">
              {t.showingRecords.replace('{count}', String(filteredNotes.length))}
            </span>
            <div className="flex items-center gap-1 text-zinc-400 font-sans">
              <Clock className="w-3.5 h-3.5" />
              <span>{language === 'TH' ? 'อัปเดตเรียลไทม์' : 'Real-time sync on'}</span>
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full border-collapse text-left text-xs min-w-[800px]">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 text-zinc-500 font-medium uppercase tracking-wider">
                  <th className="py-3 px-4 w-[130px]">{t.colNoteId}</th>
                  <th className="py-3 px-4 w-[160px]">{t.colSender}</th>
                  <th className="py-3 px-4 w-[160px]">{t.colReceiver}</th>
                  <th className="py-3 px-4">{t.colDetails}</th>
                  <th className="py-3 px-4 w-[120px]">{t.colStatus}</th>
                  <th className="py-3 px-4 w-[120px]">{t.colCreatedTime}</th>
                  <th className="py-3 px-4 w-[120px]">{t.colAckTime}</th>
                  <th className="py-3 px-4 w-[140px]">{t.colAckBy}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-sans text-zinc-600 dark:text-zinc-400">
                {filteredNotes.length > 0 ? (
                  filteredNotes.map((note) => {
                    const isAck = note.status === NoteStatus.ACKNOWLEDGED;
                    const isCopied = copiedId === note.id;
                    
                    return (
                      <tr
                        key={note.id}
                        className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/30 transition-colors duration-150"
                      >
                        {/* Note ID with interactive copy trigger */}
                        <td className="py-3.5 px-4 font-mono font-bold text-zinc-800 dark:text-zinc-200">
                          <button
                            onClick={() => handleCopyId(note.id)}
                            className="inline-flex items-center gap-1 hover:text-zinc-500 hover:underline text-left group"
                            title="Click to copy ID"
                          >
                            <span>{note.id}</span>
                            {isCopied ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3 text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </button>
                        </td>

                        {/* Sender */}
                        <td className="py-3.5 px-4 font-medium truncate max-w-[150px]" title={note.senderName}>
                          {note.senderName}
                        </td>

                        {/* Receiver Location */}
                        <td className="py-3.5 px-4 font-medium truncate max-w-[150px]" title={note.receiverName}>
                          {note.receiverName}
                        </td>

                        {/* Item Note Details */}
                        <td className="py-3.5 px-4 text-zinc-800 dark:text-zinc-300 font-medium whitespace-normal max-w-[280px]">
                          {note.noteDetail}
                        </td>

                        {/* Status tag */}
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isAck
                              ? 'bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border-emerald-500/10'
                              : 'bg-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-500/10'
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${isAck ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                            {isAck ? t.statusAcknowledged : t.statusPending}
                          </span>
                        </td>

                        {/* Created time */}
                        <td className="py-3.5 px-4 text-[11px] text-zinc-400 font-mono">
                          {new Date(note.createdAt).toLocaleString(undefined, {
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>

                        {/* Acknowledged time */}
                        <td className="py-3.5 px-4 text-[11px] text-zinc-400 font-mono">
                          {note.acknowledgedAt
                            ? new Date(note.acknowledgedAt).toLocaleString(undefined, {
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '—'}
                        </td>

                        {/* Acknowledged Staff */}
                        <td className="py-3.5 px-4 truncate max-w-[130px]" title={note.acknowledgedByName || ''}>
                          {note.acknowledgedByName || '—'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-zinc-400 bg-zinc-50/20 dark:bg-zinc-950/10">
                      {t.noAuditLogs}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

      </main>

    </div>
  );
};
