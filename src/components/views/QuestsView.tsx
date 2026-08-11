import React, { useState } from 'react';
import { PlusCircle, ThumbsUp, Camera, CheckCircle2, Sparkles, Flame, ShieldAlert, Award, Bot, RefreshCw, ShieldCheck, HelpCircle } from 'lucide-react';
import { FamilyMember, HouseholdQuest, ThemeMode, AiChoreAutoBalanceResult, AiFomoAndPenaltyResult, AiChoresAdvice } from '../../types/family';
import { autoBalanceChoresWithAi, generateFomoAndPenaltiesAi, getAgenticChoresAdviceAi } from '../../services/geminiService';
import { familyStore } from '../../services/supabaseService';
import { checkPermission, getRoleBadgeColor } from '../../lib/rbac';

interface QuestsViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  quests: HouseholdQuest[];
  activeKidFilter: string;
  onSetKidFilter: (kid: string) => void;
  onOpenAddQuest: () => void;
  onClaimQuest: (questId: string) => void;
  onSubmitProof: (questId: string) => void;
  onInspectProof: (questId: string) => void;
  onApproveQuest: (questId: string) => void;
  onSendHighFive: (siblingName: string) => void;
}

export const QuestsView: React.FC<QuestsViewProps> = ({
  theme,
  currentProfile,
  quests,
  activeKidFilter,
  onSetKidFilter,
  onOpenAddQuest,
  onClaimQuest,
  onSubmitProof,
  onInspectProof,
  onApproveQuest,
  onSendHighFive,
}) => {
  const [activeTabStatus, setActiveTabStatus] = useState<'all' | 'todo' | 'review' | 'completed'>('all');
  const [showAiTool, setShowAiTool] = useState<'none' | 'autobalance' | 'fomo' | 'advice'>('none');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // AI Agent States
  const [autoBalanceResult, setAutoBalanceResult] = useState<AiChoreAutoBalanceResult | null>(null);
  const [fomoResult, setFomoResult] = useState<AiFomoAndPenaltyResult | null>(null);
  const [adviceResult, setAdviceResult] = useState<AiChoresAdvice | null>(null);
  const [appliedActions, setAppliedActions] = useState<Record<string, boolean>>({});

  const isParent = currentProfile.role === 'parent';
  const isKid = currentProfile.role === 'kid';
  const isSenior = currentProfile.role === 'senior';

  // Sample family members array for AI context
  const familyMembersSample: FamilyMember[] = [
    { id: '1', name: 'Leo', role: 'kid', age: 10, avatar: '👦', mainCoins: 120, gpCoins: 45 },
    { id: '2', name: 'Maya', role: 'kid', age: 7, avatar: '👧', mainCoins: 90, gpCoins: 60 },
    { id: '3', name: 'Sam', role: 'kid', age: 4, avatar: '👶', mainCoins: 30, gpCoins: 15 },
  ];

  // Handler for AI Auto-Balance
  const handleRunAutoBalance = async () => {
    setIsAiLoading(true);
    setShowAiTool('autobalance');
    const res = await autoBalanceChoresWithAi(familyMembersSample, quests);
    setAutoBalanceResult(res);
    setIsAiLoading(false);
  };

  // Handler for AI FOMO & Penalties
  const handleRunFomoAndPenalties = async () => {
    setIsAiLoading(true);
    setShowAiTool('fomo');
    const res = await generateFomoAndPenaltiesAi(quests, familyMembersSample);
    setFomoResult(res);
    setIsAiLoading(false);
  };

  // Handler for AI Chores Advice
  const handleRunAdvice = async () => {
    setIsAiLoading(true);
    setShowAiTool('advice');
    const res = await getAgenticChoresAdviceAi({ members: familyMembersSample, quests });
    setAdviceResult(res);
    setIsAiLoading(false);
  };

  // Filtering quests
  let filteredQuests = quests;

  // PRIVACY RULE: If user is a kid, strictly restrict visible quests to only those assigned to this kid or open pool quests. Never expose other kids' ledgers/chores.
  if (isKid) {
    if (activeKidFilter === 'cheer') {
      // Sibling cheer mode
    } else if (activeKidFilter === 'pool') {
      filteredQuests = filteredQuests.filter((q) => !q.assignee || q.status === 'pool');
    } else {
      filteredQuests = filteredQuests.filter(
        (q) =>
          q.assignee?.toLowerCase() === currentProfile.name.toLowerCase() ||
          !q.assignee ||
          q.status === 'pool'
      );
    }
  } else {
    if (activeKidFilter === 'cheer') {
      // Sibling Cheer Mode
    } else if (activeKidFilter !== 'all') {
      filteredQuests = filteredQuests.filter(
        (q) => q.assignee?.toLowerCase() === activeKidFilter.toLowerCase()
      );
    }
  }

  if (activeTabStatus !== 'all' && activeKidFilter !== 'cheer') {
    filteredQuests = filteredQuests.filter((q) => q.status === activeTabStatus);
  }

  return (
    <div className="space-y-4 text-slate-900 dark:text-slate-100 pb-20">
      
      {/* Top Title & Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black tracking-tight">Household Quests Engine</h2>
            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border flex items-center gap-1 ${getRoleBadgeColor(currentProfile.role)}`}>
              <ShieldCheck size={10} /> {currentProfile.role.toUpperCase()} RBAC
            </span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            {isParent
              ? 'Full clearance: Approve chores, self-assign help & pay coins'
              : 'Claim bounties, submit photo proof & ask family for assistance'}
          </p>
        </div>
        {isParent && (
          <button
            onClick={onOpenAddQuest}
            className="px-3 py-1.5 bg-brand-emerald hover:bg-emerald-600 text-white rounded-xl font-bold text-xs flex items-center gap-1 shadow transition active:scale-95"
          >
            <PlusCircle size={14} /> + Quest
          </button>
        )}
      </div>

      {/* AGENTIC AI LAYER BANNER (Parent Control Only) */}
      {isParent && (
        <div className="p-3.5 rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-md border border-purple-500/30 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-2xl bg-purple-500/30 flex items-center justify-center border border-purple-400/30">
                <Bot size={18} className="text-purple-300" />
              </div>
              <div>
                <div className="text-xs font-black tracking-tight text-purple-200 flex items-center gap-1.5">
                  <span>Gemini 3.6 Agentic AI Chores Engine</span>
                  <span className="text-[9px] bg-emerald-500/30 text-emerald-300 font-extrabold px-1.5 py-0.5 rounded-full border border-emerald-400/40">Active</span>
                </div>
                <p className="text-[10px] text-purple-300/80">Auto-balancing, FOMO bounties, penalties & age-based advice</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
            <button
              onClick={handleRunAutoBalance}
              className={`px-2 py-2 rounded-2xl flex items-center justify-center gap-1 transition shadow active:scale-95 ${
                showAiTool === 'autobalance'
                  ? 'bg-purple-500 text-white ring-2 ring-purple-300'
                  : 'bg-white/10 hover:bg-white/20 text-purple-100 border border-purple-400/20'
              }`}
            >
              <Sparkles size={13} className="text-amber-300" /> Auto-Balance
            </button>

            <button
              onClick={handleRunFomoAndPenalties}
              className={`px-2 py-2 rounded-2xl flex items-center justify-center gap-1 transition shadow active:scale-95 ${
                showAiTool === 'fomo'
                  ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300 font-extrabold'
                  : 'bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-400/20'
              }`}
            >
              <Flame size={13} className="text-amber-400" /> FOMO & Penalties
            </button>

            <button
              onClick={handleRunAdvice}
              className={`px-2 py-2 rounded-2xl flex items-center justify-center gap-1 transition shadow active:scale-95 ${
                showAiTool === 'advice'
                  ? 'bg-indigo-500 text-white ring-2 ring-indigo-300'
                  : 'bg-white/10 hover:bg-white/20 text-indigo-100 border border-indigo-400/20'
              }`}
            >
              <Award size={13} className="text-indigo-300" /> Chores Advice
            </button>
          </div>
        </div>
      )}

      {/* AI AGENT DISPLAY OVERLAY / CARDS */}
      {isAiLoading && (
        <div className="p-4 rounded-3xl bg-slate-900 border border-purple-500/30 text-purple-200 text-xs font-bold flex items-center gap-2 justify-center animate-pulse">
          <RefreshCw size={16} className="animate-spin text-purple-400" />
          <span>Gemini AI Agent is calculating optimal chore distribution & incentives...</span>
        </div>
      )}

      {/* AI TOOL 1: AUTO-BALANCE RESULT */}
      {!isAiLoading && showAiTool === 'autobalance' && autoBalanceResult && (
        <div className="p-4 rounded-3xl bg-slate-950 border border-purple-500/40 text-white space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
            <span className="text-xs font-black text-purple-300 flex items-center gap-1.5">
              <Sparkles size={16} className="text-amber-400" />
              <span>AI Chore Auto-Balancer (Age & Availability)</span>
            </span>
            <button onClick={() => setShowAiTool('none')} className="text-[10px] text-purple-400 hover:text-white">✕ Close</button>
          </div>
          <p className="text-xs text-purple-200/90 leading-relaxed font-medium">
            {autoBalanceResult.summary}
          </p>

          <div className="space-y-2 text-xs">
            <div className="font-bold text-amber-300 text-[11px]">Recommended Assignments:</div>
            {autoBalanceResult.assignments.map((item, idx) => {
              const matchedQuest = quests.find((q) => q.title.toLowerCase().includes(item.questTitle.toLowerCase()));
              const isApplied = appliedActions[`balance_${idx}`];

              return (
                <div key={idx} className="p-2.5 rounded-2xl bg-purple-900/40 border border-purple-500/30 flex items-center justify-between gap-2">
                  <div className="flex-1">
                    <div className="font-bold text-slate-100">{item.questTitle}</div>
                    <div className="text-[10px] text-purple-300">{item.reason}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-400/30">
                      👉 {item.recommendedKid}
                    </span>
                    {isApplied ? (
                      <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-1 rounded-xl">
                        ✓ Assigned
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          if (matchedQuest) {
                            familyStore.claimQuest(matchedQuest.id, item.recommendedKid);
                          } else {
                            familyStore.addQuest({
                              title: item.questTitle,
                              coins: 30,
                              category: 'General',
                              status: 'todo',
                              assignee: item.recommendedKid,
                              proof: null,
                              dueDate: '2026-08-11',
                              dueTime: '20:00',
                            });
                          }
                          setAppliedActions((prev) => ({ ...prev, [`balance_${idx}`]: true }));
                        }}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] rounded-xl shadow active:scale-95 transition"
                      >
                        ⚡ 1-Click Apply
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {autoBalanceResult.newSuggestedQuests?.length > 0 && (
            <div className="pt-2 border-t border-purple-800/60 space-y-2">
              <div className="font-bold text-emerald-300 text-[11px]">New Age-Tailored Bounties Created:</div>
              {autoBalanceResult.newSuggestedQuests.map((q, idx) => {
                const isAdded = appliedActions[`bounty_${idx}`];

                return (
                  <div key={idx} className="p-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-xs flex justify-between items-center gap-2">
                    <div className="flex-1">
                      <span className="font-bold text-emerald-200">{q.title}</span>
                      <span className="text-[10px] text-emerald-400 block">{q.reason}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-amber-400 text-[11px]">+{q.coins} 🪙</span>
                      {isAdded ? (
                        <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-1 rounded-xl">
                          ✓ Added to Board
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            familyStore.addQuest({
                              title: q.title,
                              coins: q.coins,
                              category: 'General',
                              status: 'pool',
                              assignee: q.assignee || null,
                              proof: null,
                              dueDate: '2026-08-11',
                              dueTime: '20:00',
                            });
                            setAppliedActions((prev) => ({ ...prev, [`bounty_${idx}`]: true }));
                          }}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] rounded-xl shadow active:scale-95 transition"
                        >
                          ➕ Add Bounty
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* AI TOOL 2: FOMO & PENALTIES RESULT */}
      {!isAiLoading && showAiTool === 'fomo' && fomoResult && (
        <div className="p-4 rounded-3xl bg-slate-950 border border-amber-500/40 text-white space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-amber-800/60 pb-2">
            <span className="text-xs font-black text-amber-400 flex items-center gap-1.5">
              <Flame size={16} className="text-amber-400 animate-pulse" />
              <span>AI FOMO Bounties & Penalty Warnings</span>
            </span>
            <button onClick={() => setShowAiTool('none')} className="text-[10px] text-amber-400 hover:text-white">✕ Close</button>
          </div>

          <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold leading-relaxed">
            {fomoResult.fomoNudgeSummary}
          </div>

          {/* Urgent Flash Bounties */}
          <div className="space-y-2">
            <div className="font-bold text-amber-300 text-[11px] flex items-center gap-1">
              <Flame size={13} /> Flash Coin Bonuses (+15 Expiring Soon!):
            </div>
            {fomoResult.urgentAlerts.map((alert, idx) => {
              const isActivated = appliedActions[`fomo_${idx}`];

              return (
                <div key={idx} className="p-2.5 rounded-2xl bg-amber-950/50 border border-amber-500/40 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold items-center">
                    <span className="text-amber-200">{alert.title}</span>
                    <span className="text-amber-400 font-black">+{alert.bonusCoins} Bonus 🪙</span>
                  </div>
                  <p className="text-[10px] text-amber-300">{alert.fomoMessage}</p>
                  
                  <div className="flex justify-end pt-1">
                    {isActivated ? (
                      <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2 py-1 rounded-xl">
                        🔥 Flash Bonus Active!
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          const targetQuest = quests.find((q) => q.title.toLowerCase().includes(alert.title.toLowerCase()));
                          if (targetQuest) {
                            targetQuest.coins += alert.bonusCoins;
                          }
                          familyStore.sendMessage(
                            'all',
                            'AI FOMO Agent',
                            `🔥 FLASH BOUNTY ACTIVATED: ${alert.title} now pays +${alert.bonusCoins} EXTRA COINS! Claim before timer expires!`
                          );
                          setAppliedActions((prev) => ({ ...prev, [`fomo_${idx}`]: true }));
                        }}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] rounded-xl shadow active:scale-95 transition"
                      >
                        🔥 1-Click Activate Flash Bonus
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Penalties & Force Assignments */}
          {fomoResult.penaltiesAndForceAssigns?.length > 0 && (
            <div className="pt-2 border-t border-amber-800/60 space-y-2">
              <div className="font-bold text-rose-400 text-[11px] flex items-center gap-1">
                <ShieldAlert size={13} /> Overdue Force Assignments & Penalties:
              </div>
              {fomoResult.penaltiesAndForceAssigns.map((pen, idx) => {
                const isForceApplied = appliedActions[`penalty_${idx}`];

                return (
                  <div key={idx} className="p-2.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-xs space-y-1.5">
                    <div className="flex justify-between font-bold text-rose-200 items-center">
                      <span>{pen.title} (Force assigned to {pen.targetKid})</span>
                      <span className="text-rose-400 font-black">-{pen.penaltyCoins} 🪙 Warning</span>
                    </div>
                    <p className="text-[10px] text-rose-300">{pen.action}</p>

                    <div className="flex justify-end pt-1">
                      {isForceApplied ? (
                        <span className="text-[10px] bg-rose-500 text-white font-black px-2 py-1 rounded-xl">
                          ⚠️ Force Assigned & Nudged
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            const targetQuest = quests.find((q) => q.title.toLowerCase().includes(pen.title.toLowerCase()));
                            if (targetQuest) {
                              targetQuest.assignee = pen.targetKid;
                              targetQuest.status = 'todo';
                            }
                            familyStore.sendMessage(
                              'all',
                              'Parent AI Agent',
                              `⚠️ OVERDUE ACTION: "${pen.title}" is now force-assigned to ${pen.targetKid}! Please complete immediately.`
                            );
                            setAppliedActions((prev) => ({ ...prev, [`penalty_${idx}`]: true }));
                          }}
                          className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] rounded-xl shadow active:scale-95 transition"
                        >
                          ⚠️ 1-Click Force Assign & Nudge Kid
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* AI TOOL 3: CHORES ADVICE RESULT */}
      {!isAiLoading && showAiTool === 'advice' && adviceResult && (
        <div className="p-4 rounded-3xl bg-slate-950 border border-indigo-500/40 text-white space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-indigo-800/60 pb-2">
            <span className="text-xs font-black text-indigo-300 flex items-center gap-1.5">
              <Award size={16} className="text-indigo-400" />
              <span>AI Parenting & Chore Coaching Advisor</span>
            </span>
            <button onClick={() => setShowAiTool('none')} className="text-[10px] text-indigo-400 hover:text-white">✕ Close</button>
          </div>

          <div className="p-2.5 rounded-2xl bg-indigo-900/40 border border-indigo-500/30 text-indigo-200 text-xs leading-relaxed font-medium">
            💡 <strong>Coaching Insight:</strong> {adviceResult.familyCoachingTip}
          </div>

          <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-black flex items-center justify-between">
            <span>⭐ Top Performer This Week:</span>
            <span>{adviceResult.topPerformer}</span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="font-bold text-indigo-300 text-[11px]">Personalized Kid Encouragement Notes:</div>
            {Object.entries(adviceResult.kidEncouragementNotes).map(([kid, note]) => (
              <div key={kid} className="p-2 rounded-2xl bg-slate-900 border border-slate-800 text-[11px]">
                <strong className="text-indigo-400">{kid}:</strong> <span className="text-slate-300">{note}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-indigo-800/60 flex justify-end">
            {appliedActions['advice_chat'] ? (
              <span className="text-[10px] bg-indigo-500 text-white font-black px-2 py-1 rounded-xl">
                ✓ Coaching Tip Broadcasted
              </span>
            ) : (
              <button
                onClick={() => {
                  familyStore.sendMessage(
                    'all',
                    'Parent AI Coach',
                    `💡 PARENTING TIP: ${adviceResult.familyCoachingTip}\n⭐ Top Performer: ${adviceResult.topPerformer}!`
                  );
                  setAppliedActions((prev) => ({ ...prev, ['advice_chat']: true }));
                }}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow active:scale-95 transition flex items-center gap-1"
              >
                📢 1-Click Send Coaching to Family Chat
              </button>
            )}
          </div>
        </div>
      )}

      {/* Horizontal Kid Filter Pill Carousel */}
      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1 text-xs font-bold">
        {isKid ? (
          <>
            <button
              onClick={() => onSetKidFilter('all')}
              className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition ${
                activeKidFilter === 'all'
                  ? 'bg-brand-purple text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              🎯 My Quests
            </button>
            <button
              onClick={() => onSetKidFilter('pool')}
              className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition ${
                activeKidFilter === 'pool'
                  ? 'bg-amber-500 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              ⚡ Open Bounties
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onSetKidFilter('all')}
              className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition ${
                activeKidFilter === 'all'
                  ? 'bg-brand-purple text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              All Quests
            </button>
            <button
              onClick={() => onSetKidFilter('leo')}
              className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition ${
                activeKidFilter === 'leo'
                  ? 'bg-amber-500 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              👦 Leo
            </button>
            <button
              onClick={() => onSetKidFilter('maya')}
              className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition ${
                activeKidFilter === 'maya'
                  ? 'bg-amber-500 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              👧 Maya
            </button>
            <button
              onClick={() => onSetKidFilter('sam')}
              className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition ${
                activeKidFilter === 'sam'
                  ? 'bg-amber-500 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              👶 Sam
            </button>
          </>
        )}
        <button
          onClick={() => onSetKidFilter('cheer')}
          className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition flex items-center gap-1 ${
            activeKidFilter === 'cheer'
              ? 'bg-indigo-600 text-white shadow'
              : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30'
          }`}
        >
          <ThumbsUp size={12} /> Sibling Cheer
        </button>
      </div>

      {/* Sibling Cheer Tab Content */}
      {activeKidFilter === 'cheer' ? (
        <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <ThumbsUp size={16} />
            <span>Sibling Praise & High-Five Board</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Send instant High Fives and peer encouragement to your brothers or sisters for finishing their chores!
          </p>

          <div className="space-y-2">
            {['Leo', 'Maya', 'Sam'].map((sibling) => (
              <div
                key={sibling}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs"
              >
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  Cheer {sibling} on chores today!
                </div>
                <button
                  onClick={() => onSendHighFive(sibling)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow active:scale-95 transition"
                >
                  🖐️ High Five!
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Status Filter Tabs */}
          <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-bold">
            <button
              onClick={() => setActiveTabStatus('all')}
              className={`pb-1 ${
                activeTabStatus === 'all'
                  ? 'text-brand-purple border-b-2 border-brand-purple'
                  : 'text-slate-400'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveTabStatus('todo')}
              className={`pb-1 ${
                activeTabStatus === 'todo'
                  ? 'text-brand-purple border-b-2 border-brand-purple'
                  : 'text-slate-400'
              }`}
            >
              To Do
            </button>
            <button
              onClick={() => setActiveTabStatus('review')}
              className={`pb-1 ${
                activeTabStatus === 'review'
                  ? 'text-brand-purple border-b-2 border-brand-purple'
                  : 'text-slate-400'
              }`}
            >
              In Review
            </button>
            <button
              onClick={() => setActiveTabStatus('completed')}
              className={`pb-1 ${
                activeTabStatus === 'completed'
                  ? 'text-brand-purple border-b-2 border-brand-purple'
                  : 'text-slate-400'
              }`}
            >
              Completed
            </button>
          </div>

          {/* Quests List */}
          <div className="space-y-3">
            {filteredQuests.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-3xl border shadow-sm space-y-2 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-300 dark:border-purple-500/30 mr-1.5">
                      {q.category}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">{q.title}</span>
                  </div>
                  <span className="text-amber-600 dark:text-amber-400 font-black text-xs">
                    +{q.coins} 🪙 (${(q.coins * 0.1).toFixed(2)})
                  </span>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                  <div>
                    Assignee: <span className="font-bold text-slate-700 dark:text-slate-300">{q.assignee || 'Open Bounty'}</span>
                  </div>
                  <div>Due: {q.dueTime || 'Tonight'}</div>
                </div>

                {/* Status Specific Actions */}
                <div className="pt-1.5 flex justify-end">
                  {q.status === 'pool' && (
                    <button
                      onClick={() => onClaimQuest(q.id)}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow active:scale-95 transition"
                    >
                      Claim Quest
                    </button>
                  )}

                  {q.status === 'todo' && (
                    <button
                      onClick={() => onSubmitProof(q.id)}
                      className="px-3.5 py-1.5 bg-brand-purple hover:bg-purple-600 text-white font-bold rounded-xl shadow active:scale-95 transition flex items-center gap-1"
                    >
                      <Camera size={13} /> Submit Photo Proof
                    </button>
                  )}

                  {q.status === 'review' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onInspectProof(q.id)}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                      >
                        Inspect Photo
                      </button>
                      {isParent && (
                        <button
                          onClick={() => onApproveQuest(q.id)}
                          className="px-3 py-1 bg-brand-emerald text-white font-bold rounded-xl shadow"
                        >
                          Approve & Pay
                        </button>
                      )}
                    </div>
                  )}

                  {q.status === 'completed' && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 size={12} /> Paid (+{q.coins}🪙)
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
