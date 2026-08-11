import React, { useState } from 'react';
import {
  Radar,
  Pill,
  Stethoscope,
  Image as ImageIcon,
  Receipt,
  Heart,
  Check,
  Sparkles,
  Send,
  Coins,
  Utensils,
  ShieldCheck,
  Baby,
  Bot,
  ListCheck,
  Battery,
  BatteryCharging,
  Navigation,
  MapPin,
  Clock,
  LocateFixed,
  RefreshCw,
  ChefHat,
  Timer,
  ShoppingBag,
  Plus,
  X,
  ChevronRight,
  CheckSquare,
  Square
} from 'lucide-react';
import {
  FamilyMember,
  MedicationItem,
  ImmunizationRecord,
  FamilyMemory,
  VaultSubTab,
  ThemeMode,
  AiMealSuggestionResult,
  AiMilestoneCheckResult,
  PrivacySanitizedPayload
} from '../../types/family';
import { RenderAvatar } from '../common/RenderAvatar';
import { 
  analyzeHealthSymptoms, 
  generateMealSuggestionsWithAi, 
  askParentAiAssistant, 
  checkChildMilestonesWithAi 
} from '../../services/geminiService';
import { familyStore } from '../../services/supabaseService';

interface VaultViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  members: FamilyMember[];
  meds: MedicationItem[];
  vaccines: ImmunizationRecord[];
  memories: FamilyMemory[];
  subTab: VaultSubTab;
  onSetSubTab: (subTab: VaultSubTab) => void;
  onToggleMedTaken: (medId: string) => void;
  onHeartMemory: (memId: string) => void;
  onTriggerParentPayout: (kidId: string, coins: number, walletLabel: string) => void;
  onConfirmKidReceipt: (kidId: string) => void;
  onSwitchTab?: (tab: any) => void;
}

