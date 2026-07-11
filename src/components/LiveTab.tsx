import React, { useState, useEffect, useRef } from 'react';
import { 
  Tv, 
  Send, 
  User, 
  Heart, 
  Clock, 
  Share2, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause,
  Maximize
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

interface LiveTabProps {
  isDarkMode: boolean;
  isOffline: boolean;
}

interface ChatMessage {
  id: string;
  user: string;
  text: string;
  time: string;
  isPastor?: boolean;
}

export default function LiveTab({ isDarkMode, isOffline }: LiveTabProps) {
  const { t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLive, setIsLive] = useState<boolean>(true); // Toggle-able stream simulation
  const [userChatInput, setUserChatInput] = useState<string>("");
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [viewCount, setViewCount] = useState<number>(142);
  const [likesCount, setLikesCount] = useState<number>(84);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: "c1", user: "John Wesley", text: "Praise the Lord everyone! Greetings from Vikarabad Town.", time: "10:31 AM" },
    { id: "c2", user: "Sister Mary", text: "Amen! Standing in agreement for today's sermon.", time: "10:32 AM" },
    { id: "c3", user: "Anil Kumar", text: "Beautiful worship songs today. Glory to God!", time: "10:32 AM" },
    { id: "c4", user: "Pastor Srikanth", text: "Welcome children. Open your bibles to Hebrews 13 today.", time: "10:33 AM", isPastor: true },
    { id: "c5", user: "K. Ruth", text: "Please pray for my mother's joint pains healing.", time: "10:34 AM" }
  ]);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-generate scrolling mock chat messages
  useEffect(() => {
    if (!isLive) return;

    const names = [
      "David Raju", "Priscilla G.", "Stephen Paul", "Rebekah S.", "K. Devadas",
      "Brother Joshua", "Saritha Reddy", "Daniel Babu", "S. Emmanuel", "Grace Mary"
    ];
    const texts = [
      "Hallelujah! What a powerful word.",
      "God is so good! He never leaves us.",
      "Greetings to Pastor Srikanth and congregation!",
      "Amen, Amen, Amen!",
      "Praying for Witness Church missions.",
      "Jesus is the Same Yesterday, Today and Forever!",
      "I am receiving this healing in my body right now.",
      "Yes, His grace is more than sufficient.",
      "Sow a seed! God blesses the cheerful giver.",
      "Thank you Jesus for your unconditional love."
    ];

    const interval = setInterval(() => {
      const randomName = names[Math.floor(Math.random() * names.length)];
      const randomText = texts[Math.floor(Math.random() * texts.length)];
      const now = new Date();
      const randomTime = `${now.getHours() % 12 || 12}:${now.getMinutes().toString().padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;

      const newMsg: ChatMessage = {
        id: `c-${Date.now()}`,
        user: randomName,
        text: randomText,
        time: randomTime
      };

      setChatMessages(prev => [...prev.slice(-30), newMsg]); // Keep last 30 messages
      setViewCount(prev => prev + Math.floor(Math.random() * 5) - 2);
    }, 4500);

    return () => clearInterval(interval);
  }, [isLive]);

  // Scroll chat to bottom when new message arrives
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userChatInput.trim()) return;

    const now = new Date();
    const formattedTime = `${now.getHours() % 12 || 12}:${now.getMinutes().toString().padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;

    const newMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      user: "You (Witness)",
      text: userChatInput,
      time: formattedTime
    };

    setChatMessages(prev => [...prev, newMsg]);
    setUserChatInput("");
    
    // Simulate immediate reaction from chat after 1.5s
    setTimeout(() => {
      const affirmations = ["Amen!", "Glory!", "Praise God!", "Praise the Lord brother!"];
      const replyMsg: ChatMessage = {
        id: `r-${Date.now()}`,
        user: "Sister Mary",
        text: affirmations[Math.floor(Math.random() * affirmations.length)],
        time: formattedTime
      };
      setChatMessages(prev => [...prev, replyMsg]);
    }, 1500);
  };

  const handleLike = () => {
    if (hasLiked) {
      setLikesCount(prev => prev - 1);
      setHasLiked(false);
    } else {
      setLikesCount(prev => prev + 1);
      setHasLiked(true);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-white relative">
      
      {/* STREAM DISPLAY SCREEN - Highly detailed mockup player */}
      <div className="relative w-full aspect-video bg-black flex flex-col items-center justify-center group overflow-hidden border-b border-slate-900">
        
        {/* Actual visual layer based on status */}
        {(isOffline || !isLive) ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-soph-bg">
            <Tv className="w-12 h-12 text-red-500 animate-pulse mb-3" />
            <h3 className="font-display font-black text-sm uppercase text-white">{t('stream_offline')}</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
              {t('broadcast_schedule')}
            </p>
            <button 
              onClick={() => setIsLive(true)}
              className="mt-4 px-3.5 py-1.5 bg-soph-gold hover:bg-soph-gold-dark text-soph-bg text-[11px] font-black rounded-lg cursor-pointer"
            >
              Simulate Live Broadcast
            </button>
          </div>
        ) : !isPlaying ? (
          /* Thumbnail with Play Overlay */
          <div 
            onClick={() => setIsPlaying(true)}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-transform hover:scale-101"
            style={{
              backgroundImage: `linear-gradient(to bottom, rgba(5,11,24,0.4), rgba(5,11,24,0.9)), url(https://images.unsplash.com/photo-1515162305285-0293e4767cc2?q=80&w=800)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="w-14 h-14 rounded-full bg-soph-gold hover:bg-soph-gold-dark text-soph-bg flex items-center justify-center shadow-2xl transition-all hover:scale-110">
              <Play className="w-6 h-6 fill-soph-bg pl-0.5" />
            </div>
            
            <div className="mt-4">
              <div className="inline-flex items-center gap-1 bg-red-600 text-[9px] uppercase font-black tracking-widest px-1.5 py-0.5 rounded mr-2 mb-1.5">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                <span>{t('live_stream')}</span>
              </div>
              <h4 className="font-display font-black text-sm">Sunday Worship - Live from Vikarabad</h4>
              <p className="text-[10px] text-slate-300 mt-1">Speaker: {t('pastor_name')}</p>
            </div>
          </div>
        ) : (
          /* Actual active simulation player view with motion */
          <div className="absolute inset-0 flex flex-col justify-between p-4 bg-soph-bg overflow-hidden">
            {/* Visual simulation of livestream (moving particle bars to show active loop) */}
            <div className="absolute inset-0 bg-gradient-to-t from-soph-bg to-soph-card/40 pointer-events-none flex items-center justify-center">
              {/* Spinning visual worship cross */}
              <div className="opacity-20 animate-pulse text-center">
                <div className="w-16 h-16 rounded-full bg-soph-gold/10 border-2 border-soph-gold/20 flex items-center justify-center mb-2">
                  <span className="text-soph-gold font-extrabold text-2xl">+</span>
                </div>
                <span className="text-[10px] uppercase font-mono tracking-widest">Receiving Stream...</span>
              </div>
            </div>

            {/* Custom simulated media progress bars / volume */}
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded animate-pulse">🔴 LIVE</span>
                <span className="text-[10px] text-slate-300 font-mono">{viewCount} watching</span>
              </div>
              <button 
                onClick={() => setIsAudioMuted(!isAudioMuted)}
                className="p-1 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer"
              >
                {isAudioMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>

            {/* Bottom Stream Controls overlay */}
            <div className="flex items-center justify-between relative z-10 pt-20">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsPlaying(false)}
                  className="p-2 bg-black/50 hover:bg-black/80 rounded-full cursor-pointer text-white"
                >
                  <Pause className="w-4 h-4 fill-white" />
                </button>
                <div>
                  <h4 className="text-xs font-bold truncate max-w-[180px]">Standing Firm in Unshakable Faith</h4>
                  <span className="text-[9px] text-slate-400">{t('pastor_name')}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <span className="text-[9px] bg-soph-gold text-soph-bg px-1.5 py-0.5 rounded font-black">1080p HD</span>
                <Maximize className="w-4 h-4 text-slate-400 cursor-pointer hover:text-white" />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* BROADCAST DETAILS STATS BAR */}
      <div className="p-4 bg-soph-card border-b border-soph-gold/25 flex items-center justify-between">
        <div>
          <h2 className="font-display font-black text-sm text-white flex items-center gap-2">
            {t('church_name')} Sunday Live 
            {isLive && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>}
          </h2>
          <p className="text-[10px] text-slate-400 mt-0.5">{t('live_notice')}</p>
        </div>
        
        <div className="flex gap-1">
          {/* Like stream button */}
          <button 
            onClick={handleLike}
            className={`p-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-xs ${hasLiked ? 'bg-soph-gold text-soph-bg font-bold' : 'bg-soph-item text-slate-300 border border-soph-gold/15 hover:bg-slate-800'}`}
          >
            <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-soph-bg text-soph-bg' : ''}`} />
            <span>{likesCount}</span>
          </button>

          {/* Toggle stream state */}
          <button 
            onClick={() => {
              setIsLive(!isLive);
              if (isLive) setIsPlaying(false);
            }}
            className="p-2 rounded-xl bg-soph-item border border-soph-gold/15 text-slate-300 hover:bg-slate-800 text-xs font-bold cursor-pointer"
            title="Toggle Stream On/Off"
          >
            {isLive ? "Set Offline" : "Set Online"}
          </button>
        </div>
      </div>

      {/* --- LIVE INTERACTIVE CHAT BODY --- */}
      <div className="flex-1 flex flex-col justify-end bg-soph-bg relative">
        {/* Chat Watermark */}
        <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none">
          <Tv className="w-48 h-48 text-soph-gold" />
        </div>

        {/* Scrolling Chat Container */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar"
        >
          {chatMessages.map(msg => (
            <div 
              key={msg.id}
              className={`text-xs flex flex-col p-2.5 rounded-xl max-w-[85%] ${
                msg.isPastor 
                  ? 'bg-soph-gold/10 border border-soph-gold/20 mr-auto text-soph-gold' 
                  : msg.user.startsWith("You") 
                    ? 'bg-soph-item border border-soph-gold/30 text-white ml-auto' 
                    : 'bg-soph-card/60 border border-soph-gold/10 text-slate-300 mr-auto'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold">
                <span className={msg.isPastor ? 'text-soph-gold font-extrabold flex items-center gap-0.5' : msg.user.startsWith("You") ? 'text-soph-gold/80' : 'text-slate-400'}>
                  {msg.isPastor && '👑 '}
                  {msg.user}
                </span>
                {msg.isPastor && (
                  <span className="text-[8px] bg-soph-gold text-soph-bg font-black px-1 rounded uppercase scale-90">Pastor</span>
                )}
                <span className="text-[8px] opacity-60 font-mono">{msg.time}</span>
              </div>
              <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
            </div>
          ))}
        </div>

        {/* Chat input keyboard form */}
        <form 
          onSubmit={handleSendChatMessage}
          className="p-3 bg-soph-card/95 border-t border-soph-gold/20 flex items-center gap-2 relative z-10"
        >
          <input
            type="text"
            value={userChatInput}
            onChange={(e) => setUserChatInput(e.target.value)}
            disabled={isOffline || !isLive}
            placeholder={(isOffline || !isLive) ? "Chat is disabled when stream is offline" : "Type 'Amen' or share your prayer praise..."}
            className="flex-1 bg-soph-bg border border-soph-gold/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-soph-gold disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!userChatInput.trim() || isOffline || !isLive}
            className="p-2 bg-soph-gold hover:bg-soph-gold-dark disabled:opacity-40 text-soph-bg rounded-xl transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
