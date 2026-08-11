import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Hash,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Mic,
  MapPin,
  CheckCheck,
  Play,
  Pause,
  X,
  Smile,
  CornerUpLeft,
  Check,
  AlertCircle,
  MoreVertical,
  Edit2,
  Trash2,
  Copy,
  Reply,
  Globe
} from 'lucide-react';
import { ChatMessage, FamilyMember, ThemeMode, ChatAttachment } from '../../types/family';
import { familyStore } from '../../services/supabaseService';
import { formatLocalTime, getLocalTimezoneInfo } from '../../utils/timezoneEngine';

interface ChatViewProps {
  theme: ThemeMode;
  currentProfile: FamilyMember;
  activeChannel: string;
  messages: Record<string, ChatMessage[]>;
  onSetChannel: (channel: string) => void;
  onSendMessage: (channel: string, sender: string, text: string) => void;
}

// Member metadata lookup for avatars, role badges, and emojis in group chat
interface MemberMeta {
  avatar: string;
  emoji: string;
  role: string;
  badgeBg: string;
  colorClass: string;
}

const MEMBER_META: Record<string, MemberMeta> = {
  'Priya (Mom)': {
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    emoji: '👩‍💼',
    role: 'Mom',
    badgeBg: 'bg-pink-100 dark:bg-pink-950/80 text-pink-700 dark:text-pink-300 border-pink-300 dark:border-pink-800',
    colorClass: 'text-pink-600 dark:text-pink-400'
  },
  'Alex (Dad)': {
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    emoji: '👨‍💻',
    role: 'Dad',
    badgeBg: 'bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800',
    colorClass: 'text-sky-600 dark:text-sky-400'
  },
  'Leo': {
    avatar: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=120&q=80',
    emoji: '👦',
    role: 'Kid (10)',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    colorClass: 'text-emerald-600 dark:text-emerald-400'
  },
  'Maya': {
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
    emoji: '👧',
    role: 'Kid (8)',
    badgeBg: 'bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800',
    colorClass: 'text-purple-600 dark:text-purple-400'
  },
  'Sam': {
    avatar: 'https://images.unsplash.com/photo-1595454223600-91fb260021bc?auto=format&fit=crop&w=120&q=80',
    emoji: '👶',
    role: 'Kid (5)',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    colorClass: 'text-amber-600 dark:text-amber-400'
  },
  'Grandma Mary': {
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
    emoji: '👵',
    role: 'Grandma',
    badgeBg: 'bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 border-teal-300 dark:border-teal-800',
    colorClass: 'text-teal-600 dark:text-teal-400'
  },
  'Grandpa Bob': {
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80',
    emoji: '👴',
    role: 'Grandpa',
    badgeBg: 'bg-orange-100 dark:bg-orange-950/80 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-800',
    colorClass: 'text-orange-600 dark:text-orange-400'
  },
  'AI Assistant': {
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80',
    emoji: '🤖',
    role: 'Family AI',
    badgeBg: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800',
    colorClass: 'text-indigo-600 dark:text-indigo-400'
  }
};

