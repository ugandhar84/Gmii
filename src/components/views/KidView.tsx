import React, { useState } from 'react';
import { HelpCircle, Coins, CheckCircle2, Gift, Trophy, Sparkles, Camera, Play, Flame, Star, Award, Calendar, BookOpen, MapPin, Car, Clock } from 'lucide-react';
import { FamilyMember, HouseholdQuest, PerkItem, ScheduleEvent, ThemeMode } from '../../types/family';
import { triggerCoinConfetti } from '../../lib/confetti';
import { RenderAvatar } from '../common/RenderAvatar';

interface KidViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  quests: HouseholdQuest[];
  perks: PerkItem[];
  events?: ScheduleEvent[];
  onRequestHelpOpen?: () => void;
  onClaimQuest: (questId: string) => void;
  onSubmitProof: (questId: string) => void;
  onRedeemPerk: (title: string, cost: number) => void;
}

export const KidView: React.FC<KidViewProps> = ({
  theme,
  currentProfile,
  quests,
  perks,
  events = [],
  onRequestHelpOpen,
  onClaimQuest,
  onSubmitProof,
  onRedeemPerk,
}) => {
  const [selectedKidTab, setSelectedKidTab] = useState<'myQuests' | 'piggyBank' | 'wishlist' | 'schoolSchedule'>('myQuests');

  const myQuests = quests.filter((q) => q.assignee === currentProfile.name || !q.assignee);
  const myCompletedCount = quests.filter((q) => q.assignee === currentProfile.name && q.status === 'completed').length;

  // Filter school schedule & activities for this specific kid
  const myEvents = events.filter(
    (e) => (e.member && (e.member.includes(currentProfile.name) || e.member.includes('Leo') || e.member.includes('Maya'))) || e.category === 'School'
  );

  const handleQuickClaim = (qId: string) => {
    triggerCoinConfetti({ count: 50 });
    onClaimQuest(qId);
  };

  return (
    <div className="space-y-4 text-slate-900 dark:text-slate-100 pb-20">
      
      {/* Kid Mode Top Header banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow-xl space-y-2 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RenderAvatar avatar={currentProfile.avatar} name={currentProfile.name} sizeClass="w-10 h-10" />
            <div>
              <h2 className="text-base font-black tracking-wide">Hey {currentProfile.name}! 👋</h2>
              <p className="text-[10px] text-purple-100 font-bold">Kid Champion Mode Active</p>
            </div>
          </div>
          <div className="bg-amber-400 text-slate-950 px-3 py-1.5 rounded-2xl font-black text-xs shadow flex items-center gap-1">
            <span>🪙 {currentProfile.mainCoins || 0}</span>
            <span className="text-[9px] text-slate-800">Store Coins</span>
          </div>
        </div>

        {/* Streak Bar */}
        <div className="flex items-center justify-between bg-black/20 p-2 rounded-2xl text-xs font-bold">
          <span className="flex items-center gap-1 text-amber-200">
            <Flame size={16} className="text-amber-400 animate-bounce" /> {currentProfile.streak || 3} Day Daily Streak!
          </span>
          <span className="text-emerald-200 text-[10px]">Grandparent Bonus: {currentProfile.gpCoins || 0} 🪙</span>
        </div>
      </div>

      {/* Ask Family for Help & Tutoring Quick Card */}
      {onRequestHelpOpen && (
        <div className="p-3.5 rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-white/20 flex-shrink-0">
              <HelpCircle size={20} />
            </div>
            <div>
              <div className="text-xs font-black">Need Homework Tutoring or a Ride?</div>
              <div className="text-[10px] text-indigo-100 font-medium">Request parents, grandparents, or AI tutor to guide you!</div>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={onRequestHelpOpen}
              className="px-3 py-2 bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow active:scale-95 transition flex items-center gap-1"
            >
              🎓 Request Tutor
            </button>
          </div>
        </div>
      )}

      {/* Kid Big Navigation Pills */}
      <div className="grid grid-cols-4 gap-1.5 text-xs font-black">
        <button
          onClick={() => setSelectedKidTab('myQuests')}
          className={`py-2.5 rounded-2xl shadow transition-all flex flex-col items-center gap-1 ${
            selectedKidTab === 'myQuests'
              ? 'bg-purple-600 text-white ring-2 ring-purple-400'
              : 'bg-white dark:bg-[#131927] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Trophy size={16} />
          <span className="text-[10px]">Quests</span>
        </button>
        <button
          onClick={() => setSelectedKidTab('schoolSchedule')}
          className={`py-2.5 rounded-2xl shadow transition-all flex flex-col items-center gap-1 ${
            selectedKidTab === 'schoolSchedule'
              ? 'bg-blue-600 text-white ring-2 ring-blue-400'
              : 'bg-white dark:bg-[#131927] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <BookOpen size={16} />
          <span className="text-[10px]">Schedule</span>
        </button>
        <button
          onClick={() => setSelectedKidTab('piggyBank')}
          className={`py-2.5 rounded-2xl shadow transition-all flex flex-col items-center gap-1 ${
            selectedKidTab === 'piggyBank'
              ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300'
              : 'bg-white dark:bg-[#131927] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Coins size={16} />
          <span className="text-[10px]">Piggy Bank</span>
        </button>
        <button
          onClick={() => setSelectedKidTab('wishlist')}
          className={`py-2.5 rounded-2xl shadow transition-all flex flex-col items-center gap-1 ${
            selectedKidTab === 'wishlist'
              ? 'bg-pink-600 text-white ring-2 ring-pink-400'
              : 'bg-white dark:bg-[#131927] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Gift size={16} />
          <span className="text-[10px]">Rewards</span>
        </button>
      </div>

      {/* KID TAB: SCHOOL SCHEDULE & ACTIVITIES */}
      {selectedKidTab === 'schoolSchedule' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
              <BookOpen size={14} /> My Classes & School Timetable
            </span>
            <span className="text-emerald-500">Parent Verified ✓</span>
          </div>

          <div className="space-y-2.5">
            {myEvents.length === 0 ? (
              <div className="p-6 rounded-3xl bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 text-center space-y-2">
                <BookOpen size={28} className="text-blue-400 mx-auto" />
                <div className="text-xs font-bold">No Classes Logged Today</div>
                <p className="text-[10px] text-slate-400">Your parents will scan school flyers or add your class schedule here.</p>
              </div>
            ) : (
              myEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-4 rounded-3xl border shadow-sm bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Clock size={10} /> {ev.time}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">{ev.date}</span>
                  </div>

                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">{ev.title}</h3>
                    {ev.location && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} className="text-purple-500" /> {ev.location}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1 font-medium">
                      <Car size={13} className="text-blue-500" /> Driver / Tutor: <strong className="text-slate-900 dark:text-slate-100">{ev.driver || 'Assigned by Parent'}</strong>
                    </span>
                    {onRequestHelpOpen && (
                      <button
                        onClick={onRequestHelpOpen}
                        className="px-2.5 py-1 bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30 font-bold text-[10px] rounded-xl transition"
                      >
                        🆘 Need Ride / Help
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* KID TAB 1: MY QUESTS */}
      {selectedKidTab === 'myQuests' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
            <span>Tasks to Earn Coins ({myQuests.length})</span>
            <span className="text-emerald-500">Completed Today: {myCompletedCount}</span>
          </div>

          <div className="space-y-2.5">
            {myQuests.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-3xl border shadow-sm bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-extrabold px-2 py-0.5 rounded-full">
                      {q.category}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{q.title}</h3>
                  </div>
                  <span className="font-black text-amber-500 text-sm bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20">
                    +{q.coins} 🪙
                  </span>
                </div>

                {q.status === 'pool' && (
                  <button
                    onClick={() => handleQuickClaim(q.id)}
                    className="w-full py-2.5 bg-brand-purple hover:bg-purple-600 text-white font-extrabold text-xs rounded-2xl shadow active:scale-95 transition"
                  >
                    ⚡ Claim This Quest (+{q.coins} Coins)
                  </button>
                )}

                {q.status === 'todo' && (
                  <button
                    onClick={() => {
                      onSubmitProof(q.id);
                      triggerCoinConfetti({ count: 40 });
                    }}
                    className="w-full py-2.5 bg-brand-emerald hover:bg-emerald-600 text-white font-extrabold text-xs rounded-2xl shadow active:scale-95 transition flex items-center justify-center gap-1.5"
                  >
                    <Camera size={15} /> Take Photo Proof to Get Paid
                  </button>
                )}

                {q.status === 'review' && (
                  <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-amber-800 dark:text-amber-200 text-xs text-center font-bold">
                    ⏳ Photo submitted! Parent review in progress...
                  </div>
                )}

                {q.status === 'completed' && (
                  <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-emerald-800 dark:text-emerald-300 text-xs text-center font-bold flex items-center justify-center gap-1">
                    <CheckCircle2 size={16} /> Completed & Paid (+{q.coins} 🪙)
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KID TAB 2: PIGGY BANK */}
      {selectedKidTab === 'piggyBank' && (
        <div className="p-5 rounded-3xl bg-amber-950/40 border border-amber-500/40 text-amber-100 space-y-4 shadow-xl">
          <div className="text-center space-y-1">
            <div className="text-5xl">🐷🪙</div>
            <h3 className="text-lg font-black text-amber-300">Your Coin Piggy Bank</h3>
            <div className="text-3xl font-black text-amber-400">
              {currentProfile.mainCoins || 0} <span className="text-xs text-amber-200 font-bold">Main Store Coins</span>
            </div>
            <div className="text-sm font-bold text-emerald-300">
              + {currentProfile.gpCoins || 0} <span className="text-xs text-emerald-200">Grandparent Bonus Coins</span>
            </div>
          </div>

          <div className="p-3 bg-amber-900/40 rounded-2xl border border-amber-500/30 text-xs space-y-1">
            <div className="font-bold text-amber-200">💡 How cash outs work:</div>
            <p className="text-[11px] text-amber-100/80 leading-relaxed">
              10 Coins = $1.00 USD cash allowance! Ask mom or dad during Friday Family Dinner to confirm your receipt and cash out.
            </p>
          </div>
        </div>
      )}

      {/* KID TAB 3: WISHLIST / PERKS */}
      {selectedKidTab === 'wishlist' && (
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
            Available Perks to Redeem ({perks.length})
          </div>

          <div className="grid grid-cols-2 gap-3">
            {perks.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-3xl border shadow-sm bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-2 text-xs"
              >
                <div className="space-y-1">
                  <div className="text-3xl">{p.icon}</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{p.title}</div>
                  <div className="text-amber-500 font-black">{p.coins} 🪙</div>
                </div>

                <button
                  onClick={() => onRedeemPerk(p.title, p.coins)}
                  className="w-full py-2 bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-xs rounded-xl shadow active:scale-95 transition"
                >
                  🎁 Redeem
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
