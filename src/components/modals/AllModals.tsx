import React, { useState } from 'react';
import {
  X,
  Users,
  PlusCircle,
  HelpCircle,
  Receipt,
  Navigation,
  RefreshCw,
  Scan,
  CalendarDays,
  Gift,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  Send,
  Camera,
  PlusSquare
} from 'lucide-react';
import { FamilyMember, HouseholdQuest, ScheduleEvent, ThemeMode } from '../../types/family';
import { RenderAvatar } from '../common/RenderAvatar';
import { scanFlyerWithAi } from '../../services/geminiService';

interface ModalsProps {
  theme: ThemeMode;
  members: FamilyMember[];
  activeProfile: FamilyMember;
  quests: HouseholdQuest[];
  events: ScheduleEvent[];

  // Active modal flags
  showProfileSwitcher: boolean;
  showAddCustomPerk: boolean;
  showKidScheduleRequest: boolean;
  showPaymentReceipt: boolean;
  showDispatchPickup: boolean;
  showDutySwap: boolean;
  swapEventId?: string;
  showAiFlyerScanner: boolean;
  showMonthlyCalendar: boolean;
  showAddQuest: boolean;
  showAddEvent: boolean;
  showGrandparentBonus: boolean;
  showNudgeCenter: boolean;
  showPhotoProof: boolean;

  activeInspectQuestId: string | null;

  // Close handlers
  onClose: (modalName: string) => void;

  // Actions
  onSelectProfile: (memberId: string) => void;
  onCreateCustomPerk: (title: string, coins: number, category: any, icon: string) => void;
  onSubmitKidScheduleRequest: (type: 'ride' | 'study', title: string, date: string, timeLabel: string) => void;
  onConfirmKidReceipt: (kidId: string) => void;
  onStartTransit: (origin: string, target: string, etaMins: number) => void;
  onExecuteDutySwap: (newDriver: string, note?: string) => void;
  onScanFlyerSuccess: (result: any) => void;
  onSelectScheduleDate: (dateStr: string) => void;
  onCreateQuest: (questData: Omit<HouseholdQuest, 'id'>, assignedKids: string[]) => void;
  onCreateEvent: (eventData: Omit<ScheduleEvent, 'id'>) => void;
  onSendGrandparentBonus: (recipientId: string, coins: number, note: string) => void;
  onSendNudge: (message: string) => void;
  onApproveQuest: (questId: string) => void;
}