export const ChatView: React.FC<ChatViewProps> = ({
  theme,
  currentProfile,
  activeChannel,
  messages,
  onSetChannel,
}) => {
  const [inputText, setInputText] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showMentionMenu, setShowMentionMenu] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Edit Message State
  const [editingMsg, setEditingMsg] = useState<ChatMessage | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);

  // Active Context Menu for Long Press / Tap Action Sheet
  const [activeMenuMsg, setActiveMenuMsg] = useState<ChatMessage | null>(null);

  // Touch Swipe to Reply State per message
  const [swipingMsgId, setSwipingMsgId] = useState<string | null>(null);
  const [swipeOffset, setSwipeOffset] = useState<number>(0);
  const touchStartXRef = useRef<number>(0);
  const longPressTimerRef = useRef<any>(null);

  // Voice Note Recording Simulator State
  const [isRecording, setIsRecording] = useState(false);
  const [recordSecs, setRecordSecs] = useState(0);

  // Voice Note Audio Playing State
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioSpeed, setAudioSpeed] = useState<'1x' | '1.5x' | '2x'>('1x');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const channelMsgs = messages[activeChannel] || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMsgs.length]);

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const imgAtt: ChatAttachment = {
          id: 'att_img_' + Date.now(),
          type: 'image',
          url: dataUrl,
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        };
        familyStore.sendMessage(
          activeChannel,
          currentProfile.name,
          `📷 Shared photo attachment: ${file.name}`,
          [imgAtt],
          undefined,
          replyTarget ? { id: replyTarget.id, sender: replyTarget.sender, text: replyTarget.text } : undefined
        );
        setReplyTarget(null);
        setShowAttachMenu(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileAtt: ChatAttachment = {
        id: 'att_file_' + Date.now(),
        type: 'file',
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      };
      familyStore.sendMessage(
        activeChannel,
        currentProfile.name,
        `📄 Shared document: ${file.name}`,
        [fileAtt],
        undefined,
        replyTarget ? { id: replyTarget.id, sender: replyTarget.sender, text: replyTarget.text } : undefined
      );
      setReplyTarget(null);
      setShowAttachMenu(false);
    }
  };

  // Voice recording timer
  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordSecs((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordSecs(0);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  const familyMembersList = [
    { name: 'Priya (Mom)', role: 'Mom' },
    { name: 'Alex (Dad)', role: 'Dad' },
    { name: 'Leo', role: 'Kid (10)' },
    { name: 'Maya', role: 'Kid (8)' },
    { name: 'Sam', role: 'Kid (5)' },
    { name: 'Grandma Mary', role: 'Senior' },
    { name: 'Grandpa Bob', role: 'Senior' },
    { name: 'AI Assistant', role: 'Bot' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputText(val);

    const lastAtPos = val.lastIndexOf('@');
    if (lastAtPos !== -1 && (lastAtPos === 0 || val[lastAtPos - 1] === ' ')) {
      const query = val.slice(lastAtPos + 1).toLowerCase();
      setMentionFilter(query);
      setShowMentionMenu(true);
    } else {
      setShowMentionMenu(false);
    }
  };

  const selectMention = (memberName: string) => {
    const lastAtPos = inputText.lastIndexOf('@');
    if (lastAtPos !== -1) {
      const newText = inputText.slice(0, lastAtPos) + `@${memberName} `;
      setInputText(newText);
    } else {
      setInputText(inputText + `@${memberName} `);
    }
    setShowMentionMenu(false);
  };

  const handleSend = () => {
    if (!inputText.trim() && !isRecording) return;

    if (editingMsg) {
      // Execute Edit
      familyStore.editMessage(activeChannel, editingMsg.id, inputText.trim());
      setEditingMsg(null);
      setInputText('');
      return;
    }

    if (isRecording) {
      // Send Voice Note attachment
      const durStr = `0:${recordSecs < 10 ? '0' + recordSecs : recordSecs}`;
      const voiceAtt: ChatAttachment = {
        id: 'att_voice_' + Date.now(),
        type: 'audio',
        duration: durStr,
        name: `Voice note (${durStr})`
      };
      familyStore.sendMessage(
        activeChannel,
        currentProfile.name,
        '🎙️ Voice Message',
        [voiceAtt],
        undefined,
        replyTarget ? { id: replyTarget.id, sender: replyTarget.sender, text: replyTarget.text } : undefined
      );
      setIsRecording(false);
      setReplyTarget(null);
      return;
    }

    familyStore.sendMessage(
      activeChannel,
      currentProfile.name,
      inputText.trim(),
      undefined,
      undefined,
      replyTarget ? { id: replyTarget.id, sender: replyTarget.sender, text: replyTarget.text } : undefined
    );

    setInputText('');
    setReplyTarget(null);
    setShowAttachMenu(false);
  };

  const startEditMessage = (m: ChatMessage) => {
    setEditingMsg(m);
    setInputText(m.text);
    setActiveMenuMsg(null);
  };

  const cancelEdit = () => {
    setEditingMsg(null);
    setInputText('');
  };

  const handleDeleteMessage = (m: ChatMessage) => {
    if (confirm('Delete this message for everyone?')) {
      familyStore.deleteMessage(activeChannel, m.id);
      setActiveMenuMsg(null);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setActiveMenuMsg(null);
  };

  const handleSendAttachment = (type: 'image' | 'file' | 'location') => {
    setShowAttachMenu(false);

    if (type === 'image') {
      if (imageInputRef.current) {
        imageInputRef.current.click();
      } else {
        const imgAtt: ChatAttachment = {
          id: 'att_img_' + Date.now(),
          type: 'image',
          url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
          name: 'Patio_Chore_Proof.jpg',
          size: '1.2 MB'
        };
        familyStore.sendMessage(
          activeChannel,
          currentProfile.name,
          '📷 Shared photo attachment',
          [imgAtt],
          undefined,
          replyTarget ? { id: replyTarget.id, sender: replyTarget.sender, text: replyTarget.text } : undefined
        );
      }
    } else if (type === 'file') {
      if (docInputRef.current) {
        docInputRef.current.click();
      } else {
        const fileAtt: ChatAttachment = {
          id: 'att_file_' + Date.now(),
          type: 'file',
          name: 'Oak_School_Permission_Form_2026.pdf',
          size: '2.4 MB'
        };
        familyStore.sendMessage(
          activeChannel,
          currentProfile.name,
          '📄 Shared document: Oak_School_Permission_Form_2026.pdf',
          [fileAtt],
          undefined,
          replyTarget ? { id: replyTarget.id, sender: replyTarget.sender, text: replyTarget.text } : undefined
        );
      }
    } else if (type === 'location') {
      const locAtt: ChatAttachment = {
        id: 'att_loc_' + Date.now(),
        type: 'location',
        address: 'Prosper Community Field (Soccer Field 3)',
        lat: 33.2361,
        lng: -96.7832
      };
      familyStore.sendMessage(
        activeChannel,
        currentProfile.name,
        '📍 Shared live GPS location pin',
        [locAtt],
        undefined,
        replyTarget ? { id: replyTarget.id, sender: replyTarget.sender, text: replyTarget.text } : undefined
      );
    }

    setReplyTarget(null);
  };

  // Touch Swipe Handlers for Swipe to Reply (Scoped strictly to individual message bubble)
  const handleTouchStart = (e: React.TouchEvent, m: ChatMessage) => {
    e.stopPropagation();
    touchStartXRef.current = e.touches[0].clientX;
    setSwipingMsgId(m.id);
    setSwipeOffset(0);

    // Long press detection (~450ms)
    longPressTimerRef.current = setTimeout(() => {
      setActiveMenuMsg(m);
    }, 450);
  };

  const handleTouchMove = (e: React.TouchEvent, m: ChatMessage) => {
    if (swipingMsgId !== m.id) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStartXRef.current;

    // Cancel long press if user is dragging/swiping
    if (Math.abs(diff) > 10 && longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }

    if (diff > 0 && diff < 80) {
      setSwipeOffset(diff);
    }
  };

  const handleTouchEnd = (m: ChatMessage) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }

    if (swipingMsgId === m.id && swipeOffset > 45) {
      setReplyTarget(m);
    }
    setSwipeOffset(0);
    setSwipingMsgId(null);
  };

  const getChannelLabel = (key: string) => {
    if (key === 'all') return '#all-family';
    if (key === 'parents') return '🔒 #parents';
    if (key === 'seniors') return '👵 #seniors';
    if (key === 'm3') return '💬 Leo';
    if (key === 'm4') return '💬 Maya';
    if (key === 'm5') return '💬 Sam';
    return `#${key}`;
  };

  const renderFormattedText = (rawText: string) => {
    if (!rawText) return null;

    const lines = rawText.split('\n');

    return (
      <div className="space-y-0.5">
        {lines.map((line, lineIdx) => {
          let text = line;
          let isBullet = false;

          if (text.trim().startsWith('* ') || text.trim().startsWith('- ')) {
            isBullet = true;
            text = text.trim().replace(/^[\*\-]\s+/, '');
          }

          const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|@[A-Za-z0-9\s()]+)/g);

          const parsedLine = tokens.map((token, tIdx) => {
            if (!token) return null;

            if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
              return (
                <strong key={tIdx} className="font-extrabold text-[#0f172a] dark:text-white">
                  {token.slice(2, -2)}
                </strong>
              );
            }

            if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
              return (
                <strong key={tIdx} className="font-bold text-[#0f172a] dark:text-white">
                  {token.slice(1, -1)}
                </strong>
              );
            }

            if (token.startsWith('@')) {
              return (
                <span key={tIdx} className="font-extrabold text-[#0284c7] dark:text-[#38bdf8] hover:underline cursor-pointer">
                  {token}
                </span>
              );
            }

            return <span key={tIdx}>{token}</span>;
          });

          if (isBullet) {
            return (
              <div key={lineIdx} className="flex items-start gap-1.5 pl-0.5">
                <span className="text-[#00a884] font-black text-[10px] select-none">•</span>
                <div className="flex-1">{parsedLine}</div>
              </div>
            );
          }

          return <div key={lineIdx}>{parsedLine}</div>;
        })}
      </div>
    );
  };

  const scrollToAndHighlightMsg = (msgId: string) => {
    const el = document.getElementById(`chat-msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(msgId);
      setTimeout(() => {
        setHighlightedMsgId(null);
      }, 2200);
    }
  };

  return (
    <div className="space-y-3 text-slate-900 dark:text-slate-100 pb-20 select-none">
      
      {/* Family Hub Channel Switcher Tabs */}
      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar p-1.5 rounded-2xl text-[11px] font-bold bg-slate-200/80 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 shadow-sm">
        {[
          { key: 'all', label: '👨‍👩‍👧‍👦 #all-family' },
          { key: 'parents', label: '🔒 #parents' },
          { key: 'seniors', label: '👵 #seniors' },
          { key: 'm3', label: '👦 Leo' },
          { key: 'm4', label: '👧 Maya' },
          { key: 'm5', label: '👶 Sam' },
        ].map((ch) => (
          <button
            key={ch.key}
            onClick={() => onSetChannel(ch.key)}
            className={`py-1.5 px-3 rounded-xl whitespace-nowrap transition-all ${
              activeChannel === ch.key
                ? 'bg-purple-600 text-white shadow-md font-extrabold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {ch.label}
          </button>
        ))}
      </div>

      {/* Header bar with Local Timezone Info */}
      <div className="flex items-center justify-between px-2 text-xs">
        <span className="font-black text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
          <Hash size={14} />
          <span>Family Connect Hub: {getChannelLabel(activeChannel)}</span>
        </span>
        <span className="text-[10px] bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
          <Globe size={11} className="text-purple-500" />
          <span>{getLocalTimezoneInfo().displayName}</span>
        </span>
      </div>

      {/* Family Chat Canvas Wallpaper Container */}
      <div className="rounded-3xl h-[470px] max-h-[64vh] flex flex-col bg-slate-100/90 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-800 shadow-inner relative transition-colors duration-300 overflow-hidden">
        
        {/* Subtle Ambient Dots Pattern Overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#6366f1_1px,transparent_1px)] dark:bg-[radial-gradient(#818cf8_1px,transparent_1px)] [background-size:20px_20px]"></div>

        {/* Scrollable Message List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3.5 hide-scrollbar relative">
          {channelMsgs.length === 0 ? (
            <div className="text-center text-slate-500 dark:text-slate-400 text-xs py-16 space-y-2 relative z-10">
              <div className="text-4xl">💬</div>
              <div className="font-bold">No messages in {getChannelLabel(activeChannel)} yet.</div>
              <p className="text-[10px] text-slate-400">
                Send a text, voice note, photo, or assign a driver request!
              </p>
            </div>
          ) : (
            channelMsgs.map((m) => {
              const isMe = m.sender.toLowerCase().trim() === currentProfile.name.toLowerCase().trim();
              const senderMeta = MEMBER_META[m.sender] || {
                avatar: currentProfile.avatar,
                emoji: '💬',
                role: 'Member',
                badgeBg: 'bg-slate-100 text-slate-700 border-slate-300',
                colorClass: 'text-purple-600 dark:text-purple-400'
              };
              const isSwipingThis = swipingMsgId === m.id;

              return (
                <div
                  key={m.id}
                  id={`chat-msg-${m.id}`}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setActiveMenuMsg(m);
                  }}
                  className="relative z-10"
                >
                  {/* Group Chat Bubble Layout with Member Avatar & Emoji Identification */}
                  <div className={`flex items-start gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                    
                    {/* Received Message Avatar on Left */}
                    {!isMe && (
                      <div className="relative shrink-0 mt-0.5" title={`${m.sender} (${senderMeta.role})`}>
                        <img
                          src={senderMeta.avatar}
                          alt={m.sender}
                          className="w-8 h-8 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-sm"
                        />
                        <span className="absolute -bottom-1 -right-1 text-[11px] bg-white dark:bg-slate-900 rounded-full shadow px-0.5 leading-none">
                          {senderMeta.emoji}
                        </span>
                      </div>
                    )}

                    {/* Message Bubble Container - Custom Theme Colors */}
                    <div
                      onTouchStart={(e) => handleTouchStart(e, m)}
                      onTouchMove={(e) => handleTouchMove(e, m)}
                      onTouchEnd={() => handleTouchEnd(m)}
                      style={{
                        transform: isSwipingThis ? `translateX(${swipeOffset}px)` : 'translateX(0px)',
                        transition: isSwipingThis ? 'none' : 'transform 0.2s ease-out',
                        touchAction: 'pan-y'
                      }}
                      className={`group relative p-3 space-y-1 shadow-sm w-fit max-w-[85%] sm:max-w-[78%] transition-all ${
                        highlightedMsgId === m.id
                          ? 'ring-4 ring-amber-400 dark:ring-amber-400 bg-amber-100 dark:bg-purple-900 scale-105 z-30 shadow-lg'
                          : isMe
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl rounded-tr-xs shadow-md border border-purple-400/30'
                          : 'bg-white dark:bg-[#1e293b] text-slate-900 dark:text-slate-100 rounded-2xl rounded-tl-xs border border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {/* Swipe Indicator Icon */}
                      {isSwipingThis && swipeOffset > 15 && (
                        <div className="absolute -left-7 top-3 text-purple-600 dark:text-purple-400 animate-bounce">
                          <CornerUpLeft size={18} />
                        </div>
                      )}

                      {/* Header with Member Emoji & Role Badge for Received Messages */}
                      {!isMe && (
                        <div className="flex items-center gap-1.5 pb-0.5">
                          <span className="text-xs font-black flex items-center gap-1">
                            <span className="text-sm">{senderMeta.emoji}</span>
                            <span className={senderMeta.colorClass}>{m.sender}</span>
                          </span>
                          <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-md border ${senderMeta.badgeBg}`}>
                            {senderMeta.role}
                          </span>
                        </div>
                      )}

                      {/* Quoted Reply Target Block (Clickable) */}
                      {m.replyTo && (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            if (m.replyTo?.id) {
                              scrollToAndHighlightMsg(m.replyTo.id);
                            }
                          }}
                          className={`p-2 rounded-xl text-[11px] space-y-0.5 cursor-pointer transition active:scale-[0.98] ${
                            isMe
                              ? 'bg-black/20 border-l-4 border-amber-300 text-purple-100 hover:bg-black/30'
                              : 'bg-slate-100 dark:bg-slate-800/90 border-l-4 border-purple-500 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                          title="Click to jump to quoted message"
                        >
                          <span className={`font-bold text-[10px] flex items-center justify-between ${isMe ? 'text-amber-200' : 'text-purple-600 dark:text-purple-300'}`}>
                            <span>{m.replyTo.sender}</span>
                            <span className="text-[9px] font-extrabold bg-purple-500/20 px-1.5 py-0.5 rounded">
                              Jump ↵
                            </span>
                          </span>
                          <p className="line-clamp-1 italic">{m.replyTo.text}</p>
                        </div>
                      )}

                      {/* Message Body Text */}
                      <div className={`text-xs leading-relaxed font-medium break-words pr-1 ${isMe ? 'text-white' : ''}`}>
                        {renderFormattedText(m.text)}
                      </div>

                      {/* INTERACTIVE RIDE REQUEST CARD */}
                      {m.rideRequest && (
                        <div className="p-3 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/40 space-y-2 mt-2 text-xs">
                          <div className="flex items-center justify-between border-b border-amber-500/30 pb-1.5">
                            <span className="font-black text-amber-800 dark:text-amber-200 flex items-center gap-1.5 text-xs">
                              🚗 Family Ride Assignment Request
                            </span>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                              Ride Logistic
                            </span>
                          </div>

                          <div className="space-y-1 text-[11px] text-slate-800 dark:text-slate-200">
                            <div>
                              <strong>Event:</strong> {m.rideRequest.eventTitle} ({m.rideRequest.time})
                            </div>
                            <div>
                              <strong>Passenger:</strong> {m.rideRequest.passenger}
                            </div>
                            <div>
                              <strong>Requested By:</strong> {m.rideRequest.requestedBy}
                            </div>
                            <div>
                              <strong>Assigned Driver:</strong> <span className="underline font-bold text-amber-700 dark:text-amber-300">{m.rideRequest.assignedDriver}</span>
                            </div>
                          </div>

                          {/* Ride Request Confirmation Actions */}
                          <div className="pt-1">
                            {m.rideRequest.status === 'pending' ? (
                              <div className="space-y-2">
                                <div className="text-[10px] text-amber-700 dark:text-amber-300 font-extrabold animate-pulse flex items-center justify-between">
                                  <span>⏳ Awaiting response from {m.rideRequest.assignedDriver}...</span>
                                  {m.rideRequest.requestedBy === currentProfile.name && (
                                    <button
                                      onClick={() => familyStore.withdrawRideRequest(m.rideRequest!.eventId, currentProfile.name)}
                                      className="text-rose-600 dark:text-rose-400 font-bold hover:underline"
                                    >
                                      Withdraw
                                    </button>
                                  )}
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() =>
                                      familyStore.respondToRideRequest(
                                        m.rideRequest!.eventId,
                                        currentProfile.name,
                                        true
                                      )
                                    }
                                    className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow text-xs flex items-center justify-center gap-1 active:scale-95 transition"
                                  >
                                    <Check size={13} /> Accept Ride
                                  </button>
                                  <button
                                    onClick={() => {
                                      const reason = prompt('Reason for declining ride:', 'Kid playing with system / Schedule conflict');
                                      if (reason !== null) {
                                        familyStore.respondToRideRequest(
                                          m.rideRequest!.eventId,
                                          currentProfile.name,
                                          false,
                                          reason || 'Schedule conflict'
                                        );
                                      }
                                    }}
                                    className="py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-xl text-xs active:scale-95 transition"
                                  >
                                    Decline
                                  </button>
                                </div>
                              </div>
                            ) : m.rideRequest.status === 'confirmed' ? (
                              <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-400 text-emerald-800 dark:text-emerald-200 font-extrabold text-[11px] flex items-center gap-1.5">
                                <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
                                <span>✓ Ride Confirmed by {m.rideRequest.assignedDriver}!</span>
                              </div>
                            ) : m.rideRequest.status === 'withdrawn' ? (
                              <div className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-400 text-slate-700 dark:text-slate-300 font-extrabold text-[11px] flex items-center gap-1.5">
                                <AlertCircle size={14} className="text-slate-500" />
                                <span>🚫 Ride Request Withdrawn.</span>
                              </div>
                            ) : (
                              <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-950/80 border border-rose-400 text-rose-800 dark:text-rose-200 font-extrabold text-[11px] space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <AlertCircle size={14} className="text-rose-600 dark:text-rose-400" />
                                  <span>❌ Ride Declined by {m.rideRequest.declinedBy || m.rideRequest.assignedDriver}</span>
                                </div>
                                {m.rideRequest.declineReason && (
                                  <div className="text-[10px] italic pl-5 text-rose-700 dark:text-rose-300">
                                    Reason: "{m.rideRequest.declineReason}"
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* ATTACHMENTS */}
                      {m.attachments && m.attachments.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {m.attachments.map((att) => {
                            if (att.type === 'image') {
                              return (
                                <div
                                  key={att.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPreviewImage(att.url || null);
                                  }}
                                  className="relative w-56 sm:w-64 h-40 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 cursor-pointer group shadow-sm my-1"
                                >
                                  <img
                                    src={att.url || 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80'}
                                    alt={att.name || 'Photo attachment'}
                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src =
                                        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80';
                                    }}
                                  />
                                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                                    <ImageIcon size={12} />
                                    <span className="truncate max-w-[140px]">{att.name || 'Photo'}</span>
                                  </div>
                                </div>
                              );
                            }

                            if (att.type === 'file') {
                              return (
                                <div
                                  key={att.id}
                                  onClick={() => alert(`Opening Document: ${att.name}`)}
                                  className={`p-2 rounded-2xl border flex items-center gap-2 cursor-pointer hover:bg-black/10 transition ${
                                    isMe ? 'bg-white/10 border-white/20' : 'bg-black/5 dark:bg-black/20 border-slate-200 dark:border-slate-700'
                                  }`}
                                >
                                  <div className="p-2 rounded-xl bg-red-500 text-white">
                                    <FileText size={16} />
                                  </div>
                                  <div className="flex-1 min-w-0 text-left">
                                    <div className="font-bold text-xs truncate">
                                      {att.name}
                                    </div>
                                    <div className={`text-[10px] ${isMe ? 'text-purple-200' : 'text-slate-500 dark:text-slate-400'}`}>
                                      {att.size || 'Document'} • Tap to open
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            if (att.type === 'audio') {
                              const isPlaying = playingAudioId === att.id;
                              return (
                                <div
                                  key={att.id}
                                  className={`p-2.5 rounded-2xl border flex items-center gap-3 ${
                                    isMe ? 'bg-white/15 border-white/30' : 'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800'
                                  }`}
                                >
                                  <button
                                    onClick={() => setPlayingAudioId(isPlaying ? null : att.id)}
                                    className="p-2 rounded-full bg-purple-600 text-white shadow hover:scale-105 transition"
                                  >
                                    {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                                  </button>

                                  <div className="flex-1 space-y-1">
                                    <div className="flex items-center gap-1 h-3 overflow-hidden">
                                      {[40, 70, 30, 90, 100, 60, 80, 40, 90, 50, 80, 60, 30, 70].map((h, idx) => (
                                        <span
                                          key={idx}
                                          className={`w-1 rounded-full transition-all ${
                                            isPlaying
                                              ? 'bg-purple-400 animate-pulse'
                                              : 'bg-purple-300/60 dark:bg-purple-600/60'
                                          }`}
                                          style={{ height: `${h}%` }}
                                        ></span>
                                      ))}
                                    </div>
                                    <div className={`flex items-center justify-between text-[10px] font-bold ${isMe ? 'text-purple-100' : 'text-purple-600 dark:text-purple-300'}`}>
                                      <span>{att.duration || '0:12'}</span>
                                      <span>Family Voice Note</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            if (att.type === 'location') {
                              return (
                                <div
                                  key={att.id}
                                  onClick={() => alert(`Opening GPS Location: ${att.address}`)}
                                  className="p-2 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center gap-2 cursor-pointer hover:bg-blue-100 transition text-xs"
                                >
                                  <div className="p-2 rounded-xl bg-blue-600 text-white">
                                    <MapPin size={16} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-extrabold text-blue-900 dark:text-blue-200 truncate">
                                      📍 GPS Location Pin
                                    </div>
                                    <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate">
                                      {att.address}
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            return null;
                          })}
                        </div>
                      )}

                      {/* Inline Footer: Timestamp, Edited status & Read/Delivered Ticks */}
                      <div className={`flex items-center justify-end gap-1.5 pt-1 text-[9px] font-semibold select-none ${isMe ? 'text-purple-200' : 'text-slate-400 dark:text-slate-500'}`}>
                        {m.edited && (
                          <span className="italic font-bold bg-black/10 dark:bg-white/10 px-1 rounded text-[8px]">
                            edited
                          </span>
                        )}
                        <span>{formatLocalTime(m.timestamp)}</span>
                        {isMe && (
                          <span className="flex items-center text-amber-200" title="Read & Delivered">
                            <CheckCheck size={14} className="stroke-[2.5]" />
                          </span>
                        )}

                        {/* Action Trigger Dot Button */}
                        <button
                          onClick={() => setActiveMenuMsg(m)}
                          className="opacity-0 group-hover:opacity-100 transition p-0.5 hover:text-purple-300 ml-0.5"
                          title="Message options"
                        >
                          <MoreVertical size={12} />
                        </button>
                      </div>

                      {/* Emoji Reactions Pill */}
                      {m.reactions && Object.keys(m.reactions).length > 0 && (
                        <div className="flex gap-1 pt-1 flex-wrap">
                          {Object.entries(m.reactions as Record<string, string[]>).map(([emoji, users]) => (
                            <button
                              key={emoji}
                              onClick={() => familyStore.addReaction(activeChannel, m.id, emoji, currentProfile.name)}
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold border transition ${
                                users.includes(currentProfile.name)
                                  ? 'bg-purple-100 dark:bg-purple-900/80 text-purple-800 dark:text-purple-200 border-purple-400'
                                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                              }`}
                            >
                              {emoji} {users.length}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Sent Message My Avatar on Right */}
                    {isMe && (
                      <div className="relative shrink-0 mt-0.5" title={`You (${senderMeta.role})`}>
                        <img
                          src={senderMeta.avatar}
                          alt={m.sender}
                          className="w-8 h-8 rounded-full object-cover border-2 border-purple-400 dark:border-purple-600 shadow-sm"
                        />
                        <span className="absolute -bottom-1 -right-1 text-[11px] bg-white dark:bg-slate-900 rounded-full shadow px-0.5 leading-none">
                          {senderMeta.emoji}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Context Action Sheet Modal (Long Press / Tap) */}
      {activeMenuMsg && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setActiveMenuMsg(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-3xl p-4 w-full max-w-sm space-y-3 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="font-extrabold text-xs text-purple-600 dark:text-purple-400 flex items-center gap-1">
                <span>Message Actions</span>
                <span>({activeMenuMsg.sender})</span>
              </span>
              <button
                onClick={() => setActiveMenuMsg(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Emoji Reaction Row */}
            <div className="flex justify-between p-2 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
              {['❤️', '👍', '😂', '😮', '🙏', '🎉'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    familyStore.addReaction(activeChannel, activeMenuMsg.id, emoji, currentProfile.name);
                    setActiveMenuMsg(null);
                  }}
                  className="text-lg hover:scale-125 transition"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Action Buttons List */}
            <div className="space-y-1 text-xs font-bold">
              <button
                onClick={() => {
                  setReplyTarget(activeMenuMsg);
                  setActiveMenuMsg(null);
                }}
                className="w-full p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-slate-800 dark:text-slate-200"
              >
                <Reply size={16} className="text-purple-500" />
                <span>Reply / Quote Message</span>
              </button>

              <button
                onClick={() => handleCopyText(activeMenuMsg.text)}
                className="w-full p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-slate-800 dark:text-slate-200"
              >
                <Copy size={16} className="text-blue-500" />
                <span>Copy Text</span>
              </button>

              {/* Edit Message (if current profile is sender) */}
              {activeMenuMsg.sender.toLowerCase().trim() === currentProfile.name.toLowerCase().trim() && (
                <button
                  onClick={() => startEditMessage(activeMenuMsg)}
                  className="w-full p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-amber-600 dark:text-amber-400"
                >
                  <Edit2 size={16} />
                  <span>Edit Message</span>
                </button>
              )}

              {/* Delete Message */}
              {(activeMenuMsg.sender.toLowerCase().trim() === currentProfile.name.toLowerCase().trim() ||
                currentProfile.role === 'parent') && (
                <button
                  onClick={() => handleDeleteMessage(activeMenuMsg)}
                  className="w-full p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-rose-600 dark:text-rose-400"
                >
                  <Trash2 size={16} />
                  <span>Delete Message</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mention Autocomplete Suggestions Popover */}
      {showMentionMenu && (
        <div className="p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 shadow-xl space-y-1 text-xs">
          <div className="text-[10px] text-slate-400 font-extrabold px-2">Mention Family Member:</div>
          <div className="max-h-32 overflow-y-auto hide-scrollbar space-y-0.5">
            {familyMembersList
              .filter((m) => m.name.toLowerCase().includes(mentionFilter))
              .map((m) => (
                <button
                  key={m.name}
                  onClick={() => selectMention(m.name)}
                  className="w-full text-left px-3 py-1.5 rounded-xl hover:bg-purple-50 dark:hover:bg-slate-800 flex items-center justify-between font-bold text-slate-800 dark:text-slate-200"
                >
                  <span>@{m.name}</span>
                  <span className="text-[9px] text-slate-400 font-semibold">{m.role}</span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Editing State Banner */}
      {editingMsg && (
        <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Edit2 size={14} className="text-amber-600 dark:text-amber-400" />
            <div>
              <span className="font-extrabold text-amber-900 dark:text-amber-200">
                Editing message:
              </span>
              <p className="text-slate-600 dark:text-slate-300 line-clamp-1 italic">{editingMsg.text}</p>
            </div>
          </div>
          <button onClick={cancelEdit} className="p-1 rounded-full text-slate-400 hover:text-slate-700">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Quoted Reply Target Banner */}
      {replyTarget && !editingMsg && (
        <div className="p-2.5 rounded-2xl bg-purple-50 dark:bg-purple-950/60 border border-purple-300 dark:border-purple-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <CornerUpLeft size={14} className="text-purple-600 dark:text-purple-400" />
            <div>
              <span className="font-extrabold text-purple-600 dark:text-purple-400">
                Replying to {replyTarget.sender}:
              </span>
              <p className="text-slate-600 dark:text-slate-300 line-clamp-1 italic">{replyTarget.text}</p>
            </div>
          </div>
          <button onClick={() => setReplyTarget(null)} className="p-1 rounded-full text-slate-400 hover:text-slate-700">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Attachment Options Sheet Popover */}
      {showAttachMenu && (
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 shadow-2xl grid grid-cols-3 gap-2 text-xs">
          <button
            onClick={() => handleSendAttachment('image')}
            className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 text-purple-700 dark:text-purple-300 font-bold flex flex-col items-center gap-1.5 border border-purple-200 dark:border-purple-800"
          >
            <ImageIcon size={20} />
            <span>📷 Photo</span>
          </button>
          <button
            onClick={() => handleSendAttachment('file')}
            className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/50 hover:bg-red-100 text-red-700 dark:text-red-300 font-bold flex flex-col items-center gap-1.5 border border-red-200 dark:border-red-800"
          >
            <FileText size={20} />
            <span>📄 Document</span>
          </button>
          <button
            onClick={() => handleSendAttachment('location')}
            className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-700 dark:text-blue-300 font-bold flex flex-col items-center gap-1.5 border border-blue-200 dark:border-blue-800"
          >
            <MapPin size={20} />
            <span>📍 Location</span>
          </button>
        </div>
      )}

      {/* Family Input Bar */}
      <div className="flex items-center gap-2 pt-1">
        {/* Attachment Toggle Button */}
        <button
          onClick={() => setShowAttachMenu(!showAttachMenu)}
          className={`p-3 rounded-2xl border transition active:scale-95 ${
            showAttachMenu
              ? 'bg-purple-600 text-white border-purple-600'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Attachments"
        >
          <Paperclip size={18} />
        </button>

        {/* Voice Note Recorder Active Bar */}
        {isRecording ? (
          <div className="flex-1 p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 flex items-center justify-between text-xs text-rose-700 dark:text-rose-300">
            <div className="flex items-center gap-2 font-extrabold animate-pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping"></span>
              <span>Recording Voice Note... 0:{recordSecs < 10 ? '0' + recordSecs : recordSecs}</span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setIsRecording(false)}
                className="px-2.5 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                className="px-3 py-1 bg-purple-600 text-white rounded-xl font-extrabold shadow"
              >
                Send Voice
              </button>
            </div>
          </div>
        ) : (
          /* Text Input Field */
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={handleInputChange}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={
                editingMsg
                  ? 'Edit your message...'
                  : `Message ${getChannelLabel(activeChannel)} (type @ for mentions)...`
              }
              className="w-full text-xs p-3 pr-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
            />
            <button
              onClick={() => selectMention('')}
              className="absolute right-3 top-3 text-slate-400 hover:text-purple-600"
              title="Add @ mention"
            >
              <Smile size={18} />
            </button>
          </div>
        )}

        {/* Mic or Send Button */}
        {!inputText.trim() && !isRecording && !editingMsg ? (
          <button
            onClick={() => setIsRecording(true)}
            className="p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-xs shadow active:scale-95 transition"
            title="Record voice note"
          >
            <Mic size={18} />
          </button>
        ) : (
          <button
            onClick={handleSend}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-2xl font-bold text-xs shadow active:scale-95 transition flex items-center justify-center gap-1"
          >
            {editingMsg ? <Check size={18} /> : <Send size={16} />}
          </button>
        )}
      </div>

      {/* Lightbox Photo Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="relative max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between text-white text-xs font-bold border-b border-slate-800 pb-2">
              <span>📷 Attachment Lightbox Preview</span>
              <button
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <img src={previewImage} alt="Preview" className="w-full max-h-[70vh] object-contain rounded-2xl shadow" />
            <div className="flex justify-end">
              <button
                onClick={() => {
                  alert('Photo saved to Family Vault');
                  setPreviewImage(null);
                }}
                className="px-4 py-2 bg-[#00a884] text-white text-xs font-bold rounded-xl shadow"
              >
                Save to Family Vault
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden File Inputs for real image & document attachments */}
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleImageFileSelect}
      />
      <input
        type="file"
        ref={docInputRef}
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={handleDocFileSelect}
      />
    </div>
  );
};
