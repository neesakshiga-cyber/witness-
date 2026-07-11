import React, { useState, useRef, useEffect } from 'react';
import { 
  Tv, 
  Mic, 
  FileText, 
  ChevronLeft, 
  Play, 
  Pause, 
  BookOpen, 
  Download, 
  Clock, 
  User, 
  Volume2, 
  VolumeX,
  X,
  ArrowDownToLine
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SERMONS_DATA } from '../data/sermonsData';
import { Sermon } from '../types';
import { db, collection, getDocs } from '../lib/firebase';

interface SermonsViewProps {
  onBack: () => void;
  isDarkMode: boolean;
}

export default function SermonsView({ onBack, isDarkMode }: SermonsViewProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'video' | 'audio' | 'pdf'>('all');
  const [selectedSermon, setSelectedSermon] = useState<Sermon | null>(null);
  const [sermons, setSermons] = useState<Sermon[]>(SERMONS_DATA);
  
  // Audio Player states
  const [currentAudioSermon, setCurrentAudioSermon] = useState<Sermon | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const fetchSermons = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'sermons'));
        const dbSermons: Sermon[] = [];
        querySnapshot.forEach(docSnap => {
          dbSermons.push(docSnap.data() as Sermon);
        });
        if (dbSermons.length > 0) {
          const combined = [...dbSermons, ...SERMONS_DATA.filter(s => !dbSermons.some(d => d.id === s.id))];
          setSermons(combined);
        }
      } catch (err) {
        console.error("Error loading db sermons:", err);
      }
    };
    fetchSermons();
  }, []);

  const filteredSermons = sermons.filter(sermon => {
    if (activeCategory === 'all') return true;
    return sermon.type === activeCategory;
  });

  // Audio effect tracking
  useEffect(() => {
    if (currentAudioSermon) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(currentAudioSermon.audioUrl);
      audioRef.current = audio;
      
      const onTimeUpdate = () => {
        setAudioProgress(audio.currentTime);
      };
      const onLoadedMetadata = () => {
        setAudioDuration(audio.duration || 1000);
      };
      const onEnded = () => {
        setIsPlayingAudio(false);
        setAudioProgress(0);
      };

      audio.addEventListener('timeupdate', onTimeUpdate);
      audio.addEventListener('loadedmetadata', onLoadedMetadata);
      audio.addEventListener('ended', onEnded);
      
      if (isPlayingAudio) {
        audio.play().catch(() => setIsPlayingAudio(false));
      }

      return () => {
        audio.removeEventListener('timeupdate', onTimeUpdate);
        audio.removeEventListener('loadedmetadata', onLoadedMetadata);
        audio.removeEventListener('ended', onEnded);
        audio.pause();
      };
    }
  }, [currentAudioSermon]);

  const handlePlayAudio = (sermon: Sermon) => {
    if (currentAudioSermon?.id === sermon.id) {
      // Toggle play state
      if (isPlayingAudio) {
        audioRef.current?.pause();
        setIsPlayingAudio(false);
      } else {
        audioRef.current?.play().catch(() => {});
        setIsPlayingAudio(true);
      }
    } else {
      setCurrentAudioSermon(sermon);
      setIsPlayingAudio(true);
    }
  };

  const handleAudioScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setAudioProgress(value);
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
  };

  const formatAudioTime = (seconds: number) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className={`absolute inset-0 z-40 flex flex-col pt-14 ${isDarkMode ? 'bg-soph-bg text-soph-text' : 'bg-slate-50 text-slate-800'}`}>
      {/* Header */}
      <div className={`h-14 px-4 border-b flex items-center justify-between shrink-0 ${isDarkMode ? 'bg-soph-card border-soph-gold/25' : 'bg-white border-slate-100'}`}>
        <button 
          onClick={onBack}
          className={`flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer ${isDarkMode ? 'text-gray-400 hover:text-soph-gold' : 'text-slate-500 hover:text-slate-900'}`}
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <span className={`font-display font-black text-sm tracking-wide ${isDarkMode ? 'text-soph-gold' : 'text-slate-900'}`}>
          Sermons Library
        </span>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      {/* Sermons Content Container */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24 px-5 pt-4 space-y-5">
        
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {(['all', 'video', 'audio', 'pdf'] as const).map(cat => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 text-[10px] uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer shrink-0 border ${
                  isActive 
                    ? isDarkMode 
                      ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-md' 
                      : 'bg-amber-500 text-slate-950 border-amber-500 shadow-md' 
                    : isDarkMode 
                      ? 'bg-soph-card text-gray-400 border-soph-gold/15 hover:text-soph-gold hover:border-soph-gold/30' 
                      : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'
                }`}
              >
                {cat === 'all' && '📚 All Sermons'}
                {cat === 'video' && '▶ Videos'}
                {cat === 'audio' && '🎤 Audios'}
                {cat === 'pdf' && '📖 PDF Notes'}
              </button>
            );
          })}
        </div>

        {/* Sermons List */}
        <div className="space-y-4">
          {filteredSermons.map(sermon => {
            const isCurrentPlayingThis = currentAudioSermon?.id === sermon.id && isPlayingAudio;
            return (
              <div 
                key={sermon.id}
                className={`rounded-3xl p-4.5 border shadow-xs flex flex-col justify-between hover:shadow-md transition-all space-y-3.5 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}
              >
                <div className="flex gap-4.5 items-start">
                  {/* Category icon */}
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border ${
                    isDarkMode 
                      ? 'bg-soph-item text-soph-gold border-soph-gold/20' 
                      : sermon.type === 'video' ? 'bg-red-500/10 text-red-500 border-red-500/10' :
                        sermon.type === 'audio' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/10' :
                        'bg-amber-500/10 text-amber-500 border-amber-500/10'
                  }`}>
                    {sermon.type === 'video' && <Tv className="w-5 h-5" />}
                    {sermon.type === 'audio' && <Mic className="w-5 h-5" />}
                    {sermon.type === 'pdf' && <FileText className="w-5 h-5" />}
                  </div>

                  {/* Sermon info */}
                  <div className="flex-1 space-y-0.5">
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">
                      {sermon.date} • {sermon.speaker}
                    </span>
                    <h3 className={`text-xs font-extrabold leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                      {sermon.title}
                    </h3>
                    <p className={`text-[10px] line-clamp-2 leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-slate-500'}`}>
                      {sermon.description}
                    </p>
                  </div>
                </div>

                {/* Card actions */}
                <div className={`pt-2.5 border-t flex items-center justify-between ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
                  <span className="text-[9px] text-slate-400 font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {sermon.duration || sermon.readTime}
                  </span>

                  <div className="flex gap-2">
                    {/* Primary actions based on types */}
                    {sermon.type === 'video' && (
                      <button
                        onClick={() => setSelectedSermon(sermon)}
                        className={`py-1.5 px-3 text-[10px] font-black rounded-lg transition-colors cursor-pointer ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg' : 'bg-red-600 hover:bg-red-700 text-white'}`}
                      >
                        Play Video
                      </button>
                    )}

                    {sermon.type === 'audio' && (
                      <button
                        onClick={() => handlePlayAudio(sermon)}
                        className={`py-1.5 px-3 rounded-lg text-[10px] font-black transition-colors flex items-center gap-1 cursor-pointer ${
                          isCurrentPlayingThis
                            ? 'bg-red-500 text-white hover:bg-red-600'
                            : isDarkMode 
                              ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {isCurrentPlayingThis ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                        <span>{isCurrentPlayingThis ? 'Mute' : 'Listen'}</span>
                      </button>
                    )}

                    {sermon.type === 'pdf' && (
                      <button
                        onClick={() => setSelectedSermon(sermon)}
                        className={`py-1.5 px-3 text-[10px] font-black rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'}`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Read Outline</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- FLOATING PERSISTENT AUDIO PLAYER DRAWER --- */}
      <AnimatePresence>
        {currentAudioSermon && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className={`absolute bottom-0 left-0 w-full z-50 border-t p-4.5 rounded-t-[30px] shadow-2xl flex flex-col space-y-3.5 ${isDarkMode ? 'bg-soph-card border-soph-gold/30 text-white' : 'bg-slate-900 border-slate-800 text-white'}`}
          >
            {/* Top row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-soph-gold/15 text-soph-gold' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  <Mic className="w-5 h-5 animate-pulse" />
                </div>
                <div className="max-w-[200px]">
                  <h4 className="text-xs font-bold truncate">{currentAudioSermon.title}</h4>
                  <span className="text-[9px] text-slate-400 block">{currentAudioSermon.speaker}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePlayAudio(currentAudioSermon)}
                  className={`p-2 rounded-full transition-colors cursor-pointer ${isDarkMode ? 'bg-soph-gold text-soph-bg hover:bg-soph-gold-dark' : 'bg-amber-500 text-slate-950 hover:bg-amber-400'}`}
                >
                  {isPlayingAudio ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current pl-0.5" />}
                </button>
                <button 
                  onClick={() => {
                    setIsPlayingAudio(false);
                    setCurrentAudioSermon(null);
                  }}
                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Slider bar row */}
            <div className="space-y-1">
              <input 
                type="range"
                min="0"
                max={audioDuration || 100}
                value={audioProgress}
                onChange={handleAudioScrub}
                className={`w-full bg-slate-800 h-1 rounded-lg appearance-none cursor-pointer ${isDarkMode ? 'accent-soph-gold' : 'accent-amber-500'}`}
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>{formatAudioTime(audioProgress)}</span>
                <span>{formatAudioTime(audioDuration)}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- VIDEO PLAYER & PDF READERS OVERLAY MODAL --- */}
      <AnimatePresence>
        {selectedSermon && (
          <div className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col justify-end">
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className={`rounded-t-[30px] border-t flex flex-col max-h-[85vh] relative ${isDarkMode ? 'bg-soph-card border-soph-gold/25 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
            >
              {/* Close float */}
              <button 
                onClick={() => setSelectedSermon(null)}
                className={`absolute top-4 right-4 p-1 rounded-full transition-colors cursor-pointer z-50 ${isDarkMode ? 'bg-soph-item text-gray-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-800'}`}
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title Header */}
              <div className={`p-5 border-b ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
                <span className={`text-[9px] px-2 py-0.5 font-black uppercase rounded block w-fit mb-1.5 ${isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-amber-500 text-slate-950'}`}>
                  {selectedSermon.type === 'video' ? '📺 Video Player' : '📖 Outline Notes'}
                </span>
                <h3 className="font-display font-black text-sm pr-6 leading-tight">
                  {selectedSermon.title}
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">By {selectedSermon.speaker} • {selectedSermon.date}</p>
              </div>

              {/* Body viewer based on type */}
              <div className="flex-1 overflow-y-auto p-5 no-scrollbar">
                
                {selectedSermon.type === 'video' ? (
                  /* YouTube Embed video simulator */
                  <div className="space-y-4">
                    <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-md">
                      <iframe 
                        src={selectedSermon.videoEmbedUrl}
                        title="Sermon Player"
                        className="absolute inset-0 w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                    <p className={`text-xs leading-relaxed font-medium ${isDarkMode ? 'text-gray-300' : 'text-slate-500'}`}>
                      {selectedSermon.description}
                    </p>
                    <div className={`p-4 rounded-2xl space-y-1 text-center ${isDarkMode ? 'bg-soph-item text-white' : 'bg-slate-100 text-slate-800'}`}>
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-soph-gold' : 'text-slate-850'}`}>Daily Night Video Fellowship</h4>
                      <p className="text-[10px] text-slate-400">Join our active video sessions live on Google Meet for group interactions.</p>
                    </div>
                  </div>
                ) : (
                  /* PDF notes markdown viewer */
                  <div className="space-y-4">
                    <div className="prose prose-sm dark:prose-invert prose-amber max-w-none space-y-4 text-xs leading-relaxed">
                      {/* Sub-formatting markdown outlines visually */}
                      <div className={`whitespace-pre-wrap font-serif p-4.5 rounded-2xl border ${isDarkMode ? 'bg-soph-bg border-soph-gold/15 text-gray-200' : 'bg-slate-50 border-slate-100 text-slate-700'}`}>
                        {selectedSermon.pdfNotes}
                      </div>
                    </div>
                    
                    {/* Simulated download notes button */}
                    <button 
                      onClick={() => alert("Sermon notes downloaded as PDF to your mobile device cache.")}
                      className={`w-full py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${isDarkMode ? 'bg-soph-item hover:bg-slate-800 text-gray-200 border border-soph-gold/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                    >
                      <ArrowDownToLine className="w-4 h-4" />
                      <span>Download Sermon PDF Notes</span>
                    </button>
                  </div>
                )}

              </div>
              
              {/* Bottom padding */}
              <div className="h-4 shrink-0"></div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
