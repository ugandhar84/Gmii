import React, { useState, useEffect } from 'react';
import { familyStore } from './services/supabaseService';
import {
  ThemeMode,
  DeviceFrame as DeviceFrameType,
  ActiveAppTab,
  ActiveSystemTab,
  VaultSubTab,
  FamilyMember,
  HouseholdQuest,
  ScheduleEvent
} from './types/family';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { DeviceFrame } from './components/DeviceFrame';
import { HubView } from './components/views/HubView';
import { QuestsView } from './components/views/QuestsView';
import { ScheduleView } from './components/views/ScheduleView';
import { ChatView } from './components/views/ChatView';
import { StoreView } from './components/views/StoreView';
import { VaultView } from './components/views/VaultView';
import { KidView } from './components/views/KidView';
import { SeniorView } from './components/views/SeniorView';
import { SupabaseInspector } from './components/codeInspector/SupabaseInspector';
import { ExpoCodeViewer } from './components/codeInspector/ExpoCodeViewer';
import { AllModals } from './components/modals/AllModals';
import { RequestHelpModal } from './components/modals/RequestHelpModal';
import { CameraCaptureModal } from './components/modals/CameraCaptureModal';
import { triggerCoinConfetti, triggerSuperRewardBurst } from './lib/confetti';

