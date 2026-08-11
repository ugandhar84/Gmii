import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, UserCheck, Clock, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { FamilyMember, HelpRequest, ThemeMode } from '../../types/family';
import { ROLE_PERMISSIONS, checkPermission } from '../../lib/rbac';
import { familyStore } from '../../services/supabaseService';
import { triggerCoinConfetti } from '../../lib/confetti';

interface HelpDispatchQueueProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  helpRequests: HelpRequest[];
  members: FamilyMember[];
  onRequestHelpOpen: () => void;
}

export const HelpDispatchQueue: React.FC<HelpDispatchQueueProps> = ({
  theme,
  currentProfile,
  helpRequests,
  members,
  onRequestHelpOpen,
}) => {
  const canApprove = checkPermission(currentProfile.role, 'canApproveHelpRequests');
  const pendingRequests = helpRequests.filter((r) => r.status === 'pending');
  const activeAssigned = helpRequests.filter((r) => r.status === 'assigned');
  const completedRequests = helpRequests.filter((r) => r.status === 'completed').slice(0, 3);

  const [declineReasonMap, setDeclineReasonMap] = useState<Record<string, string>>({});
  const [showDeclineInput, setShowDeclineInput] = useState<string | null>(null);
  const [assignNoteMap, setAssignNoteMap] = useState<Record<string, string>>({});
  const [selectedHelperMap, setSelectedHelperMap] = useState<Record<string, string>>({});

  const handleDeclineRequest = (requestId: string) => {
    const reason = declineReasonMap[requestId] || 'Request dismissed by parent';
    familyStore.declineHelpRequest(requestId, currentProfile.name, reason);
    setShowDeclineInput(null);
  };

  const handleWithdrawRequest = (requestId: string) => {
    familyStore.withdrawHelpRequest(requestId, currentProfile.name);
  };

  const handleAssignHelper = (requestId: string, overrideHelper?: string) => {
    const helperName = overrideHelper || selectedHelperMap[requestId];
    if (!helperName) return;
    const note = assignNoteMap[requestId] || '';
    familyStore.approveAndAssignHelpRequest(requestId, helperName, note);
    triggerCoinConfetti({ count: 50 });
  };

  const handleMarkCompleted = (requestId: string) => {
    familyStore.completeHelpRequest(requestId);
    triggerCoinConfetti({ count: 70 });
  };

  // Get list of adult members + AI Tutor for assignment
  const adultHelpers = [
    ...members.filter((m) => m.role === 'parent' || m.role === 'senior').map((m) => m.name),
    'AI Family Tutor'
  ];

  return (
    <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300">
            <HelpCircle size={18} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <span>Family Support & Help Queue</span>
              {canApprove && (
                <span className="text-[9px] bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-extrabold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                  <ShieldCheck size={10} /> Parent RBAC
                </span>
              )}
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Kids ask for assistance & parents approve/self-assign
            </p>
          </div>
        </div>

        <button
          onClick={onRequestHelpOpen}
          className="px-3 py-1.5 bg-brand-purple hover:bg-purple-600 text-white font-extrabold text-xs rounded-2xl shadow active:scale-95 transition flex items-center gap-1"
        >
          <Plus size={14} /> Ask for Help
        </button>
      </div>

      {/* Queue Body */}
      {helpRequests.length === 0 ? (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-center text-xs text-slate-500">
          No active help requests. Kids can click "Ask for Help" anytime!
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Pending Requests */}
          {pendingRequests.map((req) => (
            <div
              key={req.id}
              className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-amber-600 dark:text-amber-400">
                      🙋 {req.requester} needs help:
                    </span>
                    <span className="text-[9px] bg-amber-200 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-extrabold px-2 py-0.5 rounded-full">
                      {req.category}
                    </span>
                    {req.urgency === 'High' && (
                      <span className="text-[9px] bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-black px-2 py-0.5 rounded-full">
                        🔴 Urgent
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-slate-800 dark:text-slate-200 text-xs mt-1">
                    "{req.title}"
                  </div>
                </div>

                {req.rewardCoins && (
                  <span className="font-black text-amber-500 text-xs bg-amber-500/20 px-2 py-1 rounded-xl">
                    +{req.rewardCoins} 🪙
                  </span>
                )}
              </div>

              {/* Action according to RBAC */}
              {canApprove ? (
                <div className="pt-2 border-t border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-extrabold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                      <ShieldCheck size={11} /> Assign Tutor / Helper or Decline:
                    </span>
                    <button
                      onClick={() => setShowDeclineInput(showDeclineInput === req.id ? null : req.id)}
                      className="text-[10px] font-extrabold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-0.5"
                    >
                      ❌ Decline Request
                    </button>
                  </div>

                  {/* Decline Reason Panel */}
                  {showDeclineInput === req.id && (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800/80 space-y-2">
                      <div className="text-[10px] font-extrabold text-rose-800 dark:text-rose-300">
                        Select or Type Reason to Decline:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {[
                          'Kid playing with system',
                          'Do homework first',
                          'Ask again after chores',
                          'Parents busy right now'
                        ].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              setDeclineReasonMap((prev) => ({ ...prev, [req.id]: preset }))
                            }
                            className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border ${
                              declineReasonMap[req.id] === preset
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        maxLength={150}
                        placeholder="Custom reason (max 150 chars)..."
                        value={declineReasonMap[req.id] || ''}
                        onChange={(e) =>
                          setDeclineReasonMap((prev) => ({ ...prev, [req.id]: e.target.value.slice(0, 150) }))
                        }
                        className="w-full p-1.5 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      />
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => setShowDeclineInput(null)}
                          className="px-2 py-1 text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleDeclineRequest(req.id)}
                          className="px-3 py-1 text-[10px] bg-rose-600 text-white font-black rounded-lg shadow"
                        >
                          Confirm Decline
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Approve / Self-Claim & Dropdown Selector + Dynamic Notes Input */}
                  <div className="space-y-2 pt-1">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <button
                        onClick={() => handleAssignHelper(req.id, currentProfile.name)}
                        className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        ⚡ Self-Assign ({currentProfile.name.split(' ')[0]})
                      </button>
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <select
                          value={selectedHelperMap[req.id] || ''}
                          onChange={(e) =>
                            setSelectedHelperMap((prev) => ({ ...prev, [req.id]: e.target.value }))
                          }
                          className="flex-1 min-w-0 p-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700/60 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-purple-500 shadow-sm truncate"
                        >
                          <option value="">Assign helper...</option>
                          {adultHelpers
                            .filter((hName) => hName !== req.assignedHelper)
                            .map((hName) => (
                              <option key={hName} value={hName}>
                                {hName}
                              </option>
                            ))}
                        </select>
                        <button
                          disabled={!selectedHelperMap[req.id]}
                          onClick={() => handleAssignHelper(req.id)}
                          className="px-3 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-extrabold text-xs rounded-xl shadow transition active:scale-95 shrink-0"
                        >
                          Assign
                        </button>
                      </div>
                    </div>

                    {/* Show Notes Input dynamically ONLY when a helper different from currentProfile is chosen */}
                    {selectedHelperMap[req.id] && selectedHelperMap[req.id] !== currentProfile.name && (
                      <div className="space-y-1">
                        <input
                          type="text"
                          maxLength={150}
                          placeholder={`Reason / Note for ${selectedHelperMap[req.id]} (optional)...`}
                          value={assignNoteMap[req.id] || ''}
                          onChange={(e) =>
                            setAssignNoteMap((prev) => ({ ...prev, [req.id]: e.target.value.slice(0, 150) }))
                          }
                          className="w-full min-w-0 p-2 rounded-xl bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-700/60 text-xs text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-purple-500"
                        />
                        <div className="text-[9px] text-purple-600 dark:text-purple-300 text-right font-medium">
                          {(assignNoteMap[req.id] || '').length}/150 chars
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between text-[10px] font-bold text-amber-700 dark:text-amber-300 pt-1">
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> Waiting for parent approval & tutor assignment...
                  </span>
                  {(currentProfile.name === req.requester || currentProfile.role === 'kid') && (
                    <button
                      onClick={() => handleWithdrawRequest(req.id)}
                      className="text-rose-600 dark:text-rose-400 hover:underline font-bold"
                    >
                      🗑️ Withdraw Request
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Assigned & In Progress Requests */}
          {activeAssigned.map((req) => (
            <div
              key={req.id}
              className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-purple-700 dark:text-purple-300">
                      🤝 {req.requester}'s Request
                    </span>
                    <span className="text-[9px] bg-purple-200 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200 font-extrabold px-2 py-0.5 rounded-full">
                      In Progress
                    </span>
                  </div>
                  <div className="font-bold text-slate-800 dark:text-slate-200 text-xs mt-1">
                    "{req.title}"
                  </div>
                </div>
              </div>

              {req.note && (
                <div className="text-[11px] font-semibold text-purple-900 dark:text-purple-200 bg-purple-500/15 p-2 rounded-xl italic">
                  📝 Note: "{req.note}"
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1 border-t border-purple-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <UserCheck size={13} /> Assigned Tutor/Helper: <strong className="text-purple-900 dark:text-purple-200 font-black">{req.assignedHelper || 'Parent'}</strong>
                  </span>
                  {(canApprove || currentProfile.name === req.assignedHelper || currentProfile.name === req.requester) && (
                    <button
                      onClick={() => handleMarkCompleted(req.id)}
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-[10px] rounded-xl shadow active:scale-95 transition flex items-center gap-1"
                    >
                      <CheckCircle2 size={12} /> Mark Completed
                    </button>
                  )}
                </div>

                {/* Reassign Option for Parents */}
                {canApprove && (
                  <div className="space-y-1.5 bg-purple-500/10 p-2.5 rounded-xl">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-[10px]">
                      <span className="font-bold text-purple-800 dark:text-purple-300 whitespace-nowrap shrink-0">
                        Reassign Tutor:
                      </span>
                      <div className="flex items-center gap-1.5 flex-1 min-w-0">
                        <select
                          value={selectedHelperMap[req.id] || ''}
                          onChange={(e) =>
                            setSelectedHelperMap((prev) => ({ ...prev, [req.id]: e.target.value }))
                          }
                          className="flex-1 min-w-0 p-1.5 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[10px] font-bold outline-none truncate"
                        >
                          <option value="">Reassign to...</option>
                          {adultHelpers
                            .filter((hName) => hName !== req.assignedHelper)
                            .map((hName) => (
                              <option key={hName} value={hName}>
                                {hName}
                              </option>
                            ))}
                        </select>
                        <button
                          disabled={!selectedHelperMap[req.id]}
                          onClick={() => handleAssignHelper(req.id, selectedHelperMap[req.id])}
                          className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-extrabold text-[10px] rounded-lg shadow transition active:scale-95 shrink-0"
                        >
                          Reassign
                        </button>
                      </div>
                    </div>

                    {/* Show notes input dynamically only if selected helper is different from currently assigned helper */}
                    {selectedHelperMap[req.id] && selectedHelperMap[req.id] !== req.assignedHelper && (
                      <div className="space-y-1">
                        <input
                          type="text"
                          maxLength={150}
                          placeholder={`Reason / Note for ${selectedHelperMap[req.id]} (optional)...`}
                          value={assignNoteMap[req.id] || ''}
                          onChange={(e) =>
                            setAssignNoteMap((prev) => ({ ...prev, [req.id]: e.target.value.slice(0, 150) }))
                          }
                          className="w-full min-w-0 p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-700 text-[10px] text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-purple-500"
                        />
                        <div className="text-[9px] text-purple-600 dark:text-purple-300 text-right font-medium">
                          {(assignNoteMap[req.id] || '').length}/150 chars
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Completed Requests */}
          {completedRequests.map((req) => (
            <div
              key={req.id}
              className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs flex items-center justify-between"
            >
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                <CheckCircle2 size={14} className="text-emerald-500" />
                <span>
                  <strong>{req.requester}:</strong> "{req.title}"
                </span>
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black">
                ✓ Helper: {req.assignedHelper}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
