import React, { useState } from 'react';
import { Plus, ShoppingBag, Gift, Sparkles, Filter, Search, Bot } from 'lucide-react';
import { FamilyMember, PerkItem, ThemeMode, AiRewardSuggestionResult } from '../../types/family';
import { generateRewardSuggestionsWithAi } from '../../services/geminiService';
import { triggerSuperRewardBurst } from '../../lib/confetti';
import { familyStore } from '../../services/supabaseService';

interface StoreViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  perks: PerkItem[];
  onOpenAddCustomPerk: () => void;
  onRedeemPerk: (title: string, cost: number) => void;
}

export const StoreView: React.FC<StoreViewProps> = ({
  theme,
  currentProfile,
  perks,
  onOpenAddCustomPerk,
  onRedeemPerk,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [aiRewardSuggestions, setAiRewardSuggestions] = useState<AiRewardSuggestionResult | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [showAiSuggestions, setShowAiSuggestions] = useState<boolean>(false);
  const [appliedPerks, setAppliedPerks] = useState<Record<string, boolean>>({});

  const isKid = currentProfile.role === 'kid';
  const isParent = currentProfile.role === 'parent';

  const categories = ['All', 'Treats', 'Experiences', 'Screen Time', 'Privileges'];

  // Handle AI reward suggestions
  const handleGenerateAiRewards = async () => {
    setIsAiLoading(true);
    setShowAiSuggestions(true);
    const sampleKids: FamilyMember[] = [
      { id: '1', name: 'Leo', role: 'kid', age: 10, avatar: '👦', mainCoins: 120 },
      { id: '2', name: 'Maya', role: 'kid', age: 7, avatar: '👧', mainCoins: 90 },
      { id: '3', name: 'Sam', role: 'kid', age: 4, avatar: '👶', mainCoins: 30 },
    ];
    const res = await generateRewardSuggestionsWithAi(sampleKids);
    setAiRewardSuggestions(res);
    setIsAiLoading(false);
  };

  // Filtered perks
  const filteredPerks = perks.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleRedeemWithConfetti = (title: string, coins: number) => {
    triggerSuperRewardBurst();
    onRedeemPerk(title, coins);
  };

  return (
    <div className="space-y-3 text-slate-900 dark:text-slate-100 pb-20">
      
      {/* Top Title & Controls */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold tracking-tight">Family Perks Store</h2>
        {isKid ? (
          <div className="text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 flex items-center gap-1">
            <ShoppingBag size={12} className="text-amber-500" />
            <span>Store Wallet:</span>
            <span className="text-amber-600 dark:text-amber-400 font-black">{currentProfile.mainCoins || 0} 🪙</span>
          </div>
        ) : isParent ? (
          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateAiRewards}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] px-2.5 py-1.5 rounded-xl shadow flex items-center gap-1 active:scale-95 transition"
            >
              <Sparkles size={13} className="text-amber-300" /> AI Perks
            </button>
            <button
              onClick={onOpenAddCustomPerk}
              className="bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow flex items-center gap-1 active:scale-95 transition"
            >
              <Plus size={14} /> Add Perk
            </button>
          </div>
        ) : null}
      </div>

      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
        Note: Store perks are redeemed strictly from your Main Parent Wallet. Grandparent Bonus coins are cashed out via parents.
      </p>

      {/* AI REWARD SUGGESTION PANEL */}
      {showAiSuggestions && (
        <div className="p-4 rounded-3xl bg-slate-950 border border-purple-500/40 text-white space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
            <span className="text-xs font-black text-purple-300 flex items-center gap-1.5">
              <Bot size={16} className="text-purple-400" />
              <span>AI Experiential Reward Suggestions</span>
            </span>
            <button onClick={() => setShowAiSuggestions(false)} className="text-[10px] text-purple-400 hover:text-white">✕ Close</button>
          </div>

          {isAiLoading ? (
            <div className="text-xs text-purple-300 text-center animate-pulse py-2 font-bold">
              Gemini AI is analyzing behavior & generating age-tailored rewards...
            </div>
          ) : aiRewardSuggestions ? (
            <div className="space-y-2.5 text-xs">
              <p className="text-purple-200/90 text-[11px] leading-relaxed">
                💡 <strong>Incentive Strategy:</strong> {aiRewardSuggestions.incentiveStrategyNote}
              </p>
              <div className="space-y-2">
                {aiRewardSuggestions.personalizedPerks.map((perk, idx) => {
                  const isAdded = appliedPerks[`perk_${idx}`];

                  return (
                    <div key={idx} className="p-3 rounded-2xl bg-purple-900/40 border border-purple-500/30 flex items-center justify-between gap-2">
                      <div className="space-y-0.5 flex-1">
                        <div className="font-bold text-slate-100 flex items-center gap-1">
                          <span>{perk.icon}</span>
                          <span>{perk.title}</span>
                        </div>
                        <div className="text-[10px] text-purple-300">{perk.motivationReason} ({perk.targetKid})</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-amber-400 text-xs bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-400/30">
                          {perk.coins} 🪙
                        </span>
                        {isAdded ? (
                          <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-1 rounded-xl">
                            ✓ Added to Store
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              familyStore.addPerk({
                                title: perk.title,
                                coins: perk.coins,
                                category: perk.category || 'Experiences',
                                icon: perk.icon || '🎁',
                              });
                              setAppliedPerks((prev) => ({ ...prev, [`perk_${idx}`]: true }));
                            }}
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[10px] rounded-xl shadow active:scale-95 transition"
                          >
                            ➕ 1-Click Add
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="space-y-2">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Filter perks by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-purple"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1 text-xs font-bold">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-2xl whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-brand-purple text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Perk Cards */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        {filteredPerks.map((r) => (
          <div
            key={r.id}
            className="p-4 rounded-3xl border shadow-sm space-y-3 flex flex-col justify-between bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800"
          >
            <div className="space-y-1">
              <div className="text-3xl">{r.icon}</div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{r.title}</div>
              <div className="text-[10px] text-amber-600 dark:text-amber-400 font-extrabold">
                {r.coins} Coins 🪙 (${(r.coins * 0.1).toFixed(2)})
              </div>
            </div>

            {isKid ? (
              <button
                onClick={() => handleRedeemWithConfetti(r.title, r.coins)}
                className="w-full py-2 bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1"
              >
                <Gift size={13} /> Redeem Perk
              </button>
            ) : (
              <div className="text-[10px] text-slate-400 text-center py-1">
                {isParent ? 'Parent Catalog View' : 'Kid Mode Required'}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

