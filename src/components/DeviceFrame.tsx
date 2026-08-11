import React from 'react';
import { DeviceFrame as DeviceFrameType, ThemeMode } from '../types/family';

interface DeviceFrameProps {
  frame: DeviceFrameType;
  theme: ThemeMode;
  children: React.ReactNode;
  nav?: React.ReactNode;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ frame, theme, children, nav }) => {
  if (frame === 'web') {
    return (
      <div className={`w-full min-h-[85vh] transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0B0F17] text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
        <div className="max-w-5xl mx-auto p-4 md:p-6 pb-28 relative">
          <div className="min-h-[70vh]">
            {children}
          </div>
          {nav && (
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#131927]/95 border-t border-slate-200 dark:border-slate-800 shadow-2xl">
              <div className="max-w-5xl mx-auto px-4">
                {nav}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const isIphone = frame === 'iphone16';
  const isPixel = frame === 'pixel9';
  const isIpad = frame === 'ipad';

  let containerStyle = 'max-w-[440px] h-[88vh] max-h-[900px] border-[10px] rounded-[48px]';
  if (isIpad) {
    containerStyle = 'max-w-[820px] h-[86vh] max-h-[920px] border-[14px] rounded-[36px]';
  }

  return (
    <div className="flex justify-center items-center py-4 w-full overflow-hidden select-none">
      <div
        className={`relative w-full flex flex-col shadow-2xl transition-colors duration-300 overflow-hidden ${containerStyle} ${
          theme === 'dark'
            ? 'bg-[#0B0F17] text-slate-100 border-slate-800 ring-1 ring-slate-700/50'
            : 'bg-slate-50 text-slate-900 border-slate-300 ring-1 ring-slate-200'
        }`}
      >
        {/* Device Top Hardware Cutout / Notch */}
        {isIphone && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 w-28 h-5 bg-black rounded-full flex items-center justify-between px-2 shadow-sm pointer-events-none">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 ring-1 ring-slate-800"></span>
            <span className="w-2 h-2 rounded-full bg-blue-900/40"></span>
          </div>
        )}

        {isPixel && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 w-4 h-4 bg-black rounded-full ring-2 ring-slate-800 pointer-events-none"></div>
        )}

        {/* Scrollable View Content Canvas */}
        <div className={`flex-1 overflow-y-auto hide-scrollbar relative pt-7 pb-4 ${isIpad ? 'px-6' : 'px-3'}`}>
          {children}
        </div>

        {/* Fixed Pinned Bottom Navigation */}
        {nav && (
          <div className="relative z-40 w-full shrink-0">
            {nav}
          </div>
        )}

        {/* iOS Bottom Indicator Handle */}
        {isIphone && (
          <div className="w-full bg-white/95 dark:bg-[#131927]/95 flex justify-center pb-1 pt-0.5 shrink-0 border-t border-slate-100 dark:border-slate-800/50">
            <div className="w-32 h-1 bg-slate-400/50 rounded-full"></div>
          </div>
        )}
      </div>
    </div>
  );
};
