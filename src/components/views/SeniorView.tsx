import React, { useState } from 'react';
import {
  AlertTriangle,
  Pill,
  Heart,
  Gift,
  PhoneCall,
  Check,
  Coins,
  Sparkles,
  Volume2
} from 'lucide-react';
import { FamilyMember, MedicationItem, FamilyMemory, ThemeMode } from '../../types/family';
import { triggerCoinConfetti } from '../../lib/confetti';
import { RenderAvatar } from '../common/RenderAvatar';

interface SeniorViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  members: FamilyMember[];
  meds: MedicationItem[];
  memories: FamilyMemory[];
  onToggleMedTaken: (medId: string) => void;
  onHeartMemory: (memId: string) => void;
  onSendGrandparentBonus: (recipientId: string, coins: number, note: string) => void;
}

export const SeniorView: React.FC<SeniorViewProps> = ({
  theme,
  currentProfile,
  members,
  meds,
  memories,
  onToggleMedTaken,
  onHeartMemory,
  onSendGrandparentBonus,
}) => {
  const [sosTriggered, setSosTriggered] = useState(false);
  const [tipTargetKid, setTipTargetKid] = useState('Leo');
  const [tipCoins, setTipCoins] = useState(25);
  const [tipMessage, setTipMessage] = useState('Great job cleaning your bedroom, sweetheart!');

  const kids = members.filter((m) => m.role === 'kid');

  const handleSendTipWithConfetti = () => {
    const kid = kids.find((k) => k.name === tipTargetKid);
    if (kid) {
      triggerCoinConfetti({ count: 80 });
      onSendGrandparentBonus(kid.id, tipCoins, tipMessage);
    }
  };

  const handleTriggerEmergencySos = () => {
    setSosTriggered(true);
    triggerCoinConfetti({ count: 100 });
  };

  return (
    <div className="space-y-4 text-slate-900 dark:text-slate-100 pb-20">
      
      {/* Senior Mode Banner */}
      <div className="p-4 rounded-3xl bg-slate-900 border border-purple-500/40 text-white shadow-xl space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RenderAvatar avatar={currentProfile.avatar} name={currentProfile.name} sizeClass="w-10 h-10" />
            <div>
              <h2 className="text-lg font-black">{currentProfile.name}</h2>
              <p className="text-xs text-purple-300 font-bold">Grandparent / Senior Companion Mode</p>
            </div>
          </div>
          <button
            onClick={() => setSosTriggered(!sosTriggered)}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs rounded-2xl shadow flex items-center gap-1 animate-pulse"
          >
            <AlertTriangle size={14} /> Emergency SOS
          </button>
        </div>
      </div>

      {/* SOS RED ALERT PANEL */}
      {sosTriggered && (
        <div className="p-4 rounded-3xl bg-red-950 border-2 border-red-500 text-white space-y-3 shadow-2xl animate-bounce">
          <div className="flex items-center gap-2 text-red-300 font-black text-base">
            <PhoneCall size={20} className="animate-spin text-red-400" />
            <span>EMERGENCY SOS ALERT BROADCASTED</span>
          </div>
          <p className="text-xs text-red-100 leading-relaxed font-bold">
            Alert sent to Priya & Raj (Parents)! Live location shared & emergency response notified.
          </p>
          <button
            onClick={() => setSosTriggered(false)}
            className="w-full py-2 bg-red-800 hover:bg-red-700 text-white font-bold text-xs rounded-xl"
          >
            Cancel Alert
          </button>
        </div>
      )}

      {/* 1-TAP GRANDPARENT BONUS COIN TIP DISPENSER */}
      <div className="p-4 rounded-3xl bg-purple-950/60 border border-purple-500/40 text-white space-y-3 shadow-lg">
        <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
          <span className="text-sm font-black text-purple-200 flex items-center gap-1.5">
            <Gift size={18} className="text-amber-400" />
            <span>Send Grandparent Bonus Coins to Grandkids</span>
          </span>
          <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full">
            100% Matching Payout
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div>
            <label className="block text-purple-300 font-bold mb-1">Select Grandchild:</label>
            <div className="grid grid-cols-3 gap-2">
              {kids.map((k) => (
                <button
                  key={k.id}
                  onClick={() => setTipTargetKid(k.name)}
                  className={`py-2 px-3 rounded-2xl border text-xs font-black transition flex items-center justify-center gap-1.5 ${
                    tipTargetKid === k.name
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                      : 'bg-purple-900/50 border-purple-700 text-purple-200'
                  }`}
                >
                  <RenderAvatar avatar={k.avatar} name={k.name} sizeClass="w-5 h-5" /> <span>{k.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-purple-300 font-bold mb-1">Bonus Amount:</label>
            <div className="grid grid-cols-3 gap-2">
              {[15, 25, 50].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setTipCoins(amt)}
                  className={`py-2 border rounded-2xl font-black text-xs transition ${
                    tipCoins === amt
                      ? 'bg-emerald-500 text-white border-emerald-400 shadow'
                      : 'bg-purple-900/50 border-purple-700 text-purple-200'
                  }`}
                >
                  +{amt} 🪙
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-purple-300 font-bold mb-1">Encouragement Note:</label>
            <input
              type="text"
              value={tipMessage}
              onChange={(e) => setTipMessage(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl bg-purple-900/80 border border-purple-700 text-white"
            />
          </div>

          <button
            onClick={handleSendTipWithConfetti}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black text-xs rounded-2xl shadow active:scale-95 transition flex items-center justify-center gap-1.5"
          >
            <Coins size={16} /> Send +{tipCoins} Bonus Coins to {tipTargetKid}
          </button>
        </div>
      </div>

      {/* SENIOR DAILY MEDICATION SCHEDULE */}
      <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Pill size={18} className="text-purple-500" />
            <span>Medication Schedule</span>
          </div>
          <span className="text-xs text-purple-600 dark:text-purple-300 font-bold flex items-center gap-1">
            <Volume2 size={14} /> Voice Prompts Enabled
          </span>
        </div>

        <div className="space-y-2">
          {meds.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs"
            >
              <div>
                <div className="text-sm font-black text-slate-900 dark:text-slate-100">
                  {m.name} ({m.dosage})
                </div>
                <div className="text-xs text-slate-500">Scheduled: {m.time} ({m.recipient})</div>
              </div>

              {m.takenToday ? (
                <span className="text-xs font-black bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 px-3 py-1.5 rounded-full flex items-center gap-1">
                  <Check size={14} /> Taken
                </span>
              ) : (
                <button
                  onClick={() => onToggleMedTaken(m.id)}
                  className="bg-brand-purple text-white text-xs font-black px-4 py-2 rounded-xl shadow active:scale-95 transition"
                >
                  Mark Taken
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SENIOR PHOTO MEMORIES GALLERY */}
      <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
          Family Photo Memories & Love
        </h3>
        <div className="space-y-3">
          {memories.map((mem) => (
            <div key={mem.id} className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
              <img src={mem.img} className="w-full h-40 object-cover rounded-xl" alt={mem.title} />
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200">{mem.title}</span>
                <button
                  onClick={() => onHeartMemory(mem.id)}
                  className="px-3 py-1.5 bg-pink-100 dark:bg-pink-500/20 text-pink-700 dark:text-pink-300 font-black rounded-xl flex items-center gap-1 active:scale-95 transition"
                >
                  <Heart size={14} className="fill-pink-500 text-pink-500" /> {mem.hearts}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
