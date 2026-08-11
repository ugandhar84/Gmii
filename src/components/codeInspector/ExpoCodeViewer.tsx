import React, { useState } from 'react';
import { Code, FileText, Smartphone, Copy, Check } from 'lucide-react';
import { ThemeMode } from '../../types/family';

interface ExpoCodeViewerProps {
  theme: ThemeMode;
}

const EXPO_FILES = [
  {
    path: 'app.json',
    language: 'json',
    description: 'Expo SDK 54 configuration with New Architecture enabled, typed routes, and splash configuration.',
    content: `{
  "expo": {
    "name": "Family Cube OS",
    "slug": "family-cube-os",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "experiments": {
      "typedRoutes": true
    },
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#0B0F17"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.familycube.os",
      "infoPlist": {
        "NSCameraUsageDescription": "Allows capturing photo proof of completed household chores.",
        "NSLocationWhenInUseUsageDescription": "Enables GPS safety radar zones for family members."
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#0B0F17"
      },
      "package": "com.familycube.os"
    },
    "plugins": [
      "expo-router",
      "expo-secure-store",
      "expo-camera",
      "expo-haptics",
      "expo-notifications"
    ]
  }
}`
  },
  {
    path: 'src/app/_layout.tsx',
    language: 'tsx',
    description: 'Expo Router v4 Root Layout with ThemeProvider and Supabase Auth State Provider.',
    content: `import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeProvider, DarkTheme, DefaultTheme } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { SupabaseAuthProvider } from '../providers/SupabaseAuthProvider';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <SupabaseAuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal/add-quest" options={{ presentation: 'modal' }} />
          <Stack.Screen name="modal/photo-proof" options={{ presentation: 'transparentModal' }} />
        </Stack>
      </ThemeProvider>
    </SupabaseAuthProvider>
  );
}`
  },
  {
    path: 'src/hooks/useSupabaseAuth.ts',
    language: 'ts',
    description: 'Custom React hook for Supabase Authentication using expo-secure-store for native token storage.',
    content: `import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export function useSupabaseAuth() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { session, user: session?.user ?? null, loading };
}`
  }
];

export const ExpoCodeViewer: React.FC<ExpoCodeViewerProps> = ({ theme }) => {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeFile = EXPO_FILES[selectedFileIdx];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto p-4 text-slate-900 dark:text-slate-100">
      <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-2">
          <Smartphone size={22} className="text-indigo-500" />
          <div>
            <h2 className="text-lg font-black tracking-tight">Expo SDK 54 Production Architecture</h2>
            <p className="text-xs text-slate-500">React Native 0.76+ New Architecture, Expo Router v4 & Supabase SDK Integration</p>
          </div>
        </div>

        <button
          onClick={handleCopy}
          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5 border border-slate-300 dark:border-slate-700 transition active:scale-95"
        >
          {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy File'}</span>
        </button>
      </div>

      {/* File Navigation Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-bold overflow-x-auto hide-scrollbar">
        {EXPO_FILES.map((file, idx) => (
          <button
            key={file.path}
            onClick={() => setSelectedFileIdx(idx)}
            className={`px-3 py-1.5 rounded-xl transition whitespace-nowrap flex items-center gap-1.5 ${
              selectedFileIdx === idx
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FileText size={13} />
            <span>{file.path}</span>
          </button>
        ))}
      </div>

      <div className="p-4 rounded-3xl border shadow-sm space-y-3 bg-white dark:bg-[#131927] border-slate-200 dark:border-slate-800 text-xs">
        <div className="text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          {activeFile.description}
        </div>

        <pre className="p-4 rounded-2xl bg-slate-950 text-indigo-300 font-mono text-[11px] overflow-x-auto border border-slate-800 leading-relaxed max-h-[500px]">
          <code>{activeFile.content}</code>
        </pre>
      </div>
    </div>
  );
};
