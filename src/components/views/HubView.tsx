import React from 'react';
import {
  Sparkles,
  PlusCircle,
  Calendar,
  Wallet,
  ArrowRight,
  Navigation,
  Clock,
  Zap,
  HelpCircle,
  AlertTriangle,
  MessageSquare,
  Car,
  BookOpen,
  ThumbsUp,
  Award
} from 'lucide-react';
import { FamilyMember, HouseholdQuest, ScheduleEvent, ThemeMode, HelpRequest } from '../../types/family';
import { HelpDispatchQueue } from '../common/HelpDispatchQueue';

interface HubViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  members: FamilyMember[];
  quests: HouseholdQuest[];
  events: ScheduleEvent[];
  helpRequests?: HelpRequest[];
  onRequestHelpOpen?: () => void;
  onOpenFlyerScanner: () => void;
  onOpenAddQuest: () => void;
  onOpenAddEvent: () => void;
  onOpenDispatchPickup: () => void;
  onOpenKidScheduleRequest: () => void;
  onInspectPhotoProof: (questId: string) => void;
  onApproveQuest: (questId: string) => void;
  onApproveKidScheduleRequest: (eventId: string) => void;
  onSwitchTab: (tab: any) => void;
  onSetQuestFilter: (filter: string) => void;
  onSetChatChannel: (channel: string) => void;
}

