import React, { useState } from 'react';
import { X, HelpCircle, Send, Sparkles, ShieldCheck } from 'lucide-react';
import { FamilyMember, ThemeMode } from '../../types/family';
import { familyStore } from '../../services/supabaseService';

interface RequestHelpModalProps {
  isOpen: boolean;
  theme: ThemeMode;
  activeProfile: FamilyMember;
  members?: FamilyMember[];
  onClose: () => void;
}

export const RequestHelpModal: React.FC<RequestHelpModalProps> = ({
  isOpen,
  theme,
  activeProfile,
  members = [],
  onClose,
}) => {
  const isAdult = activeProfile.role === 'parent' || activeProfile.role === 'senior';
  const childrenList = members.filter((m) => m.role === 'child');
  const adultList = [
    ...members.filter((m) => m.role === 'parent' || m.role === 'senior').map((m) => m.name),
    'AI Family Tutor'
  ];

  const [selectedChild, setSelectedChild] = useState<string>(
    childrenList.length > 0 ? childrenList[0].name : 'Leo'
  );
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Homework' | 'Ride / Pickup' | 'Chore Assist' | 'Emotional / Advice' | 'General'>('Homework');
  const [urgency, setUrgency] = useState<'Low' | 'Medium' | 'High'>('High');
  const [preferredHelper, setPreferredHelper] = useState('Any Available Adult');
  const [rewardCoins, setRewardCoins] = useState(20);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const requesterName = isAdult ? selectedChild : activeProfile.name;
    const finalNote = isAdult ? `[Logged by ${activeProfile.name}] ${title}` : title;

    familyStore.addHelpRequest({
      requester: requesterName,
      title: preferredHelper && preferredHelper !== 'Any Available Adult' ? `[Assigned ${preferredHelper}] ${finalNote}` : finalNote,
      category,
      urgency,
      status: isAdult && preferredHelper !== 'Any Available Adult' ? 'assigned' : 'pending',
      assignedHelper: isAdult && preferredHelper !== 'Any Available Adult' ? preferredHelper : null,
      preferredHelper: preferredHelper !== 'Any Available Adult' ? preferredHelper : null,
      rewardCoins: category === 'Homework' ? rewardCoins : 15,
    });

    setTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md p-5 rounded-3xl bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 shadow-2xl text-slate-900 dark:text-slate-100 space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300">
              <HelpCircle size={20} />
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                {isAdult ? 'Dispatch Help Request for Child' : 'Ask Family for Help'}
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {isAdult
                  ? 'Assign homework tutoring, ride, or chore support for a child'
                  : 'Request parent, sibling, or grandparent assistance'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* Child Selector for Adult users */}
          {isAdult && (
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Which Child Needs Help?
              </label>
              <select
                value={selectedChild}
                onChange={(e) => setSelectedChild(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50/50 dark:bg-slate-900 text-xs font-bold text-purple-900 dark:text-purple-200 outline-none"
              >
                {childrenList.map((c) => (
                  <option key={c.id} value={c.name}>
                    🧒 {c.name} (Kid)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isAdult ? 'Support Topic / Task Details:' : 'What do you need help with?'}
            </label>
            <textarea
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isAdult
                  ? 'e.g. Needs help with 5th grade math fractions homework before 8 PM...'
                  : 'e.g. Need help solving math problem before quiz...'
              }
              rows={3}
              required
              className="w-full p-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category:</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-bold"
              >
                <option value="Homework">📚 Homework / Tutoring</option>
                <option value="Ride / Pickup">🚗 Ride / Pickup</option>
                <option value="Chore Assist">🧹 Chore Assist</option>
                <option value="Emotional / Advice">💖 Advice / Support</option>
                <option value="General">⚡ General Request</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Urgency Level:</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-bold"
              >
                <option value="High">🔴 High (Needed ASAP)</option>
                <option value="Medium">🟡 Medium (Today)</option>
                <option value="Low">🟢 Low (Sometime soon)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {isAdult ? 'Assign Helper / Tutor:' : 'Preferred Adult / Tutor (Optional):'}
            </label>
            <select
              value={preferredHelper}
              onChange={(e) => setPreferredHelper(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-bold"
            >
              <option value="Any Available Adult">👥 Any Available Adult</option>
              {adultList.map((aName) => (
                <option key={aName} value={aName}>
                  🎓 {aName} {aName === activeProfile.name ? '(Self)' : ''}
                </option>
              ))}
            </select>
          </div>

          {category === 'Homework' && (
            <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 space-y-1">
              <div className="flex justify-between font-bold text-purple-900 dark:text-purple-300">
                <span>Co-Learning Coin Bounty:</span>
                <span className="text-amber-500 font-black">+{rewardCoins} 🪙</span>
              </div>
              <p className="text-[10px] text-purple-700 dark:text-purple-400">
                Child & helper both earn bonus coins upon completion!
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-brand-purple hover:bg-purple-600 text-white font-black text-xs rounded-2xl shadow active:scale-95 transition flex items-center justify-center gap-1.5"
          >
            <Send size={15} /> {isAdult ? 'Dispatch Help Request for Child' : 'Submit Help Request to Family Dispatch'}
          </button>
        </form>
      </div>
    </div>
  );
};