export default function App() {
  // 1. Theme Mode State ('dark' | 'light' | 'system')
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('family_cube_theme') as ThemeMode;
      return saved === 'light' || saved === 'system' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Apply 'dark' class to html element, with auto system theme support
  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (isDark: boolean) => {
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches);

      const handleChange = (e: MediaQueryListEvent) => {
        applyTheme(e.matches);
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      applyTheme(theme === 'dark');
    }

    try {
      localStorage.setItem('family_cube_theme', theme);
    } catch (e) {
      console.error(e);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      if (prev === 'dark') return 'light';
      if (prev === 'light') return 'system';
      return 'dark';
    });
  };

  // 2. Navigation & View States
  const [systemTab, setSystemTab] = useState<ActiveSystemTab>('app');
  const [deviceFrame, setDeviceFrame] = useState<DeviceFrameType>('iphone16');
  const [activeAppTab, setActiveAppTab] = useState<ActiveAppTab>('hub');
  const [vaultSubTab, setVaultSubTab] = useState<VaultSubTab>('ledger');

  // 3. Store Subscriptions & Store State
  const [storeTick, setStoreTick] = useState(0);

  useEffect(() => {
    const unsubscribe = familyStore.subscribe(() => {
      setStoreTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const members = familyStore.members;
  const quests = familyStore.quests;
  const events = familyStore.events;
  const perks = familyStore.perks;
  const messages = familyStore.messages;
  const meds = familyStore.meds;
  const vaccines = familyStore.vaccines;
  const memories = familyStore.memories;
  const helpRequests = familyStore.helpRequests;

  // Active Member Profile State
  const [activeProfile, setActiveProfile] = useState<FamilyMember>(members[0]);

  // Keep active profile synced if store updates
  useEffect(() => {
    const current = members.find((m) => m.id === activeProfile.id);
    if (current) setActiveProfile(current);
  }, [storeTick, members]);

  // Filters State
  const [activeKidFilter, setActiveKidFilter] = useState<string>('all');
  const [activeScheduleFilterMember, setActiveScheduleFilterMember] = useState<string>('all');
  const [selectedScheduleDate, setSelectedScheduleDate] = useState<string>('2026-08-10');
  const [activeChatChannel, setActiveChatChannel] = useState<string>('all');

  // Modal Visibility States
  const [modals, setModals] = useState({
    profileSwitcher: false,
    addCustomPerk: false,
    kidScheduleRequest: false,
    paymentReceipt: false,
    dispatchPickup: false,
    dutySwap: false,
    flyerScanner: false,
    monthlyCalendar: false,
    addQuest: false,
    addEvent: false,
    grandparentBonus: false,
    nudgeCenter: false,
    photoProof: false,
    requestHelp: false,
  });

  const [activeInspectQuestId, setActiveInspectQuestId] = useState<string | null>(null);
  const [cameraQuest, setCameraQuest] = useState<HouseholdQuest | null>(null);

  const openModal = (name: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [name]: true }));
  };

  const closeModal = (name: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [name]: false }));
  };

  // Sound Synthesizer Helper
  const playSound = (type: 'coin' | 'success') => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'coin') {
        osc.frequency.setValueAtTime(987.77, ctx.currentTime);
        osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch {
      // Audio context blocked or muted
    }
  };

  // Action Handlers
  const handleSelectProfile = (memberId: string) => {
    const mem = members.find((m) => m.id === memberId);
    if (mem) setActiveProfile(mem);
  };

  const handleApproveQuest = (questId: string) => {
    familyStore.approveQuest(questId, activeProfile.name);
    playSound('coin');
    triggerCoinConfetti({ count: 70 });
  };

  const handleClaimQuest = (questId: string) => {
    familyStore.claimQuest(questId, activeProfile.name);
    playSound('success');
    triggerCoinConfetti({ count: 40 });
  };

  const handleSubmitProof = (questId: string) => {
    const q = quests.find((x) => x.id === questId);
    if (q) {
      setCameraQuest(q);
    }
  };

  const handleCompressedProofSubmit = (questId: string, compressedProofDataUrl: string) => {
    familyStore.submitQuestProof(questId, compressedProofDataUrl);
    playSound('success');
    triggerCoinConfetti({ count: 60 });
    setCameraQuest(null);
  };

  const handleInspectProof = (questId: string) => {
    setActiveInspectQuestId(questId);
    openModal('photoProof');
  };

  const handleApproveKidScheduleRequest = (eventId: string) => {
    familyStore.approveKidRequest(eventId, activeProfile.name);
    playSound('success');
  };

  const handleCreateCustomPerk = (title: string, coins: number, category: any, icon: string) => {
    familyStore.addPerk({ title, coins, category, icon });
    playSound('success');
  };

  const handleRedeemPerk = (title: string, cost: number) => {
    if ((activeProfile.mainCoins || 0) >= cost) {
      familyStore.updateMemberCoins(activeProfile.id, -cost, 0);
      playSound('coin');
      triggerSuperRewardBurst();
      alert(`Redeemed "${title}"!`);
    } else {
      alert('Insufficient coins in Main Store Wallet!');
    }
  };

  const handleSendMessage = (channel: string, sender: string, text: string) => {
    familyStore.sendMessage(channel, sender, text);
    playSound('success');
  };

  const handleSendGrandparentBonus = (recipientId: string, coins: number, note: string) => {
    familyStore.sendGrandparentTip(recipientId, coins, note, activeProfile.name);
    playSound('coin');
    triggerCoinConfetti({ count: 80 });
  };

  const handleTriggerParentPayout = (kidId: string, coins: number, walletLabel: string) => {
    familyStore.triggerParentPayout(kidId, coins, walletLabel, activeProfile.name);
    playSound('coin');
    triggerCoinConfetti({ count: 90 });
  };

  const handleConfirmKidReceipt = (kidId: string) => {
    familyStore.confirmPayoutReceipt(kidId);
    playSound('success');
    alert('Confirmed receipt of cash payment!');
  };

  const handleSendNudge = (msg: string) => {
    familyStore.sendMessage('all', activeProfile.name, `🔔 INSTANT NUDGE: ${msg}`);
    playSound('success');
    alert(`Broadcasted Nudge: "${msg}"`);
  };

  const handleStartTransit = (origin: string, target: string, etaMins: number) => {
    familyStore.sendMessage(
      'all',
      activeProfile.name,
      `🚗 EN ROUTE ALERT: Leaving ${origin} to pickup ${target}! ETA: ${etaMins} mins. Please be ready!`
    );
    playSound('success');
  };

  const [swapEventId, setSwapEventId] = useState<string>('e3');

  const handleOpenDutySwap = (eventId: string) => {
    setSwapEventId(eventId);
    openModal('dutySwap');
  };

  const handleExecuteDutySwap = (newDriver: string, note?: string) => {
    if (swapEventId) {
      familyStore.assignDriver(swapEventId, newDriver, activeProfile.name, note);
      playSound('success');
    }
  };

  const handleScanFlyerSuccess = (result: any) => {
    familyStore.addEvent({
      title: result.title,
      category: result.category || 'School',
      time: result.time || '04:15 PM',
      date: result.date || '2026-08-10',
      member: result.member || 'All Kids',
      driver: result.suggestedDriver || 'Grandma Mary',
      conflict: result.conflictDetected || false,
      location: result.location || 'School Gym',
    });
    playSound('success');
    alert(`AI Flyer Scanner Synced: ${result.title} (${result.time})`);
  };

  const handleCreateQuest = (questData: Omit<HouseholdQuest, 'id'>, assignedKids: string[]) => {
    if (assignedKids.length > 0) {
      assignedKids.forEach((kidName) => {
        familyStore.addQuest({ ...questData, assignee: kidName, status: 'todo' });
      });
    } else {
      familyStore.addQuest(questData);
    }
    playSound('success');
  };

  const handleCreateEvent = (eventData: Omit<ScheduleEvent, 'id'>) => {
    familyStore.addEvent(eventData);
    playSound('success');
  };

  const handleToggleMedTaken = (medId: string) => {
    familyStore.toggleMedTaken(medId);
    playSound('coin');
  };

  const handleHeartMemory = (memId: string) => {
    const mem = memories.find((m) => m.id === memId);
    if (mem) {
      mem.hearts += 1;
      playSound('coin');
      setStoreTick((t) => t + 1);
    }
  };

  // Badges calculation
  const hasPendingReviews = quests.some((q) => q.status === 'review');
  const hasScheduleConflicts = events.some((e) => e.conflict);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans ${
        theme === 'dark' ? 'bg-[#0B0F17] text-slate-100 dark' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Top Application Header */}
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        activeProfile={activeProfile}
        onOpenProfileSwitcher={() => openModal('profileSwitcher')}
        onOpenNudgeCenter={() => openModal('nudgeCenter')}
        deviceFrame={deviceFrame}
        onChangeDeviceFrame={setDeviceFrame}
        systemTab={systemTab}
        onChangeSystemTab={setSystemTab}
        hasNudges={true}
      />

      {/* Main Body Container */}
      <main className="w-full">
        {systemTab === 'app' && (
          <DeviceFrame
            frame={deviceFrame}
            theme={theme}
            nav={
              <Navigation
                theme={theme}
                activeTab={activeAppTab}
                onSwitchTab={setActiveAppTab}
                hasPendingReviews={hasPendingReviews}
                hasScheduleConflicts={hasScheduleConflicts}
                role={activeProfile.role}
              />
            }
          >
            {/* VIEW 1: HUB */}
            {activeAppTab === 'hub' && (
              activeProfile.role === 'kid' ? (
                <KidView
                  theme={theme}
                  currentProfile={activeProfile}
                  quests={quests}
                  perks={perks}
                  events={events}
                  onRequestHelpOpen={() => openModal('requestHelp')}
                  onClaimQuest={handleClaimQuest}
                  onSubmitProof={handleSubmitProof}
                  onRedeemPerk={handleRedeemPerk}
                />
              ) : activeProfile.role === 'senior' ? (
                <SeniorView
                  theme={theme}
                  currentProfile={activeProfile}
                  members={members}
                  meds={meds}
                  memories={memories}
                  onToggleMedTaken={handleToggleMedTaken}
                  onHeartMemory={handleHeartMemory}
                  onSendGrandparentBonus={handleSendGrandparentBonus}
                />
              ) : (
                <HubView
                  theme={theme}
                  currentProfile={activeProfile}
                  members={members}
                  quests={quests}
                  events={events}
                  helpRequests={helpRequests}
                  onRequestHelpOpen={() => openModal('requestHelp')}
                  onOpenFlyerScanner={() => openModal('flyerScanner')}
                  onOpenAddQuest={() => openModal('addQuest')}
                  onOpenAddEvent={() => openModal('addEvent')}
                  onOpenDispatchPickup={() => openModal('dispatchPickup')}
                  onOpenKidScheduleRequest={() => openModal('kidScheduleRequest')}
                  onInspectPhotoProof={handleInspectProof}
                  onApproveQuest={handleApproveQuest}
                  onApproveKidScheduleRequest={handleApproveKidScheduleRequest}
                  onSwitchTab={setActiveAppTab}
                  onSetQuestFilter={setActiveKidFilter}
                  onSetChatChannel={setActiveChatChannel}
                />
              )
            )}

            {/* VIEW 2: QUESTS */}
            {activeAppTab === 'quests' && (
              <QuestsView
                theme={theme}
                currentProfile={activeProfile}
                quests={quests}
                activeKidFilter={activeKidFilter}
                onSetKidFilter={setActiveKidFilter}
                onOpenAddQuest={() => openModal('addQuest')}
                onClaimQuest={handleClaimQuest}
                onSubmitProof={handleSubmitProof}
                onInspectProof={handleInspectProof}
                onApproveQuest={handleApproveQuest}
                onSendHighFive={(name) => {
                  playSound('coin');
                  alert(`Sent High Five 🎉 to ${name}!`);
                }}
              />
            )}

            {/* VIEW 3: SCHEDULE */}
            {activeAppTab === 'schedule' && (
              <ScheduleView
                theme={theme}
                currentProfile={activeProfile}
                events={events}
                selectedDate={selectedScheduleDate}
                scheduleFilterMember={activeScheduleFilterMember}
                onSelectDate={setSelectedScheduleDate}
                onSetScheduleFilterMember={setActiveScheduleFilterMember}
                onOpenMonthlyCalendar={() => openModal('monthlyCalendar')}
                onOpenAddEvent={() => openModal('addEvent')}
                onOpenKidScheduleRequest={() => openModal('kidScheduleRequest')}
                onOpenDutySwap={handleOpenDutySwap}
                onApproveKidScheduleRequest={handleApproveKidScheduleRequest}
              />
            )}

            {/* VIEW 4: CHAT */}
            {activeAppTab === 'chat' && (
              <ChatView
                theme={theme}
                currentProfile={activeProfile}
                activeChannel={activeChatChannel}
                messages={messages}
                onSetChannel={setActiveChatChannel}
                onSendMessage={handleSendMessage}
              />
            )}

            {/* VIEW 5: PERKS STORE */}
            {activeAppTab === 'store' && (
              <StoreView
                theme={theme}
                currentProfile={activeProfile}
                perks={perks}
                onOpenAddCustomPerk={() => openModal('addCustomPerk')}
                onRedeemPerk={handleRedeemPerk}
              />
            )}

            {/* VIEW 6: VAULT HQ */}
            {activeAppTab === 'vault' && (
              <VaultView
                theme={theme}
                currentProfile={activeProfile}
                members={members}
                meds={meds}
                vaccines={vaccines}
                memories={memories}
                subTab={vaultSubTab}
                onSetSubTab={setVaultSubTab}
                onToggleMedTaken={handleToggleMedTaken}
                onHeartMemory={handleHeartMemory}
                onTriggerParentPayout={handleTriggerParentPayout}
                onConfirmKidReceipt={handleConfirmKidReceipt}
                onSwitchTab={setActiveAppTab}
              />
            )}
          </DeviceFrame>
        )}

        {/* SYSTEM TAB 2: SUPABASE INSPECTOR */}
        {systemTab === 'supabase' && <SupabaseInspector theme={theme} />}

        {/* SYSTEM TAB 3: EXPO CODE VIEWER */}
        {systemTab === 'expo_code' && <ExpoCodeViewer theme={theme} />}
      </main>

      {/* Camera Capture & Compression Modal */}
      <CameraCaptureModal
        isOpen={!!cameraQuest}
        onClose={() => setCameraQuest(null)}
        quest={cameraQuest}
        onSubmitProof={handleCompressedProofSubmit}
      />

      {/* Request Help Modal */}
      <RequestHelpModal
        isOpen={modals.requestHelp}
        theme={theme}
        activeProfile={activeProfile}
        onClose={() => closeModal('requestHelp')}
      />

      {/* All Modals Collection */}
      <AllModals
        theme={theme}
        members={members}
        activeProfile={activeProfile}
        quests={quests}
        events={events}
        showProfileSwitcher={modals.profileSwitcher}
        showAddCustomPerk={modals.addCustomPerk}
        showKidScheduleRequest={modals.kidScheduleRequest}
        showPaymentReceipt={modals.paymentReceipt}
        showDispatchPickup={modals.dispatchPickup}
        showDutySwap={modals.dutySwap}
        swapEventId={swapEventId}
        showAiFlyerScanner={modals.flyerScanner}
        showMonthlyCalendar={modals.monthlyCalendar}
        showAddQuest={modals.addQuest}
        showAddEvent={modals.addEvent}
        showGrandparentBonus={modals.grandparentBonus}
        showNudgeCenter={modals.nudgeCenter}
        showPhotoProof={modals.photoProof}
        activeInspectQuestId={activeInspectQuestId}
        onClose={closeModal}
        onSelectProfile={handleSelectProfile}
        onCreateCustomPerk={handleCreateCustomPerk}
        onSubmitKidScheduleRequest={(type, title, date, timeLabel) => {
          handleCreateEvent({
            title: `${type === 'ride' ? '🚗 Carpool Request' : '🎒 Study Tutor Request'}: ${title}`,
            category: type === 'ride' ? 'Sports' : 'Study',
            time: timeLabel,
            date,
            member: activeProfile.name,
            driver: 'Needs Parent Approval',
            conflict: true,
            approvalPending: true,
          });
        }}
        onConfirmKidReceipt={handleConfirmKidReceipt}
        onStartTransit={handleStartTransit}
        onExecuteDutySwap={handleExecuteDutySwap}
        onScanFlyerSuccess={handleScanFlyerSuccess}
        onSelectScheduleDate={setSelectedScheduleDate}
        onCreateQuest={handleCreateQuest}
        onCreateEvent={handleCreateEvent}
        onSendGrandparentBonus={handleSendGrandparentBonus}
        onSendNudge={handleSendNudge}
        onApproveQuest={handleApproveQuest}
      />
    </div>
  );
}