export const HubView: React.FC<HubViewProps> = ({
  theme,
  currentProfile,
  members,
  quests,
  events,
  helpRequests = [],
  onRequestHelpOpen = () => {},
  onOpenFlyerScanner,
  onOpenAddQuest,
  onOpenAddEvent,
  onOpenDispatchPickup,
  onOpenKidScheduleRequest,
  onInspectPhotoProof,
  onApproveQuest,
  onApproveKidScheduleRequest,
  onSwitchTab,
  onSetQuestFilter,
  onSetChatChannel,
}) => {
  const isParent = currentProfile.role === 'parent';
  const isKid = currentProfile.role === 'kid';
  const isSenior = currentProfile.role === 'senior';

  const pendingReviews = quests.filter((q) => q.status === 'review');
  const familyEventsToday = events.filter((e) => e.date === '2026-08-10' && e.category !== 'Work');
  const pendingKidRequests = events.filter((e) => e.approvalPending);
  const parentWorkConflicts = events.filter((e) => e.date === '2026-08-10' && e.category === 'Work' && e.conflict);

  const leo = members.find((m) => m.name.includes('Leo')) || members[2];
  const maya = members.find((m) => m.name.includes('Maya')) || members[3];

  return (
    <div className="space-y-4 text-slate-900 dark:text-slate-100 pb-20">
      
      {/* 1. PARENT EXECUTIVE MODE */}
      {isParent && (
        <>
          {/* Top Quick Actions Bar */}
          <div className="p-3 rounded-3xl border shadow-sm flex items-center justify-between gap-1.5 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
            <button
              onClick={onOpenFlyerScanner}
              className="flex-1 py-2 px-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-2xl text-[10px] font-black text-white flex items-center justify-center gap-1 shadow transition active:scale-95"
            >
              <Sparkles size={13} />
              <span>Scan Flyer</span>
            </button>
            <button
              onClick={onOpenAddQuest}
              className="flex-1 py-2 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-2xl text-[10px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 transition active:scale-95"
            >
              <PlusCircle size={13} className="text-emerald-500" />
              <span>+ Quest</span>
            </button>
            <button
              onClick={onOpenAddEvent}
              className="flex-1 py-2 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-2xl text-[10px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 transition active:scale-95"
            >
              <Calendar size={13} className="text-brand-purple" />
              <span>+ Event</span>
            </button>
          </div>

          {/* Pending Kid Schedule / Carpool Requests */}
          {pendingKidRequests.length > 0 && (
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 border border-amber-300 dark:border-amber-400/50 text-white rounded-3xl p-4 shadow-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
                  <HelpCircle size={15} className="text-amber-200" />
                  <span>Kid Schedule / Carpool Request</span>
                </div>
                <span className="bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                  Needs Approval
                </span>
              </div>

              {pendingKidRequests.map((kr) => (
                <div
                  key={kr.id}
                  className="bg-black/20 backdrop-blur-md rounded-2xl p-3 flex items-center justify-between border border-white/20 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{kr.member}: {kr.title}</div>
                    <div className="text-[10px] text-amber-100">Time: {kr.time} ({kr.category})</div>
                  </div>
                  <button
                    onClick={() => onApproveKidScheduleRequest(kr.id)}
                    className="bg-white text-slate-900 font-extrabold text-[10px] px-3 py-1.5 rounded-xl shadow active:scale-95 transition"
                  >
                    ✓ Claim Duty
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Family Support & Help Queue */}
          <HelpDispatchQueue
            theme={theme}
            currentProfile={currentProfile}
            helpRequests={helpRequests}
            members={members}
            onRequestHelpOpen={onRequestHelpOpen}
          />

          {/* Dual-Wallet Balances Summary Card */}
          <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
                <Wallet size={15} className="text-emerald-500" />
                <span>Family Dual-Wallet Balances</span>
              </div>
              <button
                onClick={() => onSwitchTab('vault')}
                className="text-[10px] text-purple-600 dark:text-purple-300 font-bold hover:underline flex items-center gap-0.5"
              >
                <span>Full Audit Ledger</span>
                <ArrowRight size={10} />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="text-base">👦</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Leo</span>
                </div>
                <div className="text-right">
                  <span className="text-amber-600 dark:text-amber-400 font-extrabold">
                    Store Wallet: {leo.mainCoins || 0}🪙 (${((leo.mainCoins || 0) * 0.1).toFixed(2)})
                  </span>
                  <span className="text-purple-600 dark:text-purple-300 font-bold text-[10px] block">
                    GP Gift Bonus: {leo.gpCoins || 0}🪙 (${((leo.gpCoins || 0) * 0.1).toFixed(2)})
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="text-base">👧</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Maya</span>
                </div>
                <div className="text-right">
                  <span className="text-amber-600 dark:text-amber-400 font-extrabold">
                    Store Wallet: {maya.mainCoins || 0}🪙 (${((maya.mainCoins || 0) * 0.1).toFixed(2)})
                  </span>
                  <span className="text-purple-600 dark:text-purple-300 font-bold text-[10px] block">
                    GP Gift Bonus: {maya.gpCoins || 0}🪙 (${((maya.gpCoins || 0) * 0.1).toFixed(2)})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* En Route Dispatcher Launcher */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white border border-emerald-400/30 rounded-3xl p-4 shadow-lg flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center font-bold">
                <Navigation size={20} />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Start Pickup / Trip</div>
                <div className="text-[10px] text-emerald-100">Broadcast "En Route" with ETA to family chat</div>
              </div>
            </div>
            <button
              onClick={onOpenDispatchPickup}
              className="bg-white text-emerald-900 hover:bg-emerald-50 font-black text-xs px-3.5 py-2 rounded-xl shadow transition active:scale-95"
            >
              En Route
            </button>
          </div>

          {/* Action Clearance Center (Chore Review) */}
          {pendingReviews.length > 0 && (
            <div className="bg-gradient-to-r from-purple-700 to-indigo-800 text-white rounded-3xl p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-purple-200">
                  Action Center: Chore Approvals
                </div>
                <span className="bg-white/20 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {pendingReviews.length} Awaiting Clearance
                </span>
              </div>

              {pendingReviews.map((pr) => (
                <div
                  key={pr.id}
                  className="bg-black/20 backdrop-blur-md rounded-2xl p-3 flex items-center justify-between border border-white/10"
                >
                  <div
                    className="flex items-center space-x-3 cursor-pointer"
                    onClick={() => onInspectPhotoProof(pr.id)}
                  >
                    {pr.proof ? (
                      <img
                        src={pr.proof}
                        className="w-11 h-11 rounded-xl object-cover ring-2 ring-white/40"
                        alt="Proof"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">📷</div>
                    )}
                    <div>
                      <div className="text-xs font-bold text-white">{pr.assignee} submitted:</div>
                      <div className="text-xs text-purple-100 font-semibold">{pr.title}</div>
                      <div className="text-[10px] text-amber-300 font-bold">
                        +{pr.coins} 🪙 (${(pr.coins * 0.1).toFixed(2)})
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onApproveQuest(pr.id)}
                    className="bg-white text-purple-950 hover:bg-purple-50 font-bold text-xs px-3.5 py-2 rounded-xl shadow transition active:scale-95"
                  >
                    ✓ Pay {pr.coins}🪙
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Today's Timeline */}
          <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
                <Clock size={15} className="text-brand-purple" />
                <span>Today's Family Timeline</span>
              </div>
              <button
                onClick={() => onSwitchTab('schedule')}
                className="text-[11px] text-purple-600 dark:text-purple-300 font-bold hover:underline"
              >
                Full Schedule →
              </button>
            </div>

            <div className="space-y-2">
              {familyEventsToday.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between text-xs p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-purple-600 dark:text-purple-300 text-[11px]">
                      {ev.time}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{ev.title}</span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      ev.conflict
                        ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 font-bold'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium'
                    }`}
                  >
                    {ev.driver || 'No Driver'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 2. KID HQ MODE */}
      {isKid && (
        <>
          {parentWorkConflicts.length > 0 && (
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 border border-amber-300 dark:border-amber-400/50 text-white rounded-3xl p-4 shadow-lg space-y-1 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
                  <AlertTriangle size={15} className="text-amber-200" />
                  <span>Parent Schedule Conflict Alert</span>
                </div>
                <span className="bg-white/20 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                  Parent Busy
                </span>
              </div>
              <p className="text-xs font-semibold text-amber-100">
                Priya (Mom) has a work call during afternoon activities. Dad or Grandma is covering pickups!
              </p>
            </div>
          )}

          {/* Family Support & Help Queue */}
          <HelpDispatchQueue
            theme={theme}
            currentProfile={currentProfile}
            helpRequests={helpRequests}
            members={members}
            onRequestHelpOpen={onRequestHelpOpen}
          />

          {/* Kid Quick Action Launcher */}
          <div className="p-3.5 rounded-3xl border shadow-sm space-y-2 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-100">
              <Zap size={15} className="text-amber-500" />
              <span>Kid Quick Launcher</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <button
                onClick={() => {
                  onSetChatChannel('m1');
                  onSwitchTab('chat');
                }}
                className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center transition"
              >
                <MessageSquare size={18} className="text-purple-500" />
                <span className="text-[9px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                  Parent Chat
                </span>
              </button>

              <button
                onClick={onOpenKidScheduleRequest}
                className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center transition"
              >
                <Car size={18} className="text-emerald-500" />
                <span className="text-[9px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                  Ask Ride
                </span>
              </button>

              <button
                onClick={onOpenKidScheduleRequest}
                className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center transition"
              >
                <BookOpen size={18} className="text-amber-500" />
                <span className="text-[9px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                  Ask Tutor
                </span>
              </button>

              <button
                onClick={() => {
                  onSwitchTab('quests');
                  onSetQuestFilter('cheer');
                }}
                className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center transition"
              >
                <ThumbsUp size={18} className="text-indigo-500" />
                <span className="text-[9px] font-bold text-slate-800 dark:text-slate-200 mt-1">
                  Cheer
                </span>
              </button>
            </div>
          </div>

          {/* Kid Dual Sub-Wallets Strip */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3.5 rounded-2xl border shadow-sm space-y-1 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">
                Main Store Wallet
              </div>
              <div className="text-lg font-black text-amber-500 dark:text-amber-400">
                {currentProfile.mainCoins || 0} Coins 🪙
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                Redeem Perks in Store
              </div>
            </div>

            <div className="p-3.5 rounded-2xl border shadow-sm space-y-1 bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-500/30">
              <div className="text-[10px] text-purple-700 dark:text-purple-300 font-bold uppercase">
                Grandparent Bonus
              </div>
              <div className="text-lg font-black text-purple-700 dark:text-purple-300">
                {currentProfile.gpCoins || 0} Coins 🪙
              </div>
              <div className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                Cash Out via Parents
              </div>
            </div>
          </div>
        </>
      )}

      {/* 3. SENIOR CAREGIVER MODE */}
      {isSenior && (
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-purple-800 to-indigo-900 border border-purple-400/30 p-4 rounded-3xl text-white space-y-2">
            <div className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
              <Award size={16} /> Senior Caregiver & Driver HQ
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              Grandparents have exclusive permissions to send Grandparent Bonus Tips into grandchildren's sub-wallets and assist with carpool schedules.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
