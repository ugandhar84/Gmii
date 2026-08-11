import React, { useState, useEffect } from 'react';
import { CalendarDays, Plus, HelpCircle, MapPin, Check, AlertTriangle, ShieldAlert, Bot, RefreshCw, ArrowRightLeft } from 'lucide-react';
import { FamilyMember, ScheduleEvent, ThemeMode, AiConflictAnalysis } from '../../types/family';
import { detectScheduleConflictsWithAi } from '../../services/geminiService';
import { familyStore } from '../../services/supabaseService';

interface ScheduleViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  events: ScheduleEvent[];
  selectedDate: string;
  scheduleFilterMember: string;
  onSelectDate: (date: string) => void;
  onSetScheduleFilterMember: (member: string) => void;
  onOpenMonthlyCalendar: () => void;
  onOpenAddEvent: () => void;
  onOpenKidScheduleRequest: () => void;
  onOpenDutySwap: (eventId: string) => void;
  onApproveKidScheduleRequest: (eventId: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  theme,
  currentProfile,
  events,
  selectedDate,
  scheduleFilterMember,
  onSelectDate,
  onSetScheduleFilterMember,
  onOpenMonthlyCalendar,
  onOpenAddEvent,
  onOpenKidScheduleRequest,
  onOpenDutySwap,
  onApproveKidScheduleRequest,
}) => {
  const [conflictAnalysis, setConflictAnalysis] = useState<AiConflictAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showConflictPanel, setShowConflictPanel] = useState(false);
  const [appliedSwap, setAppliedSwap] = useState<Record<string, boolean>>({});

  const [declineReasonMap, setDeclineReasonMap] = useState<Record<string, string>>({});
  const [showDeclineInput, setShowDeclineInput] = useState<string | null>(null);
  const [actionNoteMap, setActionNoteMap] = useState<Record<string, string>>({});

  const handleAcceptRide = (eventId: string) => {
    const note = actionNoteMap[eventId] || '';
    familyStore.respondToRideRequest(eventId, currentProfile.name, true, note);
  };

  const handleDeclineRide = (eventId: string) => {
    const reason = declineReasonMap[eventId] || actionNoteMap[eventId] || 'Schedule conflict';
    familyStore.respondToRideRequest(eventId, currentProfile.name, false, reason);
    setShowDeclineInput(null);
  };

  const handleWithdrawRide = (eventId: string) => {
    familyStore.withdrawRideRequest(eventId, currentProfile.name);
  };

  // Auto-run AI Conflict Detection whenever calendar events change or modify
  useEffect(() => {
    let isMounted = true;
    const runAutoCheck = async () => {
      setIsAnalyzing(true);
      const result = await detectScheduleConflictsWithAi(events);
      if (isMounted) {
        setConflictAnalysis(result);
        setIsAnalyzing(false);
        if (result.conflictsFound) {
          setShowConflictPanel(true);
        }
      }
    };
    runAutoCheck();
    return () => {
      isMounted = false;
    };
  }, [events.length, JSON.stringify(events.map(e => ({ id: e.id, driver: e.driver, date: e.date, time: e.time })))]);

  const baseDate = new Date(selectedDate + 'T00:00:00');
  const fifteenDays = [];

  const handleRunAiConflictCheck = async () => {
    setIsAnalyzing(true);
    setShowConflictPanel(true);
    const result = await detectScheduleConflictsWithAi(events);
    setConflictAnalysis(result);
    setIsAnalyzing(false);
  };

  for (let i = -7; i <= 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();

    const dayEvents = events.filter((e) => e.date === dateStr);
    const hasMedical = dayEvents.some((e) => e.category === 'Medical');
    const hasWork = dayEvents.some((e) => e.category === 'Work');
    const hasSports = dayEvents.some((e) => e.category === 'Sports');
    const hasSchool = dayEvents.some((e) => e.category === 'School' || e.category === 'Study');
    const count = dayEvents.length;

    fifteenDays.push({ dateStr, dayName, dayNum: d.getDate(), count, hasMedical, hasWork, hasSports, hasSchool });
  }

  let dayEvents = events.filter((e) => e.date === selectedDate);
  if (scheduleFilterMember !== 'all') {
    dayEvents = dayEvents.filter(
      (e) => (e.member && e.member.includes(scheduleFilterMember)) || e.driver === scheduleFilterMember
    );
  }

  const displayDateFormatted = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const isParent = currentProfile.role === 'parent';
  const isKid = currentProfile.role === 'kid';

  return (
    <div className="space-y-3 text-slate-900 dark:text-slate-100 pb-20">
      
      {/* Top Title & Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold tracking-tight leading-tight">Family Schedule</h2>
          <div className="text-[10px] text-purple-600 dark:text-purple-300 font-bold">{displayDateFormatted}</div>
        </div>
        <div className="flex gap-2">
          {isKid ? (
            <button
              onClick={onOpenKidScheduleRequest}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black px-3 py-1.5 rounded-xl shadow flex items-center gap-1 active:scale-95 transition"
            >
              <HelpCircle size={14} /> + Ask Help / Ride
            </button>
          ) : (
            <>
              <button
                onClick={onOpenMonthlyCalendar}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-sm hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                <CalendarDays size={14} className="text-brand-purple" /> Range
              </button>
              <button
                onClick={onOpenAddEvent}
                className="bg-brand-purple hover:bg-purple-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow flex items-center gap-1 active:scale-95 transition"
              >
                <Plus size={14} /> Event
              </button>
            </>
          )}
        </div>
      </div>

      {/* AI AGENT CONFLICT & LOGISTICS DETECTOR (Parent Control Only) */}
      {isParent && (
        <div className="p-3 rounded-2xl bg-slate-900 border border-purple-500/30 text-white flex items-center justify-between shadow">
          <div className="flex items-center gap-2">
            <Bot size={16} className="text-purple-400" />
            <span className="text-xs font-bold text-purple-200">AI Conflict & Driver Logistics Agent</span>
          </div>
          <button
            onClick={handleRunAiConflictCheck}
            className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow transition active:scale-95 flex items-center gap-1"
          >
            <AlertTriangle size={12} className="text-amber-300" /> Run AI Conflict Scan
          </button>
        </div>
      )}

      {/* AI CONFLICT RESULTS PANEL */}
      {showConflictPanel && (
        <div className="p-4 rounded-3xl bg-slate-950 border border-purple-500/40 text-white space-y-3 shadow-xl">
          <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
            <span className="text-xs font-black text-purple-300 flex items-center gap-1.5">
              <Bot size={16} className="text-purple-400" />
              <span>AI Conflict & Driver Swap Recommendations</span>
            </span>
            <button onClick={() => setShowConflictPanel(false)} className="text-[10px] text-purple-400 hover:text-white">✕ Close</button>
          </div>

          {isAnalyzing ? (
            <div className="p-3 text-center text-xs text-purple-300 font-bold flex items-center justify-center gap-2 animate-pulse">
              <RefreshCw size={14} className="animate-spin text-purple-400" />
              <span>Scanning events for time overlaps, missing drivers, and travel conflicts...</span>
            </div>
          ) : conflictAnalysis ? (
            <div className="space-y-2.5 text-xs">
              <p className="text-purple-200/90 leading-relaxed font-medium">
                {conflictAnalysis.summary}
              </p>

              {conflictAnalysis.hasConflict ? (
                <div className="space-y-2">
                  <div className="font-bold text-amber-400 text-[11px] flex items-center gap-1">
                    <ShieldAlert size={13} /> {conflictAnalysis.conflicts.length} Overlapping Logistics Conflicts Detected:
                  </div>

                  {conflictAnalysis.conflicts.map((c, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/30 space-y-1.5">
                      <div className="font-bold text-amber-200">{c.description}</div>
                      <div className="text-[10px] text-amber-300/80">Affected: {c.eventsInvolved.join(' & ')}</div>

                      {c.suggestedFix && (
                        <div className="pt-1.5 border-t border-amber-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                          <span className="text-emerald-300 font-bold">💡 AI Solution: {c.suggestedFix}</span>
                          {c.recommendedDriverSwap && (
                            appliedSwap[`swap_${idx}`] ? (
                              <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2.5 py-1 rounded-lg">
                                ✓ Driver Swapped to {c.recommendedDriverSwap}
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  // 1-Click Real Action: Directly execute driver swap in familyStore
                                  const targetEvent = events.find((e) => e.conflict || e.driver?.includes('Needs Driver')) || events[0];
                                  if (targetEvent) {
                                    familyStore.swapDriver(targetEvent.id, c.recommendedDriverSwap!);
                                    familyStore.sendMessage(
                                      'all',
                                      'AI Logistics Agent',
                                      `🚗 SCHEDULE UPDATE: Driver for "${targetEvent.title}" changed to ${c.recommendedDriverSwap}! Conflict resolved.`
                                    );
                                  }
                                  setAppliedSwap((prev) => ({ ...prev, [`swap_${idx}`]: true }));
                                }}
                                className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl shadow active:scale-95 transition flex items-center gap-1 text-[10px]"
                              >
                                ⚡ 1-Click Apply Swap to {c.recommendedDriverSwap}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 font-bold text-center">
                  ✅ No schedule conflicts detected! All drivers and events are smoothly covered.
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* Member Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-0.5">
        <button
          onClick={() => onSetScheduleFilterMember('all')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
            scheduleFilterMember === 'all'
              ? 'bg-brand-purple text-white shadow'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          All Members
        </button>
        <button
          onClick={() => onSetScheduleFilterMember('Leo')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
            scheduleFilterMember === 'Leo'
              ? 'bg-brand-purple text-white shadow'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          👦 Leo
        </button>
        <button
          onClick={() => onSetScheduleFilterMember('Maya')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
            scheduleFilterMember === 'Maya'
              ? 'bg-brand-purple text-white shadow'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          👧 Maya
        </button>
        <button
          onClick={() => onSetScheduleFilterMember('Priya (Mom)')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
            scheduleFilterMember === 'Priya (Mom)'
              ? 'bg-brand-purple text-white shadow'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          👩 Mom
        </button>
        <button
          onClick={() => onSetScheduleFilterMember('Alex (Dad)')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
            scheduleFilterMember === 'Alex (Dad)'
              ? 'bg-brand-purple text-white shadow'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          👨 Dad
        </button>
        <button
          onClick={() => onSetScheduleFilterMember('Grandma Mary')}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
            scheduleFilterMember === 'Grandma Mary'
              ? 'bg-brand-purple text-white shadow'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          👵 Grandma Mary
        </button>
      </div>

      {/* 15-Day Date Scroll Carousel */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar py-1">
        {fifteenDays.map((item) => {
          const isSelected = item.dateStr === selectedDate;
          return (
            <button
              key={item.dateStr}
              onClick={() => onSelectDate(item.dateStr)}
              className={`flex-shrink-0 w-12 py-2.5 rounded-2xl text-center text-xs flex flex-col items-center justify-between min-h-[62px] transition-all ${
                isSelected
                  ? 'bg-brand-purple text-white shadow-lg ring-2 ring-purple-400'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className={`text-[9px] font-black ${isSelected ? 'text-purple-100' : 'text-slate-400'}`}>
                {item.dayName}
              </div>
              <div className="font-extrabold text-sm">{item.dayNum}</div>

              <div className="flex gap-0.5 pt-1">
                {item.hasMedical && <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>}
                {item.hasWork && <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>}
                {item.hasSports && <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>}
                {item.hasSchool && <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>}
                {!item.hasMedical && !item.hasWork && !item.hasSports && !item.hasSchool && item.count > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                )}
                {item.count === 0 && <span className="w-1.5 h-1.5 rounded-full bg-transparent"></span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Timeline Events List */}
      <div className="relative pl-8 space-y-4 pt-1 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
        {dayEvents.length === 0 ? (
          <div className="p-6 rounded-3xl text-center space-y-2 bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800">
            <div className="text-2xl">📅</div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              No events scheduled for {displayDateFormatted}
            </div>
            <p className="text-[10px] text-slate-400">
              Tap "+ Ask Help / Ride" above to request parent assistance.
            </p>
          </div>
        ) : (
          dayEvents.map((ev) => (
            <div key={ev.id} className="relative">
              <div className="absolute -left-9 top-1 w-7 text-[10px] font-black text-purple-600 dark:text-purple-300 text-right leading-none">
                {ev.time.split(' ')[0]}
                <br />
                <span className="text-[8px] text-slate-400 font-semibold">{ev.time.split(' ')[1]}</span>
              </div>

              <div
                className={`absolute -left-5 top-1.5 w-3 h-3 rounded-full ring-4 ring-white dark:ring-slate-950 ${
                  ev.conflict
                    ? 'bg-amber-500'
                    : ev.category === 'Medical'
                    ? 'bg-rose-500'
                    : ev.category === 'Work'
                    ? 'bg-purple-500'
                    : 'bg-emerald-500'
                }`}
              ></div>

              <div
                className={`p-4 rounded-3xl border shadow-sm space-y-2 bg-white dark:bg-[#131927] ${
                  ev.conflict
                    ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/50 dark:bg-amber-500/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      ev.category === 'Work'
                        ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                        : ev.category === 'Medical'
                        ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                        : 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30'
                    }`}
                  >
                    {ev.category}
                  </span>
                  <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">{ev.time}</span>
                </div>

                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{ev.title}</div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    For: <strong className="text-slate-800 dark:text-slate-200">{ev.member}</strong>
                  </span>
                  {ev.location && (
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <MapPin size={11} /> {ev.location}
                    </span>
                  )}
                </div>

                {isParent && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px]">
                    <span className="text-slate-500 font-bold">Assign to Kid:</span>
                    <div className="flex items-center gap-1">
                      {['Leo', 'Maya', 'Sam', 'Leo & Maya'].map((kName) => (
                        <button
                          key={kName}
                          onClick={() => familyStore.assignEventMember(ev.id, kName)}
                          className={`px-2 py-0.5 rounded-lg border font-bold transition ${
                            ev.member === kName
                              ? 'bg-purple-600 text-white border-purple-500 shadow-sm'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {kName}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {ev.approvalPending && isParent ? (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="text-[10px] text-amber-600 dark:text-amber-300 font-bold flex items-center gap-1">
                      <AlertTriangle size={12} /> Kid Request Pending
                    </span>
                    <button
                      onClick={() => onApproveKidScheduleRequest(ev.id)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-1 rounded-xl shadow flex items-center gap-1"
                    >
                      <Check size={12} /> Approve & Claim
                    </button>
                  </div>
                ) : ev.driver ? (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-medium">
                        <span>🚗 Driver / Tutor:</span>
                        <strong className="text-slate-900 dark:text-slate-100">{ev.driver}</strong>
                      </span>
                      {ev.driverStatus === 'confirmed' && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                          ✓ Confirmed
                        </span>
                      )}
                      {ev.driverStatus === 'pending' && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 animate-pulse">
                          ⏳ Pending Confirmation
                        </span>
                      )}
                      {ev.driverStatus === 'rejected' && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                          ❌ Declined
                        </span>
                      )}
                    </div>

                    {/* Pending Confirmation Flow */}
                    {ev.driverStatus === 'pending' && (
                      <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2 text-[11px]">
                        <div className="text-amber-900 dark:text-amber-200 font-bold flex items-center justify-between">
                          <span>Awaiting driver response from {ev.driver}...</span>
                          <span className="text-[9px] text-amber-700 dark:text-amber-400">Owner: {ev.taskOwner || ev.driverRequestedBy || 'Parent'}</span>
                        </div>

                        {showDeclineInput === ev.id ? (
                          <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800 space-y-2">
                            <div className="text-[10px] font-bold text-rose-800 dark:text-rose-200">Select or type decline reason:</div>
                            <div className="flex flex-wrap gap-1">
                              {['Schedule conflict', 'Work meeting', 'Kid playing with system', 'Vehicle unavailable'].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setDeclineReasonMap((prev) => ({ ...prev, [ev.id]: preset }))}
                                  className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                                    declineReasonMap[ev.id] === preset ? 'bg-rose-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>
                            <input
                              type="text"
                              maxLength={150}
                              placeholder="Reason (max 150 chars)..."
                              value={declineReasonMap[ev.id] || ''}
                              onChange={(e) => setDeclineReasonMap((prev) => ({ ...prev, [ev.id]: e.target.value.slice(0, 150) }))}
                              className="w-full p-1.5 rounded text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                            />
                            <div className="flex justify-end gap-1">
                              <button onClick={() => setShowDeclineInput(null)} className="px-2 py-1 text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded">Cancel</button>
                              <button onClick={() => handleDeclineRide(ev.id)} className="px-3 py-1 text-[10px] bg-rose-600 text-white font-bold rounded">Confirm Decline</button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2 pt-1">
                            <input
                              type="text"
                              maxLength={150}
                              placeholder="Add note / comment for driver action (optional, max 150 chars)..."
                              value={actionNoteMap[ev.id] || ''}
                              onChange={(e) => setActionNoteMap((prev) => ({ ...prev, [ev.id]: e.target.value.slice(0, 150) }))}
                              className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-purple-500"
                            />
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                onClick={() => handleAcceptRide(ev.id)}
                                className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow text-xs flex items-center justify-center gap-1 active:scale-95 transition"
                              >
                                <Check size={13} /> Accept Ride
                              </button>
                              <button
                                onClick={() => setShowDeclineInput(ev.id)}
                                className="py-1.5 px-3 bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 hover:bg-rose-200 font-bold rounded-xl text-xs active:scale-95 transition"
                              >
                                Decline
                              </button>
                              {isParent && (
                                <button
                                  onClick={() => onOpenDutySwap(ev.id)}
                                  className="py-1.5 px-3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                                >
                                  Reassign
                                </button>
                              )}
                              {(currentProfile.name === ev.driverRequestedBy || currentProfile.name === ev.taskOwner) && (
                                <button
                                  onClick={() => handleWithdrawRide(ev.id)}
                                  className="py-1.5 px-2 text-rose-600 dark:text-rose-400 font-bold hover:underline text-[10px]"
                                >
                                  🗑️ Withdraw
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {ev.notes && (
                      <div className="text-[11px] font-semibold text-purple-900 dark:text-purple-200 bg-purple-50 dark:bg-purple-950/50 p-2 rounded-xl italic border border-purple-200 dark:border-purple-800/50">
                        📝 Note: "{ev.notes}"
                      </div>
                    )}

                    {/* Declined Info Box */}
                    {ev.driverStatus === 'rejected' && (
                      <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 space-y-1.5 text-xs">
                        <div className="font-extrabold text-rose-800 dark:text-rose-300 flex items-center gap-1">
                          <span>❌ Declines by {ev.declinedBy || ev.driver}:</span>
                          <span className="italic">"{ev.declineReason || 'Not available'}"</span>
                        </div>
                        {isParent && (
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => onOpenDutySwap(ev.id)}
                              className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow active:scale-95 transition flex items-center gap-1"
                            >
                              <ArrowRightLeft size={12} /> Reassign Driver Now
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Duty Swap / Driver Reassignment for Parents */}
                    {(ev.conflict || ev.driverStatus === 'rejected') && isParent && ev.driverStatus !== 'pending' && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => onOpenDutySwap(ev.id)}
                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs px-3 py-1.5 rounded-xl shadow active:scale-95 transition flex items-center gap-1"
                        >
                          <ArrowRightLeft size={12} /> Assign New Driver / Swap
                        </button>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
