export type ThemeMode = 'dark' | 'light' | 'system';

export type DeviceFrame = 'iphone16' | 'pixel9' | 'ipad' | 'web';

export type ActiveAppTab = 'hub' | 'quests' | 'schedule' | 'chat' | 'store' | 'vault';

export type ActiveSystemTab = 'app' | 'supabase' | 'expo_code';

export type VaultSubTab = 'gps' | 'health' | 'aiDoc' | 'meals' | 'memories' | 'ledger';

export type UserRole = 'parent' | 'kid' | 'senior';

export interface HelpRequest {
  id: string;
  requester: string;
  title: string;
  category: 'Homework' | 'Ride / Pickup' | 'Chore Assist' | 'Emotional / Advice' | 'General';
  urgency: 'Low' | 'Medium' | 'High';
  status: 'pending' | 'approved' | 'assigned' | 'completed' | 'declined' | 'cancelled';
  assignedHelper?: string | null;
  preferredHelper?: string | null;
  declinedBy?: string | null;
  declineReason?: string | null;
  note?: string | null;
  rewardCoins?: number;
  created_at?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: UserRole;
  age?: number;
  avatar: string;
  mainCoins?: number; // Main Parent Wallet Balance
  gpCoins?: number;   // Grandparent Bonus Sub-Wallet
  payoutPending?: boolean;
  pendingReceipt?: PaymentReceipt | null;
  streak?: number;
  households?: string[];
}

export interface PaymentReceipt {
  id: string;
  payer: string;
  beneficiary: string;
  type: string;
  amount: number;
  cashVal: string;
  status: string;
  date: string;
}

export interface HouseholdQuest {
  id: string;
  title: string;
  coins: number;
  category: 'Kitchen' | 'Outdoors' | 'Study' | 'Bedrooms' | 'Pets' | 'General';
  status: 'pool' | 'todo' | 'review' | 'completed';
  assignee: string | null;
  proof: string | null;
  dueDate?: string;
  dueTime?: string;
  created_at?: string;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  category: 'School' | 'Sports' | 'Work' | 'Medical' | 'Study' | 'Family';
  time: string;
  date: string; // YYYY-MM-DD
  member: string;
  driver: string | null;
  driverStatus?: 'confirmed' | 'pending' | 'rejected' | 'withdrawn';
  driverRequestedBy?: string;
  taskOwner?: string;
  declineReason?: string;
  notes?: string;
  conflict: boolean;
  location?: string;
  approvalPending?: boolean;
}

export interface PerkItem {
  id: string;
  title: string;
  coins: number;
  category: 'Treats' | 'Experiences' | 'Screen Time' | 'Privileges';
  icon: string;
}

export interface ChatAttachment {
  id: string;
  type: 'image' | 'file' | 'audio' | 'location';
  url?: string;
  name?: string;
  size?: string;
  duration?: string;
  address?: string;
  lat?: number;
  lng?: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  channel: string;
  isAi?: boolean;
  edited?: boolean;
  attachments?: ChatAttachment[];
  mentions?: string[];
  reactions?: Record<string, string[]>; // e.g. { '👍': ['Priya (Mom)', 'Leo'] }
  replyTo?: {
    id: string;
    sender: string;
    text: string;
  };
  rideRequest?: {
    eventId: string;
    eventTitle: string;
    time: string;
    date: string;
    assignedDriver: string;
    requestedBy: string;
    passenger: string;
    status: 'pending' | 'confirmed' | 'rejected' | 'withdrawn';
    declineReason?: string;
  };
}

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  recipient: string;
  recipientRole: UserRole;
  takenToday: boolean;
  time: string;
  escalatedToParent: boolean;
}

export interface ImmunizationRecord {
  member: string;
  title: string;
  date: string;
  status: string;
}

export interface FamilyMemory {
  id: string;
  title: string;
  date: string;
  hearts: number;
  img: string;
}

export interface AiFlyerScanResult {
  title: string;
  date: string;
  time: string;
  category: ScheduleEvent['category'];
  location: string;
  member: string;
  conflictDetected: boolean;
  suggestedDriver: string;
  summary: string;
}

export interface AiSymptomAnalysis {
  assessment: string;
  urgency: 'Low / Home Care' | 'Moderate / Monitor' | 'High / Consult Pediatrician';
  actionItems: string[];
  suggestedMeds: string[];
  disclaimer: string;
}

export interface AiConflictAnalysis {
  conflictsFound: boolean;
  conflictSummary: string;
  resolutions: Array<{
    eventId: string;
    eventTitle: string;
    issue: string;
    recommendedDriver: string;
    reason: string;
  }>;
  suggestedScheduleAdjustments: string[];
}

export interface AiChoreAutoBalanceResult {
  summary: string;
  assignments: Array<{
    questId: string;
    questTitle: string;
    recommendedKid: string;
    reason: string;
  }>;
  newSuggestedQuests: Array<{
    title: string;
    category: HouseholdQuest['category'];
    coins: number;
    assignee: string;
    reason: string;
  }>;
}

export interface AiFomoAndPenaltyResult {
  fomoNudgeSummary: string;
  urgentAlerts: Array<{
    questId: string;
    title: string;
    fomoMessage: string;
    bonusCoins: number;
    expiresMinutes: number;
  }>;
  penaltiesAndForceAssigns: Array<{
    questId: string;
    title: string;
    targetKid: string;
    penaltyCoins: number;
    action: string;
  }>;
}

export interface AiChoresAdvice {
  familyCoachingTip: string;
  topPerformer: string;
  kidEncouragementNotes: Record<string, string>;
  suggestedRuleUpdates: string[];
}

export interface AiMealSuggestionResult {
  weeklyMeals: Array<{
    day: string;
    mealName: string;
    prepMinutes: number;
    dietaryTags: string[];
    kidFriendlyRating: number;
    ingredientsList: string[];
  }>;
  groceryAutoList: string[];
  nutritionCoachingTip: string;
}

export interface AiRewardSuggestionResult {
  personalizedPerks: Array<{
    title: string;
    coins: number;
    category: PerkItem['category'];
    targetKid: string;
    motivationReason: string;
    icon: string;
  }>;
  incentiveStrategyNote: string;
}

export interface AiMilestoneCheckResult {
  childName: string;
  ageYears: number;
  expectedMilestones: string[];
  recommendedActivities: string[];
  pediatricianCheckupNote: string;
}

export interface PrivacySanitizedPayload {
  sanitizedText: string;
  redactedPiiCount: number;
  privacyShieldStatus: 'Active & Verified (PII Stripped)';
}