export const AllModals: React.FC<ModalsProps> = ({
  theme,
  members,
  activeProfile,
  quests,
  events,
  showProfileSwitcher,
  showAddCustomPerk,
  showKidScheduleRequest,
  showPaymentReceipt,
  showDispatchPickup,
  showDutySwap,
  swapEventId,
  showAiFlyerScanner,
  showMonthlyCalendar,
  showAddQuest,
  showAddEvent,
  showGrandparentBonus,
  showNudgeCenter,
  showPhotoProof,
  activeInspectQuestId,
  onClose,
  onSelectProfile,
  onCreateCustomPerk,
  onSubmitKidScheduleRequest,
  onConfirmKidReceipt,
  onStartTransit,
  onExecuteDutySwap,
  onScanFlyerSuccess,
  onSelectScheduleDate,
  onCreateQuest,
  onCreateEvent,
  onSendGrandparentBonus,
  onSendNudge,
  onApproveQuest,
}) => {
  // Modal State Forms
  const [perkTitle, setPerkTitle] = useState('');
  const [perkCoins, setPerkCoins] = useState(50);
  const [perkCat, setPerkCat] = useState('Treats');
  const [perkIcon, setPerkIcon] = useState('🍕');

  const [kidReqType, setKidReqType] = useState<'ride' | 'study'>('ride');
  const [kidReqTitle, setKidReqTitle] = useState('');
  const [kidDropTime, setKidDropTime] = useState('16:00');
  const [kidPickTime, setKidPickTime] = useState('17:30');
  const [kidStudyStart, setKidStudyStart] = useState('17:00');
  const [kidStudyDur, setKidStudyDur] = useState('30 Mins');
  const [kidReqDate, setKidReqDate] = useState('2026-08-10');

  const [pickupOrigin, setPickupOrigin] = useState('Work HQ');
  const [pickupTarget, setPickupTarget] = useState('Leo @ Soccer Practice');
  const [pickupEta, setPickupEta] = useState(10);

  const [flyerText, setFlyerText] = useState('Fall Science Fair on Aug 10 at 04:15 PM in School Gym. All parents requested for pickup.');
  const [flyerScanning, setFlyerScanning] = useState(false);

  const [qTitle, setQTitle] = useState('');
  const [qCoins, setQCoins] = useState(25);
  const [qCat, setQCat] = useState<'Kitchen' | 'Outdoors' | 'Study' | 'Bedrooms' | 'Pets'>('Kitchen');
  const [qDueDate, setQDueDate] = useState('2026-08-10');
  const [qDueTime, setQDueTime] = useState('20:00');
  const [qAssignees, setQAssignees] = useState<string[]>([]);

  // Add Event Modal State
  const [eTitle, setETitle] = useState('');
  const [eCategory, setECategory] = useState<'School' | 'Sports' | 'Work' | 'Medical' | 'Study' | 'Family'>('Family');
  const [eDate, setEDate] = useState('2026-08-10');
  const [eTime, setETime] = useState('16:30');
  const [eMember, setEMember] = useState('Family');
  const [eDriver, setEDriver] = useState('Dad');
  const [eLocation, setELocation] = useState('');

  // Duty Swap State
  const [swapDriverSelected, setSwapDriverSelected] = useState<string>('');
  const [swapNoteText, setSwapNoteText] = useState<string>('');

  const [gpRecipient, setGpRecipient] = useState('m3');
  const [gpAmt, setGpAmt] = useState(50);
  const [gpNote, setGpNote] = useState('');

  const inspectQuest = quests.find((q) => q.id === activeInspectQuestId);

  // Handlers
  const handleScanFlyer = async () => {
    setFlyerScanning(true);
    const result = await scanFlyerWithAi(flyerText, events);
    setFlyerScanning(false);
    onScanFlyerSuccess(result);
    onClose('flyerScanner');
  };

  const toggleAssignee = (kidName: string) => {
    if (qAssignees.includes(kidName)) {
      setQAssignees(qAssignees.filter((n) => n !== kidName));
    } else {
      setQAssignees([...qAssignees, kidName]);
    }
  };

  return (
    <>
      {/* 1. PROFILE SWITCHER MODAL */}
      {showProfileSwitcher && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <Users size={18} className="text-brand-purple" /> Switch Active Profile
              </h3>
              <button
                onClick={() => onClose('profileSwitcher')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto hide-scrollbar text-xs">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
                Parents (Approvers & Drivers)
              </div>
              {members
                .filter((m) => m.role === 'parent')
                .map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      onSelectProfile(p.id);
                      onClose('profileSwitcher');
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl border transition ${
                      activeProfile.id === p.id
                        ? 'bg-purple-50 dark:bg-slate-800 border-purple-500'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <RenderAvatar avatar={p.avatar} name={p.name} sizeClass="w-10 h-10 ring-2 ring-emerald-500" />
                      <div className="text-left">
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{p.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Executive Parent Mode</div>
                      </div>
                    </div>
                    <span className="text-xs bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold px-2.5 py-1 rounded-full border border-emerald-300 dark:border-emerald-500/30">
                      Parent
                    </span>
                  </button>
                ))}

              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 pt-2">
                Kids (Quest HQ & Wallets)
              </div>
              {members
                .filter((m) => m.role === 'kid')
                .map((k) => (
                  <button
                    key={k.id}
                    onClick={() => {
                      onSelectProfile(k.id);
                      onClose('profileSwitcher');
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl border transition ${
                      activeProfile.id === k.id
                        ? 'bg-amber-50 dark:bg-slate-800 border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <RenderAvatar avatar={k.avatar} name={k.name} sizeClass="w-10 h-10 ring-2 ring-amber-400" />
                      <div className="text-left">
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{k.name} (Age {k.age})</div>
                        <div className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                          Store: {k.mainCoins}🪙 | GP Bonus: {k.gpCoins}🪙
                        </div>
                      </div>
                    </div>
                    <span className="text-xs bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold px-2.5 py-1 rounded-full border border-amber-300 dark:border-amber-500/30">
                      Kid
                    </span>
                  </button>
                ))}

              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 pt-2">
                Seniors & Grandparents
              </div>
              {members
                .filter((m) => m.role === 'senior')
                .map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      onSelectProfile(s.id);
                      onClose('profileSwitcher');
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl border transition ${
                      activeProfile.id === s.id
                        ? 'bg-purple-50 dark:bg-slate-800 border-purple-500'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <RenderAvatar avatar={s.avatar} name={s.name} sizeClass="w-10 h-10 ring-2 ring-purple-400" />
                      <div className="text-left">
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{s.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Bonus Wallet Funder & Driver</div>
                      </div>
                    </div>
                    <span className="text-xs bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold px-2.5 py-1 rounded-full border border-purple-300 dark:border-purple-500/30">
                      Senior
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. ADD CUSTOM PERK MODAL */}
      {showAddCustomPerk && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <PlusCircle size={18} className="text-emerald-500" /> Create Custom Store Perk
              </h3>
              <button
                onClick={() => onClose('addCustomPerk')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Perk Title</label>
                <input
                  type="text"
                  value={perkTitle}
                  onChange={(e) => setPerkTitle(e.target.value)}
                  placeholder="e.g. Pizza Party Choice or Movie Ticket"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Coin Cost</label>
                  <input
                    type="number"
                    value={perkCoins}
                    onChange={(e) => setPerkCoins(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Category</label>
                  <select
                    value={perkCat}
                    onChange={(e) => setPerkCat(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Treats">Treats</option>
                    <option value="Experiences">Experiences</option>
                    <option value="Screen Time">Screen Time</option>
                    <option value="Privileges">Pass / Privilege</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Emoji Icon</label>
                <select
                  value={perkIcon}
                  onChange={(e) => setPerkIcon(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="🍕">🍕 Pizza Party</option>
                  <option value="🎟️">🎟️ Movie Ticket</option>
                  <option value="🚀">🚀 Outdoor Trip</option>
                  <option value="🎮">🎮 Gaming Pass</option>
                  <option value="🍿">🍿 Snack Night</option>
                </select>
              </div>

              <button
                onClick={() => {
                  if (perkTitle.trim()) {
                    onCreateCustomPerk(perkTitle.trim(), perkCoins, perkCat as any, perkIcon);
                    onClose('addCustomPerk');
                  }
                }}
                className="w-full py-3 bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-xs rounded-2xl shadow transition active:scale-95"
              >
                Publish Perk to Store Catalog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. KID SCHEDULE REQUEST MODAL */}
      {showKidScheduleRequest && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <HelpCircle size={18} className="text-amber-500" /> Ask Parents for Ride or Tutor Help
              </h3>
              <button
                onClick={() => onClose('kidScheduleRequest')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Request Type</label>
                <select
                  value={kidReqType}
                  onChange={(e) => setKidReqType(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="ride">🚗 Carpool Ride (Pickup & Dropoff)</option>
                  <option value="study">🎒 Homework / Math Tutor Help</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Title / Subject</label>
                <input
                  type="text"
                  value={kidReqTitle}
                  onChange={(e) => setKidReqTitle(e.target.value)}
                  placeholder="e.g., Soccer Practice or 5th Grade Math Division"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              {kidReqType === 'ride' ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Dropoff Time</label>
                    <input
                      type="time"
                      value={kidDropTime}
                      onChange={(e) => setKidDropTime(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Pickup Time</label>
                    <input
                      type="time"
                      value={kidPickTime}
                      onChange={(e) => setKidPickTime(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Start Time</label>
                    <input
                      type="time"
                      value={kidStudyStart}
                      onChange={(e) => setKidStudyStart(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Duration</label>
                    <select
                      value={kidStudyDur}
                      onChange={(e) => setKidStudyDur(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      <option value="15 Mins">15 Minutes</option>
                      <option value="30 Mins">30 Minutes</option>
                      <option value="45 Mins">45 Minutes</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  if (kidReqTitle.trim()) {
                    const timeLbl =
                      kidReqType === 'ride'
                        ? `Dropoff: ${kidDropTime} | Pickup: ${kidPickTime}`
                        : `Start: ${kidStudyStart} (${kidStudyDur})`;
                    onSubmitKidScheduleRequest(kidReqType, kidReqTitle.trim(), kidReqDate, timeLbl);
                    onClose('kidScheduleRequest');
                  }
                }}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-2xl shadow transition active:scale-95"
              >
                Submit Request to Mom & Dad
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. DISPATCH PICKUP / EN ROUTE MODAL */}
      {showDispatchPickup && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <Navigation size={18} className="text-emerald-500" /> Dispatch Pickup & En Route Alert
              </h3>
              <button
                onClick={() => onClose('dispatchPickup')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Starting Origin:</label>
                <select
                  value={pickupOrigin}
                  onChange={(e) => setPickupOrigin(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Work HQ">🏢 Office / Work HQ</option>
                  <option value="Home">🏠 Home</option>
                  <option value="Shopping Center">🛒 Shopping Center</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Destination / Target:</label>
                <select
                  value={pickupTarget}
                  onChange={(e) => setPickupTarget(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Leo @ Soccer Practice">👦 Pickup Leo (Soccer Practice)</option>
                  <option value="Maya @ Piano Lesson">👧 Pickup Maya (Piano Recital)</option>
                  <option value="Sam @ Kindergarten">👶 Pickup Sam (Kindergarten)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">ETA (Minutes):</label>
                <div className="grid grid-cols-4 gap-2">
                  {[5, 10, 15, 25].map((m) => (
                    <button
                      key={m}
                      onClick={() => setPickupEta(m)}
                      className={`py-2 border rounded-xl font-bold transition ${
                        pickupEta === m
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {m} Mins
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  onStartTransit(pickupOrigin, pickupTarget, pickupEta);
                  onClose('dispatchPickup');
                }}
                className="w-full py-3 bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-xs rounded-2xl shadow transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Send size={14} /> Broadcast "En Route" to Family Chat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. AI FLYER SCANNER MODAL */}
      {showAiFlyerScanner && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <Scan size={18} className="text-brand-purple" /> AI School Flyer OCR Scanner
              </h3>
              <button
                onClick={() => onClose('flyerScanner')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="border-2 border-dashed border-purple-400/50 rounded-3xl p-5 text-center bg-purple-50 dark:bg-purple-950/20 space-y-2">
                <Camera size={28} className="text-brand-purple mx-auto" />
                <div className="font-bold">Paste or Simulate School Flyer Document</div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  AI extracts dates, times, and automatically checks for parent schedule conflicts.
                </p>
              </div>

              <textarea
                rows={3}
                value={flyerText}
                onChange={(e) => setFlyerText(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-purple"
              ></textarea>

              <button
                onClick={handleScanFlyer}
                disabled={flyerScanning}
                className="w-full py-3 bg-brand-purple hover:bg-purple-600 text-white font-bold text-xs rounded-2xl shadow transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                {flyerScanning ? <span>✨ Gemini AI Parsing...</span> : <span>Scan & Sync Event with AI</span>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. PHOTO PROOF INSPECTOR MODAL */}
      {showPhotoProof && inspectQuest && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <h3 className="text-sm font-bold truncate">
                {inspectQuest.assignee} - {inspectQuest.title}
              </h3>
              <button
                onClick={() => onClose('photoProof')}
                className="p-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400"
              >
                <X size={16} />
              </button>
            </div>

            {inspectQuest.proof && (
              <img
                src={inspectQuest.proof}
                className="w-full h-48 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow"
                alt="Chore proof"
              />
            )}

            <div className="flex gap-2">
              <button
                onClick={() => {
                  onApproveQuest(inspectQuest.id);
                  onClose('photoProof');
                }}
                className="flex-1 py-2.5 bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow transition"
              >
                ✓ Approve & Pay (+{inspectQuest.coins} 🪙)
              </button>
              <button
                onClick={() => onClose('photoProof')}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. ADD QUEST MODAL */}
      {showAddQuest && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <PlusSquare size={18} className="text-brand-purple" /> Create Household Quest
              </h3>
              <button
                onClick={() => onClose('addQuest')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Quest Title</label>
                <input
                  type="text"
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  placeholder="e.g. Wash Family SUV or Clean Backyard Patio"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Reward (Coins)</label>
                  <input
                    type="number"
                    value={qCoins}
                    onChange={(e) => setQCoins(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Category</label>
                  <select
                    value={qCat}
                    onChange={(e) => setQCat(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Kitchen">Kitchen</option>
                    <option value="Outdoors">Outdoors</option>
                    <option value="Study">Study & School</option>
                    <option value="Bedrooms">Bedrooms</option>
                    <option value="Pets">Pet Care</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Assign To (Kids & Adults):</label>
                <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
                  {Array.from(new Set([...members.map((m) => m.name), 'Leo', 'Maya', 'Sam', 'Dad', 'Mom', 'Grandpa', 'Grandma'])).map((person) => (
                    <button
                      key={person}
                      type="button"
                      onClick={() => toggleAssignee(person)}
                      className={`p-2 rounded-xl border text-xs font-bold transition ${
                        qAssignees.includes(person)
                          ? 'bg-brand-purple text-white border-purple-500 shadow'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {person}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  if (qTitle.trim()) {
                    onCreateQuest(
                      {
                        title: qTitle.trim(),
                        coins: qCoins,
                        category: qCat,
                        status: qAssignees.length > 0 ? 'todo' : 'pool',
                        assignee: qAssignees[0] || null,
                        proof: null,
                        dueDate: qDueDate,
                        dueTime: qDueTime,
                      },
                      qAssignees
                    );
                    onClose('addQuest');
                    setQTitle('');
                  }
                }}
                className="w-full py-3 bg-brand-emerald hover:bg-emerald-600 text-white font-bold text-xs rounded-2xl shadow transition active:scale-95"
              >
                Publish Quest to Household Engine
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. ADD SCHEDULE EVENT MODAL */}
      {showAddEvent && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-2 sm:p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <CalendarDays size={18} className="text-brand-purple" /> Add Family Schedule Event
              </h3>
              <button
                onClick={() => onClose('addEvent')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Event Title</label>
                <input
                  type="text"
                  value={eTitle}
                  onChange={(e) => setETitle(e.target.value)}
                  placeholder="e.g. Leo Soccer Match or Pediatric Appointment"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Category</label>
                  <select
                    value={eCategory}
                    onChange={(e) => setECategory(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="School">School</option>
                    <option value="Sports">Sports</option>
                    <option value="Study">Study & Tutoring</option>
                    <option value="Medical">Medical</option>
                    <option value="Work">Work</option>
                    <option value="Family">Family Outing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Date</label>
                  <input
                    type="date"
                    value={eDate}
                    onChange={(e) => setEDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Time</label>
                  <input
                    type="text"
                    value={eTime}
                    onChange={(e) => setETime(e.target.value)}
                    placeholder="e.g. 04:30 PM"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Location</label>
                  <input
                    type="text"
                    value={eLocation}
                    onChange={(e) => setELocation(e.target.value)}
                    placeholder="e.g. Westside Soccer Field"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Family Member</label>
                  <select
                    value={eMember}
                    onChange={(e) => setEMember(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="Family">Entire Family</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name} ({m.role})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Assigned Driver / Tutor</label>
                  <select
                    value={eDriver}
                    onChange={(e) => setEDriver(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 font-bold"
                  >
                    <option value="None">None (No Ride Needed)</option>
                    {members
                      .filter((m) => m.role === 'parent' || m.role === 'senior')
                      .map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <button
                onClick={() => {
                  if (eTitle.trim()) {
                    onCreateEvent({
                      title: eTitle.trim(),
                      category: eCategory,
                      date: eDate,
                      time: eTime || '04:00 PM',
                      member: eMember,
                      driver: eDriver === 'None' ? null : eDriver,
                      driverStatus: eDriver === 'None' ? undefined : 'pending',
                      driverRequestedBy: activeProfile.name,
                      taskOwner: activeProfile.name,
                      location: eLocation.trim() || undefined,
                      conflict: false,
                    });
                    onClose('addEvent');
                    setETitle('');
                    setELocation('');
                  }
                }}
                className="w-full py-3 bg-brand-purple hover:bg-purple-600 text-white font-black text-xs rounded-2xl shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5 mt-2"
              >
                <PlusCircle size={16} /> Save Event to Household Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. DUTY SWAP / REASSIGN DRIVER MODAL */}
      {showDutySwap && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-3xl p-5 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold flex items-center gap-2">
                <RefreshCw size={18} className="text-amber-500" /> Reassign Driver or Swap Duty
              </h3>
              <button
                onClick={() => onClose('dutySwap')}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Select a family adult to assign or swap ride driving duty for this schedule event.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select New Driver:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(() => {
                      const currentSwapEvent = events.find((e) => e.id === swapEventId);
                      const currentDriverName = currentSwapEvent?.driver;
                      const availableDrivers = members.filter(
                        (m) => (m.role === 'parent' || m.role === 'senior') && m.name !== currentDriverName
                      );
                      if (availableDrivers.length === 0) {
                        return (
                          <div className="col-span-2 text-center text-slate-400 font-bold py-2">
                            All eligible adult drivers are already assigned.
                          </div>
                        );
                      }
                      return availableDrivers.map((m) => {
                        const isSelected = swapDriverSelected === m.name;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSwapDriverSelected(m.name)}
                            className={`p-3 rounded-2xl border ${
                              isSelected
                                ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/80 text-purple-900 dark:text-purple-100 ring-2 ring-purple-500/50'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
                            } flex items-center gap-2 font-bold text-left transition active:scale-95`}
                          >
                            <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full object-cover" />
                            <div>
                              <div className="text-xs">{m.name}</div>
                              <div className="text-[9px] text-slate-400 capitalize">{m.role}</div>
                            </div>
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>

                {/* Render Notes input box dynamically ONLY when selecting a driver different from activeProfile.name */}
                {swapDriverSelected && swapDriverSelected !== activeProfile.name && (
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Reassignment Reason / Notes for {swapDriverSelected} (max 150 chars):
                    </label>
                    <input
                      type="text"
                      maxLength={150}
                      placeholder="e.g. Working late tonight, please take carpool..."
                      value={swapNoteText}
                      onChange={(e) => setSwapNoteText(e.target.value.slice(0, 150))}
                      className="w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-purple-300 dark:border-purple-700 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-purple-500 text-xs"
                    />
                    <div className="text-[9px] text-slate-400 text-right mt-0.5">{swapNoteText.length}/150</div>
                  </div>
                )}

                <button
                  disabled={!swapDriverSelected}
                  onClick={() => {
                    if (swapDriverSelected) {
                      onExecuteDutySwap(swapDriverSelected, swapNoteText);
                      onClose('dutySwap');
                      setSwapDriverSelected('');
                      setSwapNoteText('');
                    }
                  }}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-extrabold text-xs rounded-2xl shadow-lg transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  Confirm Driver Reassignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
