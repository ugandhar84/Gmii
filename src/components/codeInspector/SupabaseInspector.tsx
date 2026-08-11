import React, { useState } from 'react';
import { Server, Database, ShieldCheck, Play, RefreshCw, Key, Check, AlertCircle } from 'lucide-react';
import { familyStore } from '../../services/supabaseService';
import { ThemeMode } from '../../types/family';

interface SupabaseInspectorProps {
  theme: ThemeMode;
}

export const SupabaseInspector: React.FC<SupabaseInspectorProps> = ({ theme }) => {
  const creds = familyStore.getCredentials();
  const [urlInput, setUrlInput] = useState(creds.url || 'https://xyz-your-project.supabase.co');
  const [keyInput, setKeyInput] = useState(creds.anonKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
  const [activeTab, setActiveTab] = useState<'logs' | 'schema' | 'functions' | 'cron' | 'connect'>('logs');

  const logs = familyStore.logs;
  const isConnected = familyStore.getIsConnectedToReal();

  const handleConnect = () => {
    familyStore.initClient(urlInput, keyInput);
    alert('Updated Supabase client configuration!');
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto p-4 text-slate-900 dark:text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-2">
          <Server size={22} className="text-emerald-500" />
          <div>
            <h2 className="text-lg font-black tracking-tight">Supabase Production Backend Inspector</h2>
            <p className="text-xs text-slate-500">PostgreSQL Schema, RLS, Storage Buckets, Deno Edge Functions & Cron Jobs</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
            isConnected
              ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30'
              : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
            {isConnected ? 'Real Supabase Live' : 'Demo Hybrid Storage'}
          </span>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-bold overflow-x-auto hide-scrollbar">
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
            activeTab === 'logs' ? 'bg-emerald-600 text-white shadow' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          📜 Live API Logs ({logs.length})
        </button>
        <button
          onClick={() => setActiveTab('schema')}
          className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
            activeTab === 'schema' ? 'bg-emerald-600 text-white shadow' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          🗄️ Complete DDL & RLS
        </button>
        <button
          onClick={() => setActiveTab('functions')}
          className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
            activeTab === 'functions' ? 'bg-emerald-600 text-white shadow' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          ⚡ Edge Functions & Storage
        </button>
        <button
          onClick={() => setActiveTab('cron')}
          className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
            activeTab === 'cron' ? 'bg-emerald-600 text-white shadow' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          ⏰ Cron Schedules (pg_cron)
        </button>
        <button
          onClick={() => setActiveTab('connect')}
          className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
            activeTab === 'connect' ? 'bg-emerald-600 text-white shadow' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          🔑 Connection Setup
        </button>
      </div>

      {/* TAB 1: LIVE API LOGS */}
      {activeTab === 'logs' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Showing real-time REST API queries executed by the app:</span>
            <button
              onClick={() => {
                familyStore.logs = [];
                alert('Cleared logs');
              }}
              className="hover:underline text-slate-400"
            >
              Clear Logs
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 font-mono text-xs text-slate-200 space-y-2 max-h-[480px] overflow-y-auto border border-slate-800 shadow-inner">
            {logs.length === 0 ? (
              <div className="text-slate-500 py-8 text-center">No API requests captured yet. Perform actions in the Native App tab to view queries!</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                      [{log.method}] {log.table}
                    </span>
                    <span className="text-slate-400">
                      {log.timestamp} · {log.durationMs}ms · status {log.status}
                    </span>
                  </div>
                  <div className="text-purple-300 text-[11px] overflow-x-auto whitespace-pre-wrap">{log.query}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EXTENSIVE SCHEMA & RLS */}
      {activeTab === 'schema' && (
        <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 text-xs">
          <div className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database size={16} className="text-emerald-500" />
              <span>Extensive Production PostgreSQL DDL Schema & Multi-Tenant RLS</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">10 Primary Tables + Triggers</span>
          </div>

          <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-[11px] overflow-x-auto border border-slate-800 leading-relaxed max-h-[500px] overflow-y-auto">
{`-- 1. HOUSEHOLDS TABLE (Multi-family isolation)
CREATE TABLE public.households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL DEFAULT substring(md5(random()::text), 1, 6),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. FAMILY PROFILES TABLE
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID REFERENCES public.households(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT CHECK (role IN ('parent', 'kid', 'senior')) NOT NULL,
  main_coins INT DEFAULT 0,
  gp_coins INT DEFAULT 0,
  push_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. QUESTS & CHORES TABLE
CREATE TABLE public.quests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES public.households(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  coins INT NOT NULL DEFAULT 10,
  status TEXT CHECK (status IN ('pool', 'todo', 'review', 'completed')) DEFAULT 'pool',
  assignee TEXT,
  assignee_id UUID REFERENCES public.profiles(id),
  proof_url TEXT,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FAMILY CALENDAR EVENTS TABLE
CREATE TABLE public.schedule_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES public.households(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_time TEXT NOT NULL,
  member_name TEXT NOT NULL,
  assigned_driver TEXT NOT NULL,
  is_conflict BOOLEAN DEFAULT false,
  approval_pending BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. MEDICATIONS & IMMUNIZATIONS TABLE
CREATE TABLE public.medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES public.households(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL,
  title TEXT NOT NULL,
  dosage TEXT NOT NULL,
  schedule_time TEXT NOT NULL,
  is_taken_today BOOLEAN DEFAULT false,
  last_taken_at TIMESTAMPTZ
);

-- 6. VAULT MEMORIES ALBUM TABLE
CREATE TABLE public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES public.households(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  photo_url TEXT NOT NULL,
  event_date DATE NOT NULL,
  hearts_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. SHARED WALLET LEDGER TABLE
CREATE TABLE public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES public.households(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  receiver_name TEXT NOT NULL,
  coins INT NOT NULL,
  fiat_usd NUMERIC(10,2) DEFAULT 0.00,
  wallet_type TEXT CHECK (wallet_type IN ('parent_main', 'grandparent_bonus')) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'confirmed', 'cashed_out')) DEFAULT 'pending',
  receipt_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

-- Allow members to read only their own household's data
CREATE POLICY "Household Isolation Policy" ON public.quests
  FOR ALL TO authenticated
  USING (household_id = (SELECT household_id FROM public.profiles WHERE id = auth.uid()));`}
          </pre>
        </div>
      )}

      {/* TAB 3: EDGE FUNCTIONS & STORAGE */}
      {activeTab === 'functions' && (
        <div className="p-4 rounded-3xl border shadow-sm space-y-4 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 text-xs">
          <div className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Server size={16} className="text-emerald-500" />
              <span>Supabase Edge Functions (Deno Runtime) & S3 Storage Buckets</span>
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-slate-950 text-slate-200 font-mono text-[11px] border border-slate-800">
              <div className="text-emerald-400 font-bold mb-1">// 1. Edge Function: parse-school-flyer (Deno + Gemini AI)</div>
              <pre className="text-slate-300 overflow-x-auto whitespace-pre leading-relaxed">
{`import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenAI } from "https://esm.sh/@google/genai";

serve(async (req) => {
  const { imageBase64 } = await req.json();
  const ai = new GoogleGenAI({ apiKey: Deno.env.get("GEMINI_API_KEY") });
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
      "Extract school flyer event title, date, time, and assigned driver."
    ]
  });

  return new Response(JSON.stringify({ result: response.text }), {
    headers: { "Content-Type": "application/json" }
  });
});`}
              </pre>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 text-slate-200 font-mono text-[11px] border border-slate-800">
              <div className="text-emerald-400 font-bold mb-1">// 2. Storage Buckets & Access Rules</div>
              <pre className="text-slate-300 overflow-x-auto whitespace-pre leading-relaxed">
{`-- Create Storage Buckets
INSERT INTO storage.buckets (id, name, public) VALUES
  ('chore-proofs', 'chore-proofs', true),
  ('family-memories', 'family-memories', true);

-- Bucket RLS Policies
CREATE POLICY "Allow authenticated household uploads" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('chore-proofs', 'family-memories'));`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CRON JOBS */}
      {activeTab === 'cron' && (
        <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 text-xs">
          <div className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <RefreshCw size={16} className="text-emerald-500" />
            <span>Supabase pg_cron & Scheduled Background Jobs</span>
          </div>

          <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-[11px] overflow-x-auto border border-slate-800 leading-relaxed">
{`-- Enable pg_cron Extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Job 1: Reset daily medication tracking every night at 12:00 AM
SELECT cron.schedule(
  'reset-daily-meds',
  '0 0 * * *',
  $$ UPDATE public.medications SET is_taken_today = false; $$
);

-- Job 2: Weekly Allowance Payout & Audit Snapshot (Every Sunday at 8:00 PM)
SELECT cron.schedule(
  'weekly-allowance-payout',
  '0 20 * * 0',
  $$
    UPDATE public.profiles
    SET main_coins = main_coins + 50
    WHERE role = 'kid';
  $$
);`}
          </pre>
        </div>
      )}

      {/* TAB 5: CONNECTION */}
      {activeTab === 'connect' && (
        <div className="p-4 rounded-3xl border shadow-sm space-y-4 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 text-xs">
          <div className="font-bold text-slate-800 dark:text-slate-100 text-sm">
            Configure External Supabase Credentials
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">
                Supabase Project URL (EXPO_PUBLIC_SUPABASE_URL)
              </label>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">
                Supabase Public Anon Key (EXPO_PUBLIC_SUPABASE_ANON_KEY)
              </label>
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-slate-800 dark:text-slate-200"
              />
            </div>

            <button
              onClick={handleConnect}
              className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow active:scale-95 transition"
            >
              Update Supabase Client Connection
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
