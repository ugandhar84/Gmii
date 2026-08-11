import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  FamilyMember,
  HouseholdQuest,
  ScheduleEvent,
  PerkItem,
  ChatMessage,
  MedicationItem,
  ImmunizationRecord,
  FamilyMemory,
  PaymentReceipt,
  HelpRequest
} from '../types/family';

const INITIAL_MEMBERS: FamilyMember[] = [
  { id: 'm1', name: 'Priya (Mom)', role: 'parent', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80' },
  { id: 'm2', name: 'Alex (Dad)', role: 'parent', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80' },
  { id: 'm3', name: 'Leo', role: 'kid', age: 10, mainCoins: 108, gpCoins: 50, payoutPending: true, pendingReceipt: { id: 'REC-9041', payer: 'Priya (Mom)', beneficiary: 'Leo', type: 'Main Parent Wallet', amount: 35, cashVal: '$3.50', status: 'Pending Confirmation ⏳', date: '2026-08-10' }, streak: 4, avatar: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=120&q=80' },
  { id: 'm4', name: 'Maya', role: 'kid', age: 8, mainCoins: 95, gpCoins: 20, payoutPending: false, pendingReceipt: null, streak: 2, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80' },
  { id: 'm5', name: 'Sam', role: 'kid', age: 5, mainCoins: 40, gpCoins: 0, payoutPending: false, pendingReceipt: null, streak: 1, avatar: 'https://images.unsplash.com/photo-1595454223600-91fb260021bc?auto=format&fit=crop&w=120&q=80' },
  { id: 'm6', name: 'Grandma Mary', role: 'senior', households: ['Sharma Family HQ', 'Miller Family Branch'], avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80' },
  { id: 'm7', name: 'Grandpa Bob', role: 'senior', households: ['Sharma Family HQ'], avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80' }
];

const INITIAL_QUESTS: HouseholdQuest[] = [
  { id: 'q1', title: '⚡ Wash Family SUV', coins: 65, category: 'Outdoors', status: 'pool', assignee: null, proof: null, dueDate: '2026-08-10', dueTime: '20:00' },
  { id: 'q2', title: 'Clean Backyard Patio', coins: 35, category: 'Outdoors', status: 'review', assignee: 'Leo', proof: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80', dueDate: '2026-08-10', dueTime: '20:00' },
  { id: 'q3', title: 'Read 20 Mins Science Book', coins: 20, category: 'Study', status: 'todo', assignee: 'Maya', proof: null, dueDate: '2026-08-10', dueTime: '20:00' },
  { id: 'q4', title: 'Put Away Toys in Basket', coins: 15, category: 'Bedrooms', status: 'todo', assignee: 'Sam', proof: null, dueDate: '2026-08-10', dueTime: '20:00' }
];

const INITIAL_EVENTS: ScheduleEvent[] = [
  { id: 'e1', title: 'Elementary School Dropoff', category: 'School', time: '08:30 AM', date: '2026-08-10', member: 'Leo & Maya', driver: 'Priya (Mom)', driverStatus: 'confirmed', conflict: false, location: 'Oak Elementary', approvalPending: false, taskOwner: 'Priya (Mom)' },
  { id: 'e2', title: 'Priya Executive Q3 Strategy Call', category: 'Work', time: '04:00 PM', date: '2026-08-10', member: 'Priya (Mom)', driver: null, conflict: true, location: 'Remote / Zoom', approvalPending: false, taskOwner: 'Priya (Mom)' },
  { id: 'e3', title: 'Leo Youth Soccer Practice', category: 'Sports', time: '04:30 PM', date: '2026-08-10', member: 'Leo', driver: 'Alex (Dad)', driverStatus: 'pending', driverRequestedBy: 'Priya (Mom)', taskOwner: 'Priya (Mom)', conflict: true, location: 'Prosper Community Field', approvalPending: false },
  { id: 'e4', title: '🎒 Kid Request: 5th Grade Math Division Help', category: 'Study', time: '05:00 PM', date: '2026-08-10', member: 'Leo', driver: 'Needs Parent Tutor (30 Mins)', driverStatus: 'pending', taskOwner: 'Leo', conflict: true, location: 'Home Study Desk', approvalPending: true }
];

const INITIAL_PERKS: PerkItem[] = [
  { id: 'r1', title: 'Trampoline Park Pass', coins: 150, category: 'Experiences', icon: '🎪' },
  { id: 'r2', title: '30-Min Roblox Screen Time', coins: 40, category: 'Screen Time', icon: '🎮' },
  { id: 'r3', title: 'Ice Cream Parlor Treat', coins: 30, category: 'Treats', icon: '🍦' }
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'all': [
    { id: 'c1', sender: 'Priya (Mom)', text: '📢 Dinner is served at 06:30 PM!', timestamp: '09:00 AM', channel: 'all' },
    {
      id: 'c_ride_1',
      sender: 'Priya (Mom)',
      text: '🚗 Ride Request: Drive Leo for Youth Soccer Practice at 04:30 PM',
      timestamp: '09:05 AM',
      channel: 'all',
      rideRequest: {
        eventId: 'e3',
        eventTitle: 'Leo Youth Soccer Practice',
        time: '04:30 PM',
        date: '2026-08-10',
        assignedDriver: 'Alex (Dad)',
        requestedBy: 'Priya (Mom)',
        passenger: 'Leo',
        status: 'pending'
      }
    },
    { id: 'c2', sender: 'Grandma Mary', text: 'I can pick up Leo after soccer if Alex is busy!', timestamp: '09:15 AM', channel: 'all' },
    {
      id: 'c3',
      sender: 'Priya (Mom)',
      text: '📸 Leo\'s soccer goal from last week\'s tournament!',
      timestamp: '09:20 AM',
      channel: 'all',
      attachments: [
        {
          id: 'att_c3',
          type: 'image',
          url: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=600&q=80',
          name: 'Soccer_Tournament_Goal.jpg',
          size: '2.4 MB'
        }
      ]
    }
  ],
  'parents': [
    {
      id: 'cp1',
      sender: 'Priya (Mom)',
      text: 'Alex, here is Leo\'s patio chore proof photo!',
      timestamp: '08:30 AM',
      channel: 'parents',
      attachments: [
        {
          id: 'att_cp1',
          type: 'image',
          url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
          name: 'Patio_Chore_Proof.jpg',
          size: '1.2 MB'
        }
      ]
    },
    { id: 'cp2', sender: 'Alex (Dad)', text: 'On it! Looked clean from the back window.', timestamp: '08:35 AM', channel: 'parents' }
  ],
  'seniors': [
    { id: 'cs1', sender: 'Grandma Mary', text: 'Bob, remember your 11:00 AM cardiology checkup tomorrow.', timestamp: '10:00 AM', channel: 'seniors' },
    { id: 'cs2', sender: 'Grandpa Bob', text: 'Yes, Alex is driving me.', timestamp: '10:05 AM', channel: 'seniors' }
  ],
  'm3': [
    { id: 'cl1', sender: 'Priya (Mom)', text: 'Leo, please get your soccer bag packed before 04:00 PM.', timestamp: '08:00 AM', channel: 'm3' },
    { id: 'cl2', sender: 'Leo', text: 'Packed and by the front door!', timestamp: '08:10 AM', channel: 'm3' }
  ],
  'm4': [
    { id: 'cm1', sender: 'Priya (Mom)', text: 'Maya, finish your science reading to earn +20 coins.', timestamp: '08:15 AM', channel: 'm4' }
  ],
  'm5': [
    { id: 'csam1', sender: 'Priya (Mom)', text: 'Sam, put away your Legos before dinner.', timestamp: '08:20 AM', channel: 'm5' }
  ]
};

const INITIAL_MEDS: MedicationItem[] = [
  { id: 'm1', name: 'BP Heart Support', dosage: '1 Tablet Daily', recipient: 'Grandpa Bob', recipientRole: 'senior', takenToday: false, time: '08:00 AM', escalatedToParent: true },
  { id: 'm2', name: 'Kids Multivitamin', dosage: '1 Gummy', recipient: 'Maya & Sam', recipientRole: 'kid', takenToday: false, time: '09:00 AM', escalatedToParent: false }
];

const INITIAL_VACCINES: ImmunizationRecord[] = [
  { member: 'Leo (10)', title: 'Grade 5 Booster & Tdap', date: 'Jul 2026', status: 'Verified Up to Date' },
  { member: 'Maya (8)', title: 'Annual Flu & MMR', date: 'Oct 2025', status: 'Verified Up to Date' }
];

const INITIAL_MEMORIES: FamilyMemory[] = [
  { id: 'mem1', title: 'Leo\'s First Soccer Goal!', date: 'Aug 2, 2026', hearts: 5, img: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=400&q=80' },
  { id: 'mem2', title: 'Family Science Fair Exhibition', date: 'Jul 28, 2026', hearts: 8, img: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80' }
];

const INITIAL_HELP_REQUESTS: HelpRequest[] = [
  {
    id: 'hr_1',
    requester: 'Leo',
    title: 'Need help with 5th Grade Algebra fractions worksheet before 8 PM quiz',
    category: 'Homework',
    urgency: 'High',
    status: 'pending',
    rewardCoins: 25,
    created_at: new Date().toISOString()
  },
  {
    id: 'hr_2',
    requester: 'Maya',
    title: 'Need ride pick up from Thursday Drama Club at 05:15 PM',
    category: 'Ride / Pickup',
    urgency: 'Medium',
    status: 'assigned',
    assignedHelper: 'Alex (Dad)',
    created_at: new Date().toISOString()
  },
  {
    id: 'hr_3',
    requester: 'Sam',
    title: 'Help reaching top shelf boardgame for family game night',
    category: 'Chore Assist',
    urgency: 'Low',
    status: 'pending',
    rewardCoins: 10,
    created_at: new Date().toISOString()
  }
];

function getStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`family_cube_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, val: T): void {
  try {
    localStorage.setItem(`family_cube_${key}`, JSON.stringify(val));
  } catch (e) {
    console.error('Storage save error:', e);
  }
}

export interface SupabaseLog {
  id: string;
  timestamp: string;
  method: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'AUTH' | 'STORAGE';
  table: string;
  query: string;
  status: number;
  durationMs: number;
}

class FamilySupabaseStore {
  private client: SupabaseClient | null = null;
  private url: string = import.meta.env.VITE_EXPO_PUBLIC_SUPABASE_URL || import.meta.env.EXPO_PUBLIC_SUPABASE_URL || '';
  private anonKey: string = import.meta.env.VITE_EXPO_PUBLIC_SUPABASE_ANON_KEY || import.meta.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

  public members: FamilyMember[] = getStored('members', INITIAL_MEMBERS);
  public quests: HouseholdQuest[] = getStored('quests', INITIAL_QUESTS);
  public events: ScheduleEvent[] = getStored('events', INITIAL_EVENTS);
  public perks: PerkItem[] = getStored('perks', INITIAL_PERKS);
  public messages: Record<string, ChatMessage[]> = getStored('messages', INITIAL_MESSAGES);
  public meds: MedicationItem[] = getStored('meds', INITIAL_MEDS);
  public vaccines: ImmunizationRecord[] = getStored('vaccines', INITIAL_VACCINES);
  public memories: FamilyMemory[] = getStored('memories', INITIAL_MEMORIES);
  public helpRequests: HelpRequest[] = getStored('helpRequests', INITIAL_HELP_REQUESTS);

  public logs: SupabaseLog[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.initClient();
  }

  public initClient(url?: string, anonKey?: string) {
    if (url) this.url = url;
    if (anonKey) this.anonKey = anonKey;

    if (this.url && this.anonKey && this.url.startsWith('http')) {
      try {
        this.client = createClient(this.url, this.anonKey);
        this.addLog('AUTH', 'auth.init', `Connected to real Supabase endpoint (${this.url})`, 200, 12);
      } catch (e) {
        console.warn('Real Supabase init error:', e);
        this.client = null;
      }
    } else {
      this.client = null;
    }
  }

  public getIsConnectedToReal(): boolean {
    return !!this.client;
  }

  public getCredentials() {
    return { url: this.url, anonKey: this.anonKey };
  }

  public subscribe(fn: () => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public addLog(
    method: SupabaseLog['method'],
    table: string,
    query: string,
    status: number = 200,
    durationMs: number = Math.floor(Math.random() * 35) + 10
  ) {
    const newLog: SupabaseLog = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      timestamp: new Date().toLocaleTimeString(),
      method,
      table,
      query,
      status,
      durationMs,
    };
    this.logs = [newLog, ...this.logs].slice(0, 50);
    this.notify();
  }

  // Member CRUD
  public updateMemberCoins(memberId: string, mainCoinsDelta: number, gpCoinsDelta: number = 0) {
    const mem = this.members.find((m) => m.id === memberId);
    if (mem) {
      if (mem.mainCoins !== undefined) mem.mainCoins = Math.max(0, mem.mainCoins + mainCoinsDelta);
      if (mem.gpCoins !== undefined) mem.gpCoins = Math.max(0, mem.gpCoins + gpCoinsDelta);
      setStored('members', this.members);
      this.addLog('UPDATE', 'profiles', `UPDATE profiles SET main_coins = ${mem.mainCoins}, gp_coins = ${mem.gpCoins} WHERE id = '${memberId}'`, 200);
      this.notify();
    }
  }

  // Quests CRUD
  public addQuest(quest: Omit<HouseholdQuest, 'id'>): HouseholdQuest {
    const newQ: HouseholdQuest = {
      ...quest,
      id: 'q_' + Date.now(),
      created_at: new Date().toISOString(),
    };
    this.quests.unshift(newQ);
    setStored('quests', this.quests);
    this.addLog('INSERT', 'quests', `INSERT INTO quests (title, coins, assignee) VALUES ('${newQ.title}', ${newQ.coins}, '${newQ.assignee}')`, 201);
    this.notify();
    return newQ;
  }

  public approveQuest(questId: string, parentName: string) {
    const q = this.quests.find((x) => x.id === questId);
    if (q) {
      q.status = 'completed';
      if (q.assignee) {
        const kid = this.members.find((m) => m.name === q.assignee);
        if (kid) {
          kid.mainCoins = (kid.mainCoins || 0) + q.coins;
          setStored('members', this.members);
        }
      }
      setStored('quests', this.quests);
      this.addLog('UPDATE', 'quests', `UPDATE quests SET status = 'completed' WHERE id = '${questId}' (Approved by ${parentName})`, 200);
      this.notify();
    }
  }

  public claimQuest(questId: string, childName: string) {
    const q = this.quests.find((x) => x.id === questId);
    if (q) {
      q.status = 'todo';
      q.assignee = childName;
      setStored('quests', this.quests);
      this.addLog('UPDATE', 'quests', `UPDATE quests SET assignee = '${childName}', status = 'todo' WHERE id = '${questId}'`, 200);
      this.notify();
    }
  }

  public submitQuestProof(questId: string, proofUrl: string) {
    const q = this.quests.find((x) => x.id === questId);
    if (q) {
      q.status = 'review';
      q.proof = proofUrl;
      setStored('quests', this.quests);
      this.addLog('UPDATE', 'quests', `UPDATE quests SET proof = '${proofUrl}', status = 'review' WHERE id = '${questId}'`, 200);
      this.notify();
    }
  }

  // Events CRUD
  public addEvent(event: Omit<ScheduleEvent, 'id'>): ScheduleEvent {
    const newEv: ScheduleEvent = {
      ...event,
      id: 'e_' + Date.now(),
    };
    this.events.push(newEv);
    setStored('events', this.events);
    this.addLog('INSERT', 'events', `INSERT INTO events (title, date, time) VALUES ('${newEv.title}', '${newEv.date}', '${newEv.time}')`, 201);
    this.notify();
    return newEv;
  }

  public approveKidRequest(eventId: string, parentName: string) {
    const ev = this.events.find((e) => e.id === eventId);
    if (ev) {
      ev.approvalPending = false;
      ev.conflict = false;
      ev.driver = parentName;
      setStored('events', this.events);
      this.addLog('UPDATE', 'events', `UPDATE events SET approval_pending = false, driver = '${parentName}' WHERE id = '${eventId}'`, 200);
      this.notify();
    }
  }

  public assignEventMember(eventId: string, memberName: string) {
    const ev = this.events.find((e) => e.id === eventId);
    if (ev) {
      ev.member = memberName;
      setStored('events', this.events);
      this.addLog('UPDATE', 'events', `UPDATE events SET member = '${memberName}' WHERE id = '${eventId}'`, 200);
      this.notify();
    }
  }

  public assignDriver(eventId: string, newDriver: string, requestedBy: string, note?: string) {
    const ev = this.events.find((e) => e.id === eventId);
    if (ev) {
      ev.driver = newDriver;
      ev.driverRequestedBy = requestedBy;
      if (!ev.taskOwner) ev.taskOwner = requestedBy;
      if (note) {
        ev.notes = note;
      }

      const isSelf = newDriver.toLowerCase().trim() === requestedBy.toLowerCase().trim();
      if (isSelf) {
        ev.driverStatus = 'confirmed';
        ev.conflict = false;
        this.sendMessage('all', requestedBy, `🚗 Ride Confirmed: ${requestedBy} confirmed driving for "${ev.title}".${note ? ` Note: "${note}"` : ''}`);
      } else {
        ev.driverStatus = 'pending';
        ev.conflict = true;
        // Post a confirmation request message to chat with interactive ride request card
        this.sendMessage(
          'all',
          requestedBy,
          `🚗 Driver Assignment Requested: Assigned ${newDriver} to drive for "${ev.title}" (${ev.time}). Awaiting confirmation from ${newDriver}.${note ? ` Note: "${note}"` : ''}`,
          [
            {
              id: 'att_' + Date.now(),
              type: 'location',
              address: ev.location || 'Prosper Community Field'
            }
          ],
          {
            eventId: ev.id,
            eventTitle: ev.title,
            time: ev.time,
            date: ev.date,
            assignedDriver: newDriver,
            requestedBy: requestedBy,
            passenger: ev.member,
            status: 'pending'
          }
        );
      }

      setStored('events', this.events);
      this.addLog('UPDATE', 'events', `UPDATE events SET driver = '${newDriver}', driver_status = '${ev.driverStatus}' WHERE id = '${eventId}'`, 200);
      this.notify();
    }
  }

  public respondToRideRequest(eventId: string, driverName: string, accept: boolean, declineReasonOrNote?: string) {
    const ev = this.events.find((e) => e.id === eventId);
    if (ev) {
      if (accept) {
        ev.driverStatus = 'confirmed';
        ev.driver = driverName;
        ev.conflict = false;
        delete ev.declineReason;
        if (declineReasonOrNote) {
          ev.notes = declineReasonOrNote;
        }
        this.sendMessage('all', driverName, `✅ 🚗 RIDE CONFIRMED! ${driverName} accepted the ride for "${ev.title}" (${ev.member}).${declineReasonOrNote ? ` Note: "${declineReasonOrNote}"` : ''}`);
      } else {
        ev.driverStatus = 'rejected';
        ev.conflict = true;
        ev.declineReason = declineReasonOrNote || 'Not available at this time';
        const owner = ev.taskOwner || ev.driverRequestedBy || 'Parent';
        this.sendMessage(
          'all',
          driverName,
          `❌ 🚗 RIDE DECLINED: ${driverName} cannot drive for "${ev.title}". Reason: "${ev.declineReason}". Task owner (${owner}) needs to reassign driver!`
        );
      }

      // Update matching chat messages rideRequest state
      Object.keys(this.messages).forEach((ch) => {
        this.messages[ch].forEach((msg) => {
          if (msg.rideRequest && msg.rideRequest.eventId === eventId) {
            msg.rideRequest.status = accept ? 'confirmed' : 'rejected';
            if (!accept && declineReasonOrNote) {
              msg.rideRequest.declineReason = declineReasonOrNote;
            }
          }
        });
      });

      setStored('messages', this.messages);
      setStored('events', this.events);
      this.notify();
    }
  }

  public withdrawRideRequest(eventId: string, cancelledBy: string) {
    const ev = this.events.find((e) => e.id === eventId);
    if (ev) {
      ev.driverStatus = 'withdrawn';
      ev.conflict = false;
      const prevDriver = ev.driver || 'Driver';
      ev.driver = null;

      this.sendMessage(
        'all',
        cancelledBy,
        `🚫 RIDE REQUEST WITHDRAWN: ${cancelledBy} withdrew/cancelled the ride request for "${ev.title}". ${prevDriver} no longer needs to drive.`
      );

      // Update chat messages
      Object.keys(this.messages).forEach((ch) => {
        this.messages[ch].forEach((msg) => {
          if (msg.rideRequest && msg.rideRequest.eventId === eventId) {
            msg.rideRequest.status = 'withdrawn';
          }
        });
      });

      setStored('messages', this.messages);
      setStored('events', this.events);
      this.notify();
    }
  }

  public swapDriver(eventId: string, newDriver: string, requestedBy: string = 'Priya (Mom)') {
    this.assignDriver(eventId, newDriver, requestedBy);
  }

  // Perks CRUD
  public addPerk(perk: Omit<PerkItem, 'id'>): PerkItem {
    const newP: PerkItem = {
      ...perk,
      id: 'r_' + Date.now(),
    };
    this.perks.unshift(newP);
    setStored('perks', this.perks);
    this.addLog('INSERT', 'rewards', `INSERT INTO rewards (title, coins) VALUES ('${newP.title}', ${newP.coins})`, 201);
    this.notify();
    return newP;
  }

  // Chat Messages
  public sendMessage(
    channel: string,
    sender: string,
    text: string,
    attachments?: ChatMessage['attachments'],
    rideRequest?: ChatMessage['rideRequest'],
    replyTo?: ChatMessage['replyTo']
  ) {
    if (!this.messages[channel]) this.messages[channel] = [];
    const newMsg: ChatMessage = {
      id: 'c_' + Date.now() + Math.random().toString(36).substring(2, 5),
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      channel,
      attachments,
      rideRequest,
      replyTo,
      reactions: {}
    };
    this.messages[channel].push(newMsg);
    setStored('messages', this.messages);
    this.addLog('INSERT', 'chat_messages', `INSERT INTO chat_messages (channel, sender) VALUES ('${channel}', '${sender}')`, 201);
    this.notify();
    return newMsg;
  }

  public addReaction(channel: string, messageId: string, emoji: string, userName: string) {
    const msgs = this.messages[channel];
    if (msgs) {
      const msg = msgs.find((m) => m.id === messageId);
      if (msg) {
        if (!msg.reactions) msg.reactions = {};
        if (!msg.reactions[emoji]) msg.reactions[emoji] = [];
        if (!msg.reactions[emoji].includes(userName)) {
          msg.reactions[emoji].push(userName);
        } else {
          msg.reactions[emoji] = msg.reactions[emoji].filter((u) => u !== userName);
          if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
        }
        setStored('messages', this.messages);
        this.notify();
      }
    }
  }

  public editMessage(channel: string, messageId: string, newText: string) {
    const msgs = this.messages[channel];
    if (msgs) {
      const msg = msgs.find((m) => m.id === messageId);
      if (msg) {
        msg.text = newText;
        msg.edited = true;
        setStored('messages', this.messages);
        this.addLog('UPDATE', 'chat_messages', `UPDATE chat_messages SET text = '${newText}', edited = true WHERE id = '${messageId}'`, 200);
        this.notify();
      }
    }
  }

  public deleteMessage(channel: string, messageId: string) {
    const msgs = this.messages[channel];
    if (msgs) {
      this.messages[channel] = msgs.filter((m) => m.id !== messageId);
      setStored('messages', this.messages);
      this.addLog('DELETE', 'chat_messages', `DELETE FROM chat_messages WHERE id = '${messageId}'`, 200);
      this.notify();
    }
  }

  // Meds Tracker
  public toggleMedTaken(medId: string) {
    const m = this.meds.find((x) => x.id === medId);
    if (m) {
      m.takenToday = !m.takenToday;
      setStored('meds', this.meds);
      this.addLog('UPDATE', 'medications', `UPDATE medications SET taken_today = ${m.takenToday} WHERE id = '${medId}'`, 200);
      this.notify();
    }
  }

  // Grandparent Bonus Tip
  public sendGrandparentTip(recipientId: string, coins: number, note: string, grandparentName: string) {
    const kid = this.members.find((m) => m.id === recipientId);
    if (kid) {
      kid.gpCoins = (kid.gpCoins || 0) + coins;
      setStored('members', this.members);

      // Post notification to chat
      this.sendMessage('all', grandparentName, `🎁 GRANDPARENT TIP: Sent +${coins} 🪙 ($${(coins * 0.1).toFixed(2)}) to ${kid.name}! Note: "${note || 'Love you!'}"`);
      this.addLog('UPDATE', 'profiles', `UPDATE profiles SET gp_coins = gp_coins + ${coins} WHERE id = '${recipientId}' (From ${grandparentName})`, 200);
      this.notify();
    }
  }

  // Parent Payout & Receipt Generation
  public triggerParentPayout(kidId: string, coins: number, walletLabel: string, parentName: string): PaymentReceipt {
    const kid = this.members.find((m) => m.id === kidId);
    const cashVal = `$${(coins * 0.1).toFixed(2)}`;
    const receipt: PaymentReceipt = {
      id: 'REC-' + Math.floor(1000 + Math.random() * 9000),
      payer: parentName,
      beneficiary: kid ? kid.name : 'Child',
      type: walletLabel,
      amount: coins,
      cashVal,
      status: 'Pending Kid Confirmation ⏳',
      date: new Date().toISOString().split('T')[0],
    };

    if (kid) {
      kid.payoutPending = true;
      kid.pendingReceipt = receipt;
      setStored('members', this.members);
    }

    this.addLog('INSERT', 'payout_receipts', `INSERT INTO payout_receipts (payer, amount, cash_val) VALUES ('${parentName}', ${coins}, '${cashVal}')`, 201);
    this.notify();
    return receipt;
  }

  public confirmPayoutReceipt(kidId: string) {
    const kid = this.members.find((m) => m.id === kidId);
    if (kid && kid.pendingReceipt) {
      if (kid.pendingReceipt.type.includes('Grandparent')) {
        kid.gpCoins = 0;
      } else {
        kid.mainCoins = 0;
      }
      kid.payoutPending = false;
      kid.pendingReceipt.status = 'Fully Paid & Audited ✓';
      setStored('members', this.members);

      this.addLog('UPDATE', 'payout_receipts', `UPDATE payout_receipts SET status = 'Audited' WHERE id = '${kid.pendingReceipt.id}'`, 200);
      this.notify();
    }
  }

  public rejectQuestProof(questId: string, parentName: string, feedback: string) {
    const q = this.quests.find((x) => x.id === questId);
    if (q) {
      q.status = 'todo';
      q.proof = null;
      setStored('quests', this.quests);
      this.sendMessage(
        'all',
        parentName,
        `⚠️ CHORE PROOF REJECTED for "${q.title}" by ${parentName}: "${feedback}". Please re-do and submit a new photo!`
      );
      this.addLog('UPDATE', 'quests', `UPDATE quests SET status = 'todo', proof = null WHERE id = '${questId}'`, 200);
      this.notify();
    }
  }

  public deleteQuest(questId: string, parentName: string) {
    const q = this.quests.find((x) => x.id === questId);
    if (q) {
      this.quests = this.quests.filter((x) => x.id !== questId);
      setStored('quests', this.quests);
      this.sendMessage('all', parentName, `🗑️ Quest "${q.title}" was removed by ${parentName}.`);
      this.addLog('DELETE', 'quests', `DELETE FROM quests WHERE id = '${questId}'`, 200);
      this.notify();
    }
  }

  public cancelPayoutReceipt(kidId: string, parentName: string, reason?: string) {
    const kid = this.members.find((m) => m.id === kidId);
    if (kid && kid.pendingReceipt) {
      kid.payoutPending = false;
      const amount = kid.pendingReceipt.amount;
      kid.pendingReceipt = null;
      setStored('members', this.members);

      this.sendMessage(
        'all',
        parentName,
        `🚫 PAYOUT CANCELLED: ${parentName} cancelled the pending ${amount} 🪙 payout for ${kid.name}.${reason ? ` Reason: "${reason}"` : ''}`
      );
      this.notify();
    }
  }

  // Help Requests CRUD
  public addHelpRequest(req: Omit<HelpRequest, 'id'>): HelpRequest {
    const newReq: HelpRequest = {
      ...req,
      id: 'hr_' + Date.now(),
      created_at: new Date().toISOString(),
    };
    this.helpRequests.unshift(newReq);
    setStored('helpRequests', this.helpRequests);
    this.sendMessage(
      'all',
      req.requester,
      `🆘 HELP REQUEST: "${req.title}" (${req.category} - ${req.urgency} Urgency). Can a parent or helper assist?`
    );
    this.addLog('INSERT', 'help_requests', `INSERT INTO help_requests (requester, title) VALUES ('${newReq.requester}', '${newReq.title}')`, 201);
    this.notify();
    return newReq;
  }

  public approveAndAssignHelpRequest(requestId: string, helperName: string, note?: string) {
    const hr = this.helpRequests.find((x) => x.id === requestId);
    if (hr) {
      hr.status = 'assigned';
      hr.assignedHelper = helperName;
      if (note) {
        hr.note = note;
      }
      delete hr.declinedBy;
      delete hr.declineReason;
      setStored('helpRequests', this.helpRequests);
      this.sendMessage(
        'all',
        helperName,
        `✅ HELP ASSIGNED: ${helperName} has been assigned to help ${hr.requester} with "${hr.title}"!${note ? ` Note: "${note}"` : ''}`
      );
      this.addLog('UPDATE', 'help_requests', `UPDATE help_requests SET status = 'assigned', helper = '${helperName}' WHERE id = '${requestId}'`, 200);
      this.notify();
    }
  }

  public declineHelpRequest(requestId: string, declinedBy: string, reason: string) {
    const hr = this.helpRequests.find((x) => x.id === requestId);
    if (hr) {
      hr.status = 'declined';
      hr.declinedBy = declinedBy;
      hr.declineReason = reason || 'Request dismissed';
      setStored('helpRequests', this.helpRequests);
      this.sendMessage(
        'all',
        declinedBy,
        `❌ HELP REQUEST DECLINED by ${declinedBy}: "${reason}". Requester (${hr.requester}) notified.`
      );
      this.addLog('UPDATE', 'help_requests', `UPDATE help_requests SET status = 'declined', reason = '${reason}' WHERE id = '${requestId}'`, 200);
      this.notify();
    }
  }

  public withdrawHelpRequest(requestId: string, requesterName: string) {
    const hr = this.helpRequests.find((x) => x.id === requestId);
    if (hr) {
      hr.status = 'cancelled';
      setStored('helpRequests', this.helpRequests);
      this.sendMessage(
        'all',
        requesterName,
        `🗑️ HELP REQUEST WITHDRAWN by ${requesterName}: "${hr.title}" was cancelled.`
      );
      this.addLog('UPDATE', 'help_requests', `UPDATE help_requests SET status = 'cancelled' WHERE id = '${requestId}'`, 200);
      this.notify();
    }
  }

  public completeHelpRequest(requestId: string) {
    const hr = this.helpRequests.find((x) => x.id === requestId);
    if (hr) {
      hr.status = 'completed';
      setStored('helpRequests', this.helpRequests);
      if (hr.rewardCoins && hr.rewardCoins > 0) {
        const kid = this.members.find((m) => m.name === hr.requester);
        if (kid) {
          kid.mainCoins = (kid.mainCoins || 0) + hr.rewardCoins;
          setStored('members', this.members);
        }
      }
      this.sendMessage(
        'all',
        hr.assignedHelper || 'Parent',
        `🎉 HELP COMPLETED: "${hr.title}" is finished! ${hr.requester} received support.`
      );
      this.addLog('UPDATE', 'help_requests', `UPDATE help_requests SET status = 'completed' WHERE id = '${requestId}'`, 200);
      this.notify();
    }
  }
}

export const familyStore = new FamilySupabaseStore();
