import React from 'react';
import { LayoutDashboard, CheckSquare, Calendar, MessageSquare, ShoppingBag, ShieldCheck } from 'lucide-react';
import { ActiveAppTab, ThemeMode } from '../types/family';

interface NavigationProps {
  theme: ThemeMode;
  activeTab: ActiveAppTab;
  onSwitchTab: (tab: ActiveAppTab) => void;
  hasPendingReviews?: boolean;
  hasScheduleConflicts?: boolean;
  role?: string;
}

export const Navigation: React.FC<NavigationProps> = ({
  theme,
  activeTab,
  onSwitchTab,
  hasPendingReviews = false,
  hasScheduleConflicts = false,
  role = 'parent',
}) => {
  let tabs: { id: ActiveAppTab; label: string; icon: React.ReactNode; badge?: boolean; badgeColor?: string }[] = [
    { id: 'hub', label: role === 'kid' ? 'Kid HQ' : role === 'senior' ? 'Senior HQ' : 'Family Hub', icon: <LayoutDashboard size={18} /> },
    { id: 'quests', label: 'Quests', icon: <CheckSquare size={18} />, badge: hasPendingReviews && role === 'parent', badgeColor: 'bg-amber-500' },
    { id: 'schedule', label: 'Schedule', icon: <Calendar size={18} />, badge: hasScheduleConflicts && role === 'parent', badgeColor: 'bg-rose-500' },
    { id: 'chat', label: 'Chat', icon: <MessageSquare size={18} /> },
    { id: 'store', label: role === 'kid' ? 'Rewards' : 'Perks', icon: <ShoppingBag size={18} /> },
    { id: 'vault', label: role === 'senior' ? 'Care Vault' : 'Vault', icon: <ShieldCheck size={18} /> },
  ];

  // Kids don't need adult Vault HQ (Legal docs, finances, health records)
  if (role === 'kid') {
    tabs = tabs.filter((t) => t.id !== 'vault');
  }

  return (
    <nav className="w-full backdrop-blur-md transition-colors duration-200 border-t bg-white/95 dark:bg-[#131927]/95 border-slate-200 dark:border-slate-800 px-1.5 py-2 flex justify-around items-center shrink-0">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onSwitchTab(tab.id)}
            className={`flex flex-col items-center py-1 px-2 rounded-2xl text-[10px] transition-all active:scale-95 relative ${
              isActive
                ? 'text-brand-purple font-extrabold scale-105'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <div className="mb-0.5">{tab.icon}</div>
            <span>{tab.label}</span>

            {tab.badge && (
              <span className={`absolute top-1 right-2 w-2 h-2 rounded-full ${tab.badgeColor || 'bg-amber-500'} animate-pulse`}></span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