export const VaultView: React.FC<VaultViewProps> = ({
  theme,
  currentProfile,
  members,
  meds,
  vaccines,
  memories,
  subTab,
  onSetSubTab,
  onToggleMedTaken,
  onHeartMemory,
  onTriggerParentPayout,
  onConfirmKidReceipt,
  onSwitchTab,
}) => {
  // Symptom AI
  const [medPromptInput, setMedPromptInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any | null>(null);

  // Parent AI Assistant State
  const [parentAiQuery, setParentAiQuery] = useState('');
  const [parentAiAnswer, setParentAiAnswer] = useState<{ answer: string; privacyReport: PrivacySanitizedPayload } | null>(null);
  const [isParentAiLoading, setIsParentAiLoading] = useState(false);

  // Milestones State
  const [selectedMilestoneChild, setSelectedMilestoneChild] = useState('Leo (10 yrs)');
  const [milestoneResult, setMilestoneResult] = useState<AiMilestoneCheckResult | null>(null);
  const [isMilestoneLoading, setIsMilestoneLoading] = useState(false);

  // Meals & Recipe State
  const [dietaryPreference, setDietaryPreference] = useState('Kid-friendly, high protein, 25 min prep');
  const [mealResult, setMealResult] = useState<AiMealSuggestionResult | null>(null);
  const [isMealLoading, setIsMealLoading] = useState(false);
  const [activeRecipeMeal, setActiveRecipeMeal] = useState<any | null>(null);
  const [recipeTimerSeconds, setRecipeTimerSeconds] = useState<number | null>(null);
  const [customGroceryInput, setCustomGroceryInput] = useState('');
  const [checkedGrocery, setCheckedGrocery] = useState<Record<string, boolean>>({});
  const [customGroceryList, setCustomGroceryList] = useState<{ name: string; aisle: string }[]>([]);

  const toggleGrocery = (item: string) => {
    setCheckedGrocery((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const handleAddCustomGrocery = () => {
    if (!customGroceryInput.trim()) return;
    setCustomGroceryList((prev) => [...prev, { name: customGroceryInput.trim(), aisle: '🛒 Extra Household' }]);
    setCustomGroceryInput('');
  };

  const handleCreateGroceryQuest = () => {
    familyStore.addQuest({
      title: '🛒 Family Supermarket Grocery Run & Pantry Stocking',
      coins: 45,
      category: 'Kitchen',
      status: 'pool',
      assignee: null,
      proof: null,
      dueDate: new Date().toISOString().split('T')[0],
      dueTime: '18:00',
    });
    setAppliedVaultActions((prev) => ({ ...prev, ['grocery_quest']: true }));
  };

  const [appliedVaultActions, setAppliedVaultActions] = useState<Record<string, boolean>>({});

  const handleRunAiSymptomCheck = async () => {
    if (!medPromptInput.trim()) return;
    setAiLoading(true);
    setAiResult(null);

    const result = await analyzeHealthSymptoms(medPromptInput);
    setAiResult(result);
    setAiLoading(false);
  };

  const handleAskParentAi = async () => {
    if (!parentAiQuery.trim()) return;
    setIsParentAiLoading(true);
    const res = await askParentAiAssistant(parentAiQuery, currentProfile.role);
    setParentAiAnswer(res);
    setIsParentAiLoading(false);
  };

  const handleCheckMilestones = async () => {
    setIsMilestoneLoading(true);
    const age = selectedMilestoneChild.includes('10') ? 10 : selectedMilestoneChild.includes('7') ? 7 : 4;
    const name = selectedMilestoneChild.split(' ')[0];
    const res = await checkChildMilestonesWithAi(name, age);
    setMilestoneResult(res);
    setIsMilestoneLoading(false);
  };

  const handleGenerateMeals = async () => {
    setIsMealLoading(true);
    const res = await generateMealSuggestionsWithAi(dietaryPreference);
    setMealResult(res);
    setIsMealLoading(false);
  };

  const isParent = currentProfile.role === 'parent';

  if (currentProfile.role === 'kid') {
    return (
      <div className="p-6 rounded-3xl bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-sm my-6">
        <div className="w-14 h-14 rounded-3xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 flex items-center justify-center mx-auto">
          <ShieldCheck size={32} />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-black text-slate-900 dark:text-slate-100">Parent Security Vault</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Medical prescriptions, family documents, financial budgets, and GPS geofence settings are managed by parents.
          </p>
        </div>
        <div className="pt-2">
          <button
            onClick={() => onSwitchTab?.('chat')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow transition"
          >
            💬 Open Family Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-slate-900 dark:text-slate-100 pb-20">
      
      {/* 6-Subtab Vault Navigation Bar */}
      <div className="flex gap-1 overflow-x-auto hide-scrollbar p-1 rounded-2xl text-[10px] font-bold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => onSetSubTab('gps')}
          className={`flex-1 py-1.5 px-2 rounded-xl whitespace-nowrap transition-all ${
            subTab === 'gps'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow'
              : 'text-slate-500'
          }`}
        >
          📡 Radar
        </button>
        <button
          onClick={() => onSetSubTab('health')}
          className={`flex-1 py-1.5 px-2 rounded-xl whitespace-nowrap transition-all ${
            subTab === 'health'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow'
              : 'text-slate-500'
          }`}
        >
          💊 Meds
        </button>
        {isParent && (
          <button
            onClick={() => onSetSubTab('aiDoc')}
            className={`flex-1 py-1.5 px-2 rounded-xl whitespace-nowrap transition-all ${
              subTab === 'aiDoc'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow'
                : 'text-slate-500'
            }`}
          >
            🏥 AI Health
          </button>
        )}
        <button
          onClick={() => onSetSubTab('meals')}
          className={`flex-1 py-1.5 px-2 rounded-xl whitespace-nowrap transition-all ${
            subTab === 'meals'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow'
              : 'text-slate-500'
          }`}
        >
          🍳 Meals
        </button>
        <button
          onClick={() => onSetSubTab('memories')}
          className={`flex-1 py-1.5 px-2 rounded-xl whitespace-nowrap transition-all ${
            subTab === 'memories'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow'
              : 'text-slate-500'
          }`}
        >
          🖼️ Vault
        </button>
        {isParent && (
          <button
            onClick={() => onSetSubTab('ledger')}
            className={`flex-1 py-1.5 px-2 rounded-xl whitespace-nowrap transition-all ${
              subTab === 'ledger'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow'
                : 'text-slate-500'
            }`}
          >
            📜 Ledger
          </button>
        )}
      </div>

      {/* SUBTAB 1: GPS RADAR MAP */}
      {subTab === 'gps' && (
        <div className="p-4 rounded-3xl border shadow-lg space-y-4 relative overflow-hidden bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
              <Radar size={16} className="text-emerald-500 animate-pulse" />
              <span>Household Live GPS Map & Geofence Telemetry</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-500/30 flex items-center gap-1">
                <LocateFixed size={10} /> Live Sat-Signal
              </span>
            </div>
          </div>

          {/* Interactive Radar Visual Map */}
          <div className="w-full h-56 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center relative overflow-hidden text-white shadow-inner">
            <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:16px_16px]"></div>

            {/* Concentric Radar Sweep */}
            <div className="absolute w-44 h-44 rounded-full border border-emerald-500/20 animate-ping opacity-30"></div>
            <div className="absolute w-36 h-36 rounded-full border border-emerald-500/30"></div>
            <div className="absolute w-20 h-20 rounded-full border border-emerald-500/40"></div>

            {/* Crosshairs */}
            <div className="absolute inset-x-0 top-1/2 h-px bg-emerald-500/20"></div>
            <div className="absolute inset-y-0 left-1/2 w-px bg-emerald-500/20"></div>

            {/* Member GPS Pins on Map */}
            {/* 1. Priya (Home) */}
            <div className="absolute top-8 left-10 flex flex-col items-center group cursor-pointer">
              <div className="p-0.5 bg-emerald-500 rounded-full shadow-lg ring-4 ring-emerald-500/30">
                <RenderAvatar avatar={members.find(m => m.name.includes('Priya'))?.avatar} name="Priya" sizeClass="w-7 h-7" />
              </div>
              <div className="text-[8px] bg-slate-900/90 text-white px-2 py-0.5 rounded-md font-bold mt-1 border border-emerald-500/40 shadow-lg flex items-center gap-1">
                <span>Priya @ Home HQ</span>
                <span className="text-emerald-400">94% 🔋</span>
              </div>
            </div>

            {/* 2. Alex (Dad - Drive) */}
            <div className="absolute bottom-10 left-1/3 flex flex-col items-center group cursor-pointer">
              <div className="p-0.5 bg-blue-500 rounded-full shadow-lg ring-4 ring-blue-500/30">
                <RenderAvatar avatar={members.find(m => m.name.includes('Alex'))?.avatar} name="Alex" sizeClass="w-7 h-7" />
              </div>
              <div className="text-[8px] bg-slate-900/90 text-white px-2 py-0.5 rounded-md font-bold mt-1 border border-blue-500/40 shadow-lg flex items-center gap-1">
                <span>Alex (In Transit)</span>
                <span className="text-blue-400">68% 🔋</span>
              </div>
            </div>

            {/* 3. Leo (Oak Elementary) */}
            <div className="absolute top-10 right-12 flex flex-col items-center group cursor-pointer">
              <div className="p-0.5 bg-amber-500 rounded-full shadow-lg ring-4 ring-amber-500/30 animate-pulse">
                <RenderAvatar avatar={members.find(m => m.name.includes('Leo'))?.avatar} name="Leo" sizeClass="w-7 h-7" />
              </div>
              <div className="text-[8px] bg-slate-900/90 text-white px-2 py-0.5 rounded-md font-bold mt-1 border border-amber-500/40 shadow-lg flex items-center gap-1">
                <span>Leo @ School</span>
                <span className="text-amber-400">88% 🔋</span>
              </div>
            </div>

            {/* 4. Maya (Drama Club) */}
            <div className="absolute bottom-6 right-8 flex flex-col items-center group cursor-pointer">
              <div className="p-0.5 bg-purple-500 rounded-full shadow-lg ring-4 ring-purple-500/30">
                <RenderAvatar avatar={members.find(m => m.name.includes('Maya'))?.avatar} name="Maya" sizeClass="w-7 h-7" />
              </div>
              <div className="text-[8px] bg-slate-900/90 text-white px-2 py-0.5 rounded-md font-bold mt-1 border border-purple-500/40 shadow-lg flex items-center gap-1">
                <span>Maya @ Drama</span>
                <span className="text-purple-300">91% 🔋</span>
              </div>
            </div>
          </div>

          {/* Member Telemetry & Live ETA Cards */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400">
              <span>Live Battery & ETA to {currentProfile.name}'s Location</span>
              <span className="text-[10px] text-emerald-500">Updated 10s ago</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                { name: 'Priya (Mom)', role: 'parent', location: 'Home HQ (Safe Zone)', battery: 94, isCharging: true, eta: 'At Location', distance: '0.0 mi', avatar: members.find(m => m.name.includes('Priya'))?.avatar },
                { name: 'Alex (Dad)', role: 'parent', location: 'En route to Oak Elementary', battery: 68, isCharging: false, eta: '12 mins (ETA 05:15 PM)', distance: '3.2 mi', avatar: members.find(m => m.name.includes('Alex'))?.avatar },
                { name: 'Leo', role: 'kid', location: 'Oak Elementary School', battery: 88, isCharging: false, eta: '8 mins away', distance: '1.5 mi', avatar: members.find(m => m.name.includes('Leo'))?.avatar },
                { name: 'Maya', role: 'kid', location: 'Prosper Drama Club', battery: 91, isCharging: true, eta: '15 mins away', distance: '2.8 mi', avatar: members.find(m => m.name.includes('Maya'))?.avatar },
                { name: 'Grandma Mary', role: 'senior', location: 'Senior Community Center', battery: 75, isCharging: false, eta: '20 mins away', distance: '5.1 mi', avatar: members.find(m => m.name.includes('Mary'))?.avatar },
              ].map((loc, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl border bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <RenderAvatar avatar={loc.avatar} name={loc.name} sizeClass="w-7 h-7" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">{loc.name}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1">
                          <MapPin size={10} className="text-purple-500" /> {loc.location}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-1 font-black text-xs text-emerald-600 dark:text-emerald-400">
                        {loc.isCharging ? <BatteryCharging size={14} /> : <Battery size={14} />}
                        <span>{loc.battery}%</span>
                      </div>
                      <div className="text-[9px] text-slate-400 font-medium">{loc.distance}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-800/80 text-[10px]">
                    <span className="text-slate-500 font-medium flex items-center gap-1">
                      <Clock size={11} className="text-amber-500" /> ETA: <strong className="text-slate-800 dark:text-slate-200">{loc.eta}</strong>
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                      ✓ Geofence Verified
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: MEDS & VACCINES */}
      {subTab === 'health' && (
        <div className="space-y-3">
          <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Pill size={16} className="text-purple-500" />
              <span>Daily Medication Tracker</span>
            </div>
            <div className="space-y-2">
              {meds.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      {m.name} ({m.dosage})
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      For: {m.recipient} · {m.time}
                    </div>
                  </div>
                  {m.takenToday ? (
                    <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Check size={12} /> Taken
                    </span>
                  ) : (
                    <button
                      onClick={() => onToggleMedTaken(m.id)}
                      className="bg-brand-purple text-white text-[10px] font-bold px-3 py-1 rounded-xl shadow"
                    >
                      Mark Taken
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-3xl border shadow-sm space-y-2 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              💉 Immunization & Vaccine Tracking Log
            </div>
            <div className="space-y-2">
              {vaccines.map((v, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      {v.member}: {v.title}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Date: {v.date}</div>
                  </div>
                  <span className="text-[10px] bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-500/30">
                    {v.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: AI HEALTH CHECK */}
      {subTab === 'aiDoc' && (
        <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Stethoscope size={16} className="text-emerald-500" />
              <span>AI Symptom & Medical Record Analyzer</span>
            </div>
            <span className="text-[9px] bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-300 dark:border-purple-500/30 flex items-center gap-1">
              <Sparkles size={10} /> Gemini AI
            </span>
          </div>

          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
            Type family symptoms or ask a medical query for instant Gemini AI analysis.
          </p>

          <textarea
            rows={2}
            value={medPromptInput}
            onChange={(e) => setMedPromptInput(e.target.value)}
            placeholder="e.g. Maya has a mild throat tickle and 99.8F temperature..."
            className="w-full text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          ></textarea>

          <button
            onClick={handleRunAiSymptomCheck}
            disabled={aiLoading}
            className="w-full py-2.5 bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5"
          >
            {aiLoading ? (
              <span>✨ Gemini AI Analyzing...</span>
            ) : (
              <>
                <Stethoscope size={14} />
                <span>Analyze Symptoms with Gemini AI</span>
              </>
            )}
          </button>

          {aiResult && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 rounded-2xl text-xs space-y-2 text-slate-800 dark:text-slate-200">
              <div className="font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                <Sparkles size={14} /> AI Health Assessment ({aiResult.urgency})
              </div>
              <p className="leading-relaxed">{aiResult.assessment}</p>

              {aiResult.actionItems && (
                <div className="space-y-1 pt-1">
                  <div className="font-bold text-slate-700 dark:text-slate-300">Recommended Steps:</div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {aiResult.actionItems.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-[9px] text-slate-400 pt-1 border-t border-emerald-200 dark:border-emerald-800/40 italic">
                {aiResult.disclaimer}
              </div>
            </div>
          )}

          {/* RESPONSIBLE AI: ASK PARENTAI QUICK ASSISTANT */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <Bot size={16} />
                <span>Ask ParentAI Quick Assistant</span>
              </div>
              <span className="text-[9px] bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold px-2 py-0.5 rounded-full border border-indigo-300 dark:border-indigo-500/30 flex items-center gap-1">
                <ShieldCheck size={10} className="text-emerald-500" /> Privacy Shield Verified
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={parentAiQuery}
                onChange={(e) => setParentAiQuery(e.target.value)}
                placeholder="Ask about chore routines, sibling screen time limits..."
                className="flex-1 text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={handleAskParentAi}
                disabled={isParentAiLoading}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow active:scale-95 transition flex items-center gap-1"
              >
                <Send size={12} /> Ask
              </button>
            </div>

            {parentAiAnswer && (
              <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl text-xs space-y-2 text-indigo-200">
                <div className="flex items-center justify-between text-[10px] text-emerald-400 font-bold border-b border-indigo-800/60 pb-1">
                  <span>🛡️ PII Stripped ({parentAiAnswer.privacyReport.redactedPiiCount} items redacted)</span>
                  <span>{parentAiAnswer.privacyReport.privacyShieldStatus}</span>
                </div>
                <div className="text-xs whitespace-pre-line leading-relaxed text-slate-200 pt-1">
                  {parentAiAnswer.answer}
                </div>

                <div className="pt-2 border-t border-indigo-800/60 flex justify-end">
                  {appliedVaultActions['parentAi_chat'] ? (
                    <span className="text-[10px] bg-indigo-500 text-white font-black px-2.5 py-1 rounded-xl">
                      ✓ Sent to Family Chat
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        familyStore.sendMessage('all', 'ParentAI Assistant', parentAiAnswer.answer);
                        setAppliedVaultActions((prev) => ({ ...prev, ['parentAi_chat']: true }));
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] rounded-xl shadow active:scale-95 transition"
                    >
                      📢 1-Click Send Guidance to Family Chat
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RESPONSIBLE AI: CHILD MILESTONE GUIDANCE */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Baby size={16} />
                <span>Pediatric Developmental Milestones</span>
              </div>
              <select
                value={selectedMilestoneChild}
                onChange={(e) => setSelectedMilestoneChild(e.target.value)}
                className="text-[10px] bg-slate-100 dark:bg-slate-800 font-bold px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <option value="Leo (10 yrs)">Leo (10 yrs)</option>
                <option value="Maya (7 yrs)">Maya (7 yrs)</option>
                <option value="Sam (4 yrs)">Sam (4 yrs)</option>
              </select>
            </div>

            <button
              onClick={handleCheckMilestones}
              disabled={isMilestoneLoading}
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1"
            >
              {isMilestoneLoading ? '✨ Analyzing Milestones...' : 'Check Developmental Progress'}
            </button>

            {milestoneResult && (
              <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-2xl text-xs space-y-2 text-amber-200">
                <div className="font-bold text-amber-300">Expected Milestones ({milestoneResult.childName}, Age {milestoneResult.ageYears}):</div>
                <ul className="list-disc list-inside text-[11px] space-y-0.5 text-amber-100">
                  {milestoneResult.expectedMilestones.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
                <div className="text-[10px] text-amber-300/80 pt-1 border-t border-amber-800/40 italic">
                  💡 {milestoneResult.pediatricianCheckupNote}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB: MEALS & SMART GROCERY LIST */}
      {subTab === 'meals' && (
        <div className="p-4 rounded-3xl border shadow-sm space-y-4 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <ChefHat size={18} className="text-amber-500" />
              <span>Smart Meal Planner, Recipes & Supermarket Aisle Grocery List</span>
            </div>
            <span className="text-[9px] bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-500/30 flex items-center gap-1">
              <Sparkles size={10} /> Gemini Chef
            </span>
          </div>

          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
            Unlike standard apps with flat lists, Family OS generates kid-approved recipes, step-by-step cooking timers, and automatically organizes grocery items by supermarket aisle with 1-click kid chore assignment!
          </p>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500">Dietary Preferences & Prep Limits:</label>
            <input
              type="text"
              value={dietaryPreference}
              onChange={(e) => setDietaryPreference(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <button
            onClick={handleGenerateMeals}
            disabled={isMealLoading}
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5"
          >
            {isMealLoading ? '✨ Gemini AI Crafting Recipes...' : 'Generate 3-Day Meal & Interactive Recipe Plan'}
          </button>

          {mealResult && (
            <div className="space-y-4 pt-2">
              <div className="p-3 bg-amber-500/10 border border-amber-400/30 rounded-2xl text-xs text-amber-700 dark:text-amber-200 font-medium flex items-start gap-2">
                <ChefHat size={18} className="text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong>Parenting Nutrition Tip:</strong> {mealResult.nutritionCoachingTip}
                </div>
              </div>

              {/* Recommended Dinners & Interactive Recipes */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                  <span>Recommended Family Dinner Menu & Recipes:</span>
                  <span className="text-[10px] text-amber-500 font-medium">Click recipe to cook!</span>
                </div>

                <div className="space-y-2">
                  {mealResult.weeklyMeals.map((meal, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs space-y-2 shadow-sm hover:border-amber-400/50 transition cursor-pointer"
                      onClick={() => setActiveRecipeMeal(meal)}
                    >
                      <div className="flex justify-between font-bold text-slate-900 dark:text-slate-100">
                        <span className="text-sm">{meal.day}: {meal.mealName}</span>
                        <span className="text-amber-600 dark:text-amber-400 font-extrabold flex items-center gap-1">
                          <Timer size={12} /> {meal.prepMinutes} mins
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <div className="flex items-center gap-2">
                          <span>Kid Rating: {'⭐'.repeat(meal.kidFriendlyRating)}</span>
                          <span>· {meal.dietaryTags.join(', ')}</span>
                        </div>
                        <span className="text-amber-600 dark:text-amber-300 font-bold underline flex items-center gap-0.5">
                          View Cooking Recipe <ChevronRight size={12} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Supermarket Aisle-Grouped Smart Grocery List */}
              <div className="p-4 rounded-3xl bg-slate-900 text-white border border-slate-800 space-y-3.5 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <ShoppingBag size={18} className="text-emerald-400" />
                    <div>
                      <div className="text-xs font-black text-emerald-300">Aisle-Organized Smart Grocery List</div>
                      <div className="text-[10px] text-slate-400">Items sorted by supermarket department</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {appliedVaultActions['grocery_quest'] ? (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-black px-2.5 py-1 rounded-xl border border-emerald-500/30">
                        ✓ Added Unload Groceries Chore (15 Coins)
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          familyStore.addQuest({
                            title: '📦 Help Unload & Put Away Supermarket Groceries',
                            coins: 15,
                            category: 'Kitchen',
                            status: 'pool',
                            assignee: null,
                            proof: null,
                            dueDate: new Date().toISOString().split('T')[0],
                            dueTime: '18:00',
                          });
                          setAppliedVaultActions((prev) => ({ ...prev, ['grocery_quest']: true }));
                        }}
                        className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] rounded-xl shadow transition active:scale-95"
                      >
                        📦 Add "Help Unload Groceries" Chore
                      </button>
                    )}
                  </div>
                </div>

                {/* Custom Grocery Item Entry */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customGroceryInput}
                    onChange={(e) => setCustomGroceryInput(e.target.value)}
                    placeholder="Add extra item e.g. Almond Milk or Apples..."
                    className="flex-1 text-xs p-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    onClick={handleAddCustomGrocery}
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shrink-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>

                {/* Aisle Groupings */}
                <div className="space-y-3 text-xs">
                  {[
                    { aisle: '🥦 Produce & Fresh Veggies', items: mealResult.groceryAutoList.filter(i => i.includes('Potato') || i.includes('Zucchini') || i.includes('Salsa') || i.includes('Fruit') || i.includes('Salad')) },
                    { aisle: '🥩 Meat, Poultry & Seafood', items: mealResult.groceryAutoList.filter(i => i.includes('Chicken') || i.includes('Turkey') || i.includes('Beef') || i.includes('Pork')) },
                    { aisle: '🧀 Dairy, Cheese & Chilled', items: mealResult.groceryAutoList.filter(i => i.includes('Cheddar') || i.includes('Parmesan') || i.includes('Milk') || i.includes('Cheese')) },
                    { aisle: '🍞 Grains, Pasta & Bakery', items: mealResult.groceryAutoList.filter(i => i.includes('Tortilla') || i.includes('Penne') || i.includes('Breadcrumb') || i.includes('Pasta')) },
                    { aisle: '🥫 Pantry & Seasonings', items: mealResult.groceryAutoList.filter(i => !i.includes('Chicken') && !i.includes('Turkey') && !i.includes('Cheddar') && !i.includes('Parmesan') && !i.includes('Potato') && !i.includes('Zucchini') && !i.includes('Tortilla') && !i.includes('Penne')) }
                  ].map((aisleGroup, aIdx) => (
                    aisleGroup.items.length > 0 && (
                      <div key={aIdx} className="space-y-1">
                        <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">{aisleGroup.aisle}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                          {aisleGroup.items.map((item, iIdx) => {
                            const isChecked = checkedGrocery[item];
                            return (
                              <button
                                key={iIdx}
                                onClick={() => toggleGrocery(item)}
                                className={`flex items-center gap-2 p-2 rounded-xl border text-left transition ${
                                  isChecked
                                    ? 'bg-slate-950/60 border-slate-800/60 text-slate-500 line-through'
                                    : 'bg-slate-800/50 border-slate-700/80 text-slate-100 hover:bg-slate-800'
                                }`}
                              >
                                {isChecked ? <CheckSquare size={14} className="text-emerald-400 shrink-0" /> : <Square size={14} className="text-slate-500 shrink-0" />}
                                <span>{item}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )
                  ))}

                  {/* Custom Added Extra Items */}
                  {customGroceryList.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-slate-800">
                      <div className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">🛒 Custom Extras</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                        {customGroceryList.map((item, cIdx) => {
                          const isChecked = checkedGrocery[item.name];
                          return (
                            <button
                              key={cIdx}
                              onClick={() => toggleGrocery(item.name)}
                              className={`flex items-center gap-2 p-2 rounded-xl border text-left transition ${
                                isChecked
                                  ? 'bg-slate-950/60 border-slate-800/60 text-slate-500 line-through'
                                  : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-100'
                              }`}
                            >
                              {isChecked ? <CheckSquare size={14} className="text-emerald-400 shrink-0" /> : <Square size={14} className="text-emerald-400/60 shrink-0" />}
                              <span>{item.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800 flex justify-end">
                  {appliedVaultActions['grocery_chat'] ? (
                    <span className="text-[10px] text-emerald-400 font-bold">✓ List Shared with Household Chat</span>
                  ) : (
                    <button
                      onClick={() => {
                        familyStore.sendMessage(
                          'all',
                          'Gemini AI Chef',
                          `🛒 SUPERMARKET GROCERY LIST:\n• ${mealResult.groceryAutoList.concat(customGroceryList.map(c => c.name)).join('\n• ')}`
                        );
                        setAppliedVaultActions((prev) => ({ ...prev, ['grocery_chat']: true }));
                      }}
                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow active:scale-95 transition flex items-center gap-1"
                    >
                      📢 Broadcast Grocery List to Family Chat
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* INTERACTIVE RECIPE MODAL */}
          {activeRecipeMeal && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4">
              <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100 max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <ChefHat size={20} className="text-amber-500" />
                    <div>
                      <h3 className="text-sm font-black">{activeRecipeMeal.mealName}</h3>
                      <div className="text-[10px] text-amber-500 font-bold">{activeRecipeMeal.day} Dinner · {activeRecipeMeal.prepMinutes} Mins Prep</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setActiveRecipeMeal(null);
                      setRecipeTimerSeconds(null);
                    }}
                    className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/20">
                    <div>
                      <div className="text-[10px] text-amber-800 dark:text-amber-300 font-bold">Kid Favorability Rating</div>
                      <div className="text-sm">{'⭐'.repeat(activeRecipeMeal.kidFriendlyRating)} (5/5 Kid Approved)</div>
                    </div>
                    <button
                      onClick={() => setRecipeTimerSeconds(activeRecipeMeal.prepMinutes * 60)}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1 active:scale-95"
                    >
                      <Timer size={14} /> Start Timer
                    </button>
                  </div>

                  {recipeTimerSeconds !== null && (
                    <div className="p-3 bg-slate-900 text-white rounded-2xl text-center space-y-1">
                      <div className="text-[10px] text-amber-400 font-bold">⏱️ Cooking / Prep Timer Active</div>
                      <div className="text-xl font-black font-mono">
                        {Math.floor(recipeTimerSeconds / 60)}:{(recipeTimerSeconds % 60).toString().padStart(2, '0')}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 mb-1">Required Ingredients:</div>
                    <div className="grid grid-cols-2 gap-1.5 text-slate-600 dark:text-slate-300">
                      {activeRecipeMeal.ingredientsList.map((ing: string, i: number) => (
                        <div key={i} className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px]">
                          <Check size={12} className="text-emerald-500" />
                          <span>{ing}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-extrabold text-slate-800 dark:text-slate-200 mb-1">Step-by-Step Instructions:</div>
                    <ol className="list-decimal list-inside space-y-1.5 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      <li>Preheat oven or skillet to medium-high heat (375°F / 190°C).</li>
                      <li>Prep and measure all fresh ingredients into bowl with kids' help.</li>
                      <li>Combine seasoning and cook for {Math.round(activeRecipeMeal.prepMinutes * 0.7)} minutes until golden and thoroughly cooked.</li>
                      <li>Garnish with fresh herbs or mild cheese and serve family style!</li>
                    </ol>
                  </div>

                  <button
                    onClick={() => {
                      familyStore.sendMessage(
                        'all',
                        'Gemini AI Chef',
                        `👩‍🍳 Tonight's Recipe: ${activeRecipeMeal.mealName} (${activeRecipeMeal.prepMinutes} mins prep)\nIngredients: ${activeRecipeMeal.ingredientsList.join(', ')}`
                      );
                      setActiveRecipeMeal(null);
                    }}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow transition active:scale-95"
                  >
                    📢 Share Recipe to Family Chat
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: MEMORIES ALBUM */}
      {subTab === 'memories' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold">Family Memories & Milestones</h3>
            <span className="text-[10px] text-purple-600 dark:text-purple-300 font-bold">Photo Timeline</span>
          </div>

          <div className="space-y-3">
            {memories.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-3xl border shadow-sm space-y-2 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800"
              >
                <img
                  src={m.img}
                  className="w-full h-36 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
                  alt={m.title}
                />
                <div className="flex items-center justify-between text-xs pt-1">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">{m.title}</div>
                    <div className="text-[10px] text-slate-400">{m.date}</div>
                  </div>
                  <button
                    onClick={() => onHeartMemory(m.id)}
                    className="px-3 py-1 bg-purple-100 dark:bg-purple-500/20 hover:bg-purple-200 dark:hover:bg-purple-500/30 text-purple-700 dark:text-purple-300 rounded-xl font-bold text-xs flex items-center gap-1 transition active:scale-95"
                  >
                    <Heart size={14} className="fill-purple-500 text-purple-500" /> {m.hearts}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 5: SHARED WALLET LEDGER & AUDIT RECEIPTS */}
      {subTab === 'ledger' && isParent && (
        <div className="space-y-3">
          <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5">
                <Receipt size={15} className="text-emerald-500" />
                <span>Dual Wallet Ledger & Audit Receipts</span>
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                Parent Audit Active
              </span>
            </div>

            {members
              .filter((m) => m.role === 'kid')
              .map((k) => (
                <div
                  key={k.id}
                  className="p-3 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{k.name}</span>
                    <span className="text-amber-600 dark:text-amber-400 font-extrabold text-xs">
                      Store: {k.mainCoins || 0}🪙 | GP Bonus: {k.gpCoins || 0}🪙
                    </span>
                  </div>

                  {k.pendingReceipt && (
                    <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 p-2.5 rounded-xl text-[11px] space-y-1">
                      <div className="font-bold text-amber-800 dark:text-amber-200 flex justify-between">
                        <span>Receipt #{k.pendingReceipt.id}</span>
                        <span>{k.pendingReceipt.status}</span>
                      </div>
                      <div>Payer: {k.pendingReceipt.payer}</div>
                      <div>Redeemed: {k.pendingReceipt.amount} Coins ({k.pendingReceipt.cashVal})</div>
                      {currentProfile.name === k.name && k.payoutPending && (
                        <button
                          onClick={() => onConfirmKidReceipt(k.id)}
                          className="w-full mt-1.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-lg shadow"
                        >
                          ✓ Confirm Receipt of Cash ({k.pendingReceipt.cashVal})
                        </button>
                      )}
                    </div>
                  )}

                  {isParent && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        onClick={() =>
                          onTriggerParentPayout(k.id, k.mainCoins || 0, 'Main Store Wallet')
                        }
                        className="py-1.5 bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-[10px] rounded-xl shadow transition"
                      >
                        💸 Pay Main Wallet
                      </button>
                      <button
                        onClick={() =>
                          onTriggerParentPayout(k.id, k.gpCoins || 0, 'Grandparent Bonus Sub-Wallet')
                        }
                        className="py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px] rounded-xl shadow transition"
                      >
                        🍪 Reimburse GP Bonus
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
