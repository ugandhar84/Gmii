import React, { useState, useEffect } from 'react';
import { Bell, ChevronDown, Smartphone, Server, Code, Monitor, Tablet, Globe } from 'lucide-react';
import { FamilyMember, ThemeMode, DeviceFrame, ActiveSystemTab } from '../types/family';
import { ThemeToggle } from './ThemeToggle';
import { RenderAvatar } from './common/RenderAvatar';
import { getLocalTimezoneInfo } from '../utils/timezoneEngine';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeProfile: FamilyMember;
  onOpenProfileSwitcher: () => void;
  onOpenNudgeCenter: () => void;
  deviceFrame: DeviceFrame;
  onChangeDeviceFrame: (frame: DeviceFrame) => void;
  systemTab: ActiveSystemTab;
  onChangeSystemTab: (tab: ActiveSystemTab) => void;
  hasNudges?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  activeProfile,
  onOpenProfileSwitcher,
  onOpenNudgeCenter,
  deviceFrame,
  onChangeDeviceFrame,
  systemTab,
  onChangeSystemTab,
  hasNudges = true,
}) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      setTimeStr(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  const getRoleBadge = (role: FamilyMember['role']) => {
    if (role === 'parent') {
      return { text: 'PARENT MODE', color: 'text-emerald-500 dark:text-emerald-400' };
    }
    if (role === 'kid') {
      return { text: 'KID HQ', color: 'text-amber-500 dark:text-amber-400' };
    }
    return { text: 'SENIOR CAREGIVER', color: 'text-purple-500 dark:text-purple-300' };
  };

  const badgeInfo = getRoleBadge(activeProfile.role);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md transition-colors duration-200 border-b bg-white/90 dark:bg-[#131927]/95 border-slate-200 dark:border-slate-800 shadow-sm px-3 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        
        {/* Left Brand & Clock */}
        <div className="flex items-center space-x-2">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-slate-800 dark:text-slate-100 tracking-tight">
                {timeStr || '09:41 AM'}
              </span>
              <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                <Globe size={10} className="text-emerald-500" />
                {getLocalTimezoneInfo().offsetString}
              </span>
            </div>
            <span className="text-[9px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-500/20 px-2 py-0.5 rounded-full border border-purple-300 dark:border-purple-500/30 uppercase tracking-wider flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              CUBE OS
            </span>
          </div>

          {/* Main Mode Switcher Tabs (App, Supabase, Expo Code) */}
          <div className="hidden sm:flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold ml-2">
            <button
              onClick={() => onChangeSystemTab('app')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                systemTab === 'app'
                  ? 'bg-brand-purple text-white shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Smartphone size={13} />
              <span>Native App</span>
            </button>
            <button
              onClick={() => onChangeSystemTab('supabase')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                systemTab === 'supabase'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Server size={13} />
              <span>Supabase Backend</span>
            </button>
            <button
              onClick={() => onChangeSystemTab('expo_code')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                systemTab === 'expo_code'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Code size={13} />
              <span>Expo SDK 54 Code</span>
            </button>
          </div>
        </div>

        {/* Center Device Frame Selectors (Visible on desktop) */}
        {systemTab === 'app' && (
          <div className="hidden md:flex items-center space-x-1 bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] font-bold">
            <button
              onClick={() => onChangeDeviceFrame('iphone16')}
              className={`p-1.5 rounded-lg flex items-center gap-1 ${
                deviceFrame === 'iphone16' ? 'bg-white dark:bg-slate-800 text-brand-purple shadow' : 'text-slate-500'
              }`}
              title="iPhone 16 Pro View"
            >
              <Smartphone size={14} /> iPhone 16
            </button>
            <button
              onClick={() => onChangeDeviceFrame('pixel9')}
              className={`p-1.5 rounded-lg flex items-center gap-1 ${
                deviceFrame === 'pixel9' ? 'bg-white dark:bg-slate-800 text-brand-purple shadow' : 'text-slate-500'
              }`}
              title="Google Pixel 9 Pro View"
            >
              <Smartphone size={14} /> Pixel 9
            </button>
            <button
              onClick={() => onChangeDeviceFrame('ipad')}
              className={`p-1.5 rounded-lg flex items-center gap-1 ${
                deviceFrame === 'ipad' ? 'bg-white dark:bg-slate-800 text-brand-purple shadow' : 'text-slate-500'
              }`}
              title="iPad / Tablet View"
            >
              <Tablet size={14} /> iPad
            </button>
            <button
              onClick={() => onChangeDeviceFrame('web')}
              className={`p-1.5 rounded-lg flex items-center gap-1 ${
                deviceFrame === 'web' ? 'bg-white dark:bg-slate-800 text-brand-purple shadow' : 'text-slate-500'
              }`}
              title="Fullscreen Responsive View"
            >
              <Monitor size={14} /> Full Web
            </button>
          </div>
        )}

        {/* Right User Profile Switcher Button & Theme Toggle */}
        <div className="flex items-center space-x-2">
          {/* Light / Dark Theme Toggle */}
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} compact />

          {/* ACTIVE PROFILE BUTTON */}
          <button
            onClick={onOpenProfileSwitcher}
            className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/90 dark:hover:bg-slate-800 transition px-2.5 py-1.5 rounded-2xl border border-slate-300 dark:border-slate-700 shadow-sm active:scale-95"
          >
            <RenderAvatar
              avatar={activeProfile.avatar}
              name={activeProfile.name}
              sizeClass="w-6 h-6 ring-2 ring-purple-500"
            />
            <div className="flex flex-col text-left">
              <span className="text-xs font-black text-slate-800 dark:text-slate-100 max-w-[90px] truncate leading-tight">
                {activeProfile.name}
              </span>
              <span className={`text-[9px] font-extrabold ${badgeInfo.color} leading-none mt-0.5`}>
                {badgeInfo.text}
              </span>
            </div>
            <ChevronDown size={14} className="text-slate-400 ml-0.5" />
          </button>

          {/* Nudge Center Button */}
          <button
            onClick={onOpenNudgeCenter}
            className="relative p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 active:scale-95 transition border border-slate-300 dark:border-slate-800 shadow-sm"
            title="Instant Family Nudge Center"
          >
            <Bell size={16} />
            {hasNudges && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-950 animate-pulse"></span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
