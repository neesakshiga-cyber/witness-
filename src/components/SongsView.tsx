import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, 
  Search, 
  Play, 
  Music, 
  Copy, 
  Check, 
  Heart, 
  Share2, 
  Sparkles, 
  Info,
  ExternalLink,
  Volume2,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SONGS_DATA } from '../data/songsData';
import { Song } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { db, collection, getDocs } from '../lib/firebase';

interface SongsViewProps {
  onBack: () => void;
  isDarkMode: boolean;
}

export default function SongsView({ onBack, isDarkMode }: SongsViewProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'telugu' | 'hindi' | 'english'>('all');
  const [selectedType, setSelectedType] = useState<'all' | 'worship' | 'praise' | 'gospel'>('all');
  const [songs, setSongs] = useState<Song[]>(SONGS_DATA);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  
  useEffect(() => {
    if (songs.length > 0 && !selectedSong) {
      setSelectedSong(songs[0]);
    }
  }, [songs, selectedSong]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('favorite_songs');
    return saved ? JSON.parse(saved) : [];
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'songs'));
        const dbSongs: Song[] = [];
        querySnapshot.forEach(docSnap => {
          dbSongs.push(docSnap.data() as Song);
        });
        if (dbSongs.length > 0) {
          const combined = [...dbSongs, ...SONGS_DATA.filter(s => !dbSongs.some(d => d.id === s.id))];
          setSongs(combined);
        }
      } catch (err) {
        console.error("Error loading db songs:", err);
      }
    };
    fetchSongs();
  }, []);
  const [activeSubTab, setActiveSubTab] = useState<'lyrics' | 'about'>('lyrics');
  const [isLyricsModalOpen, setIsLyricsModalOpen] = useState(false);
  const [lyricsFontSize, setLyricsFontSize] = useState<number>(14); // default text size in px

  // Toggle favorite
  const toggleFavorite = (songId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = prev.includes(songId) 
        ? prev.filter(id => id !== songId) 
        : [...prev, songId];
      localStorage.setItem('favorite_songs', JSON.stringify(next));
      return next;
    });
  };

  // Copy lyrics to clipboard
  const copyLyrics = (lyricsText: string) => {
    navigator.clipboard.writeText(lyricsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filter songs based on search query, category, and type
  const filteredSongs = useMemo(() => {
    return songs.filter(song => {
      const matchesCategory = selectedCategory === 'all' || song.category === selectedCategory;
      const matchesType = selectedType === 'all' || song.type === selectedType;
      const matchesSearch = 
        song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (song.lyrics && song.lyrics.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (song.description && song.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesType && matchesSearch;
    });
  }, [songs, searchQuery, selectedCategory, selectedType]);

  return (
    <div className={`absolute inset-0 z-40 flex flex-col pt-14 ${isDarkMode ? 'bg-soph-bg text-soph-text' : 'bg-slate-50 text-slate-800'}`}>
      {/* Header */}
      <div className={`h-14 px-4 border-b flex items-center justify-between shrink-0 ${isDarkMode ? 'bg-soph-card border-soph-gold/25' : 'bg-white border-slate-100'}`}>
        <button 
          onClick={onBack}
          className={`flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer ${isDarkMode ? 'text-gray-400 hover:text-soph-gold' : 'text-slate-500 hover:text-slate-900'}`}
        >
          <ChevronLeft className="w-5 h-5" />
          <span>{t('nav_home')}</span>
        </button>
        <span className={`font-display font-black text-sm tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-soph-gold' : 'text-slate-900'}`}>
          <Music className="w-4 h-4" />
          Worship Songs
        </span>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col">
        {/* --- DEDICATED AUDIO / VIDEO PLAYER MODULE --- */}
        <AnimatePresence mode="wait">
          {selectedSong && (
            <motion.div 
              key={selectedSong.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-4 border-b shrink-0 flex flex-col gap-3.5 ${isDarkMode ? 'bg-soph-card/60 border-soph-gold/20' : 'bg-white border-slate-100'}`}
            >
              {/* YouTube Responsive Iframe Wrapper */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-lg border border-black/10">
                <iframe
                  title={selectedSong.title}
                  src={`https://www.youtube.com/embed/${selectedSong.youtubeId}?autoplay=0&rel=0&modestbranding=1`}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>

              {/* Title & Artist info with action buttons */}
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <span className={`inline-flex items-center gap-1 text-[8px] uppercase tracking-widest font-black px-1.5 py-0.5 rounded-full ${
                    selectedSong.category === 'telugu' ? 'bg-red-500/10 text-red-500' :
                    selectedSong.category === 'hindi' ? 'bg-blue-500/10 text-blue-500' :
                    'bg-emerald-500/10 text-emerald-500'
                  }`}>
                    {selectedSong.category === 'telugu' ? 'Telugu Worship' :
                     selectedSong.category === 'hindi' ? 'Hindi Worship' : 'English Worship'}
                  </span>
                  <h3 className={`font-display font-black text-base leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {selectedSong.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold">{selectedSong.artist}</p>
                </div>

                <div className="flex gap-1">
                  <button 
                    onClick={(e) => toggleFavorite(selectedSong.id, e)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      favorites.includes(selectedSong.id)
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                        : isDarkMode
                          ? 'bg-soph-item/40 border-soph-gold/15 text-gray-400 hover:text-white'
                          : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
                  {selectedSong.lyrics && (
                    <button 
                      onClick={() => copyLyrics(selectedSong.lyrics || "")}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        copied
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                          : isDarkMode
                            ? 'bg-soph-item/40 border-soph-gold/15 text-gray-400 hover:text-white'
                            : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-slate-700'
                      }`}
                      title="Copy full lyrics"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Subtabs: Lyrics vs About */}
              <div className="flex gap-2 border-b border-dashed border-slate-200 dark:border-soph-gold/10 pb-2">
                <button
                  onClick={() => setActiveSubTab('lyrics')}
                  className={`px-3 py-1 text-[10px] uppercase tracking-wider font-extrabold rounded-lg transition-all cursor-pointer ${
                    activeSubTab === 'lyrics'
                      ? isDarkMode 
                        ? 'bg-soph-gold text-soph-bg' 
                        : 'bg-slate-900 text-white'
                      : 'text-slate-400'
                  }`}
                >
                  🎤 Sing-Along Lyrics
                </button>
                <button
                  onClick={() => setActiveSubTab('about')}
                  className={`px-3 py-1 text-[10px] uppercase tracking-wider font-extrabold rounded-lg transition-all cursor-pointer ${
                    activeSubTab === 'about'
                      ? isDarkMode 
                        ? 'bg-soph-gold text-soph-bg' 
                        : 'bg-slate-900 text-white'
                      : 'text-slate-400'
                  }`}
                >
                  ℹ About Song
                </button>
              </div>

              {/* Lyrics Panel / About Panel */}
              <div className="relative group">
                <div className="max-h-56 overflow-y-auto no-scrollbar bg-slate-100/50 dark:bg-soph-bg/40 rounded-xl p-4 border border-slate-100 dark:border-soph-gold/10 pb-12">
                  {activeSubTab === 'lyrics' ? (
                    selectedSong.lyrics ? (
                      <div className="text-center font-sans text-xs leading-relaxed space-y-4 whitespace-pre-line text-slate-700 dark:text-gray-300">
                        {selectedSong.lyrics}
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400 text-center">No lyrics available for this song.</p>
                    )
                  ) : (
                    <div className="space-y-2.5 text-xs">
                      <p className={isDarkMode ? 'text-gray-300' : 'text-slate-600'}>
                        {selectedSong.description || 'No additional information for this song.'}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                        <span>Duration: {selectedSong.duration || 'N/A'}</span>
                        <span>•</span>
                        <span>Video ID: {selectedSong.youtubeId}</span>
                      </div>
                      <div className="pt-1">
                        <a 
                          href={`https://youtube.com/watch?v=${selectedSong.youtubeId}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-soph-gold' : 'text-indigo-600'}`}
                        >
                          Open in YouTube <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Fullscreen Expand Overlay for Lyrics only */}
                {activeSubTab === 'lyrics' && selectedSong.lyrics && (
                  <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-slate-100/90 via-slate-100/95 to-transparent dark:from-soph-bg dark:via-soph-bg/95 dark:to-transparent rounded-b-xl flex items-end justify-center pb-2">
                    <button
                      onClick={() => setIsLyricsModalOpen(true)}
                      className={`inline-flex items-center gap-1.5 px-4.5 py-1.5 rounded-xl text-[9px] uppercase tracking-wider font-black shadow-lg transition-all cursor-pointer ${
                        isDarkMode 
                          ? 'bg-soph-gold text-soph-bg hover:scale-105 active:scale-95' 
                          : 'bg-slate-900 text-white hover:scale-105 active:scale-95'
                      }`}
                    >
                      <Maximize2 className="w-3 h-3" />
                      Expand Full Lyrics
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- WORSHIP SONGS LIST AREA --- */}
        <div className="flex-1 p-5 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search worship songs & lyrics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full text-xs py-2.5 pl-10 pr-4 border rounded-xl focus:outline-none focus:ring-1 ${
                isDarkMode 
                  ? 'bg-soph-card border-soph-gold/20 text-white focus:ring-soph-gold placeholder-slate-500' 
                  : 'bg-white border-slate-200 text-slate-800 focus:ring-amber-500 placeholder-slate-400'
              }`}
            />
          </div>

          {/* Filter Categories Grid */}
          <div className="grid grid-cols-1 gap-3.5 bg-slate-100/30 dark:bg-soph-card/25 p-3 rounded-2xl border border-slate-100 dark:border-soph-gold/5">
            {/* Language Categories */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-soph-gold/50 block">Filter Language</span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {(['all', 'telugu', 'hindi', 'english'] as const).map(cat => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 text-[9px] uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer shrink-0 border ${
                        isActive 
                          ? isDarkMode 
                            ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-sm' 
                            : 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm' 
                          : isDarkMode 
                            ? 'bg-soph-card text-gray-400 border-soph-gold/15 hover:text-soph-gold hover:border-soph-gold/35' 
                            : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      {cat === 'all' && '🌐 All'}
                      {cat === 'telugu' && 'Telugu'}
                      {cat === 'hindi' && 'Hindi'}
                      {cat === 'english' && 'English'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Song Type Categories */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 dark:text-soph-gold/50 block">Filter Style</span>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {(['all', 'worship', 'praise', 'gospel'] as const).map(type => {
                  const isActive = selectedType === type;
                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`px-3 py-1.5 text-[9px] uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer shrink-0 border ${
                        isActive 
                          ? isDarkMode 
                            ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-sm' 
                            : 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm' 
                          : isDarkMode 
                            ? 'bg-soph-card text-gray-400 border-soph-gold/15 hover:text-soph-gold hover:border-soph-gold/35' 
                            : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      {type === 'all' && '✨ All Styles'}
                      {type === 'worship' && '🙌 Worship'}
                      {type === 'praise' && '⚡ Praise'}
                      {type === 'gospel' && '📖 Gospel'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* List header / Favorites counter */}
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400 pt-1">
            <span>Available Tracks ({filteredSongs.length})</span>
            {favorites.length > 0 && (
              <span className="flex items-center gap-1 text-rose-500 font-bold">
                <Heart className="w-3 h-3 fill-current" /> {favorites.length} Saved
              </span>
            )}
          </div>

          {/* Song rows */}
          <div className="space-y-3 pb-8">
            {filteredSongs.length > 0 ? (
              filteredSongs.map(song => {
                const isSelected = selectedSong?.id === song.id;
                const isFavorite = favorites.includes(song.id);
                return (
                  <div
                    key={song.id}
                    onClick={() => setSelectedSong(song)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 group ${
                      isSelected
                        ? isDarkMode
                          ? 'bg-soph-gold/10 border-soph-gold/40'
                          : 'bg-amber-500/10 border-amber-500/30'
                        : isDarkMode
                          ? 'bg-soph-card border-soph-gold/10 hover:border-soph-gold/30'
                          : 'bg-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center transition-all ${
                        isSelected
                          ? isDarkMode
                            ? 'bg-soph-gold text-soph-bg animate-pulse'
                            : 'bg-amber-500 text-slate-950'
                          : isDarkMode
                            ? 'bg-soph-bg text-gray-400 group-hover:text-soph-gold group-hover:bg-soph-gold/10'
                            : 'bg-slate-50 text-slate-400 group-hover:text-amber-500 group-hover:bg-amber-500/10'
                      }`}>
                        {isSelected ? <Volume2 className="w-4 h-4" /> : <Music className="w-4 h-4" />}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className={`text-xs font-bold leading-tight truncate ${
                            isSelected 
                              ? isDarkMode ? 'text-soph-gold' : 'text-slate-950'
                              : isDarkMode ? 'text-white' : 'text-slate-900'
                          }`}>
                            {song.title}
                          </h4>
                          {isFavorite && (
                            <Heart className="w-3 h-3 text-rose-500 fill-current shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <p className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">{song.artist}</p>
                          <span className="text-[8px] text-slate-300 dark:text-slate-600">•</span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                            song.type === 'worship'
                              ? 'bg-blue-500/10 text-blue-500'
                              : song.type === 'praise'
                                ? 'bg-amber-500/10 text-amber-500'
                                : 'bg-emerald-500/10 text-emerald-500'
                          }`}>
                            {song.type}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {song.lyrics && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSong(song);
                            setIsLyricsModalOpen(true);
                          }}
                          className={`px-2 py-1 rounded-lg border flex items-center gap-1 text-[8px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
                            isDarkMode
                              ? 'bg-soph-gold/10 border-soph-gold/20 text-soph-gold hover:bg-soph-gold/25'
                              : 'bg-amber-500/10 border-amber-500/20 text-amber-600 hover:bg-amber-500/25'
                          }`}
                          title="View Full Lyrics"
                        >
                          <Music className="w-2.5 h-2.5" />
                          <span>Lyrics</span>
                        </button>
                      )}
                      <span className="text-[9px] text-slate-400 font-mono font-bold">{song.duration}</span>
                      <ChevronLeft className="w-4 h-4 rotate-180 text-slate-300 dark:text-slate-600" />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 space-y-2">
                <Music className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto animate-bounce" />
                <p className="text-xs font-bold text-slate-400">No worship songs match your criteria.</p>
                <button 
                  onClick={() => { setSearchQuery(""); setSelectedCategory("all"); setSelectedType("all"); }}
                  className={`text-[10px] uppercase tracking-wider font-extrabold ${isDarkMode ? 'text-soph-gold' : 'text-amber-600'}`}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Full-Screen Lyrics Sheet / Bottom Drawer */}
      <AnimatePresence>
        {isLyricsModalOpen && selectedSong && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className={`absolute inset-0 z-50 flex flex-col ${
              isDarkMode ? 'bg-soph-bg/98' : 'bg-white/98'
            } backdrop-blur-md`}
          >
            {/* Glow effects for dark mode */}
            {isDarkMode && (
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 bg-soph-gold/10 rounded-full blur-[100px] pointer-events-none" />
            )}

            {/* Sheet Drag Handle Indicator */}
            <div className="h-6 flex items-center justify-center shrink-0">
              <div className="w-12 h-1 bg-slate-300 dark:bg-soph-gold/20 rounded-full" />
            </div>

            {/* Header */}
            <div className="px-5 pb-3 flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`inline-flex items-center gap-1 text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full ${
                    selectedSong.category === 'telugu' ? 'bg-red-500/10 text-red-500' :
                    selectedSong.category === 'hindi' ? 'bg-blue-500/10 text-blue-500' :
                    'bg-emerald-500/10 text-emerald-500'
                  }`}>
                    {selectedSong.category === 'telugu' ? 'Telugu' :
                     selectedSong.category === 'hindi' ? 'Hindi' : 'English'} Sing-Along
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full ${
                    selectedSong.type === 'worship' ? 'bg-blue-500/10 text-blue-500' :
                    selectedSong.type === 'praise' ? 'bg-amber-500/10 text-amber-500' :
                    'bg-emerald-500/10 text-emerald-500'
                  }`}>
                    {selectedSong.type}
                  </span>
                </div>
                <h2 className={`font-display font-black text-lg leading-tight mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {selectedSong.title}
                </h2>
                <p className="text-[10px] text-slate-400 font-bold">{selectedSong.artist}</p>
              </div>

              <button
                onClick={() => setIsLyricsModalOpen(false)}
                className={`p-2.5 rounded-full transition-all cursor-pointer ${
                  isDarkMode 
                    ? 'bg-soph-item text-gray-400 hover:text-white' 
                    : 'bg-slate-100 text-slate-500 hover:text-slate-900'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Controls: Zoom In / Zoom Out / Copy / Favorite */}
            <div className={`px-5 py-2.5 border-y flex items-center justify-between gap-4 text-xs shrink-0 ${
              isDarkMode ? 'border-soph-gold/10 bg-soph-card/30' : 'border-slate-100 bg-slate-50'
            }`}>
              {/* Font controls */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Text:</span>
                <div className="flex items-center bg-slate-200/50 dark:bg-soph-item rounded-lg p-0.5">
                  <button
                    onClick={() => setLyricsFontSize(prev => Math.max(12, prev - 2))}
                    disabled={lyricsFontSize <= 12}
                    className={`p-1.5 rounded-md transition-colors ${
                      lyricsFontSize <= 12 ? 'opacity-40' : 'hover:bg-slate-300 dark:hover:bg-soph-gold/20'
                    }`}
                    title="Decrease text size"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[11px] font-mono font-bold px-2 w-8 text-center">{lyricsFontSize}px</span>
                  <button
                    onClick={() => setLyricsFontSize(prev => Math.min(24, prev + 2))}
                    disabled={lyricsFontSize >= 24}
                    className={`p-1.5 rounded-md transition-colors ${
                      lyricsFontSize >= 24 ? 'opacity-40' : 'hover:bg-slate-300 dark:hover:bg-soph-gold/20'
                    }`}
                    title="Increase text size"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action icons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyLyrics(selectedSong.lyrics || '')}
                  className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 font-bold tracking-tight text-[10px] transition-all cursor-pointer ${
                    copied
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                      : isDarkMode
                        ? 'bg-soph-item/40 border-soph-gold/15 text-gray-300 hover:text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  onClick={(e) => toggleFavorite(selectedSong.id, e)}
                  className={`p-2 rounded-xl border transition-all cursor-pointer ${
                    favorites.includes(selectedSong.id)
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                      : isDarkMode
                        ? 'bg-soph-item/40 border-soph-gold/15 text-gray-400 hover:text-white'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <Heart className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>

            {/* Scrollable Lyrics Container */}
            <div className="flex-1 overflow-y-auto px-6 py-8 no-scrollbar space-y-8 flex flex-col items-center">
              {selectedSong.lyrics ? (
                <div 
                  style={{ fontSize: `${lyricsFontSize}px` }} 
                  className="text-center font-sans leading-relaxed space-y-6 whitespace-pre-line text-slate-800 dark:text-gray-100 max-w-md transition-all duration-200 tracking-wide select-none"
                >
                  {selectedSong.lyrics}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2">
                  <Music className="w-8 h-8 text-slate-300 dark:text-slate-700 animate-bounce" />
                  <p className="text-xs font-bold text-slate-400">No lyrics available for this worship song.</p>
                </div>
              )}
            </div>

            {/* Bottom Mini Player Helper */}
            <div className={`p-4 border-t flex items-center justify-between gap-3 shrink-0 ${
              isDarkMode ? 'bg-soph-card border-soph-gold/10' : 'bg-slate-50 border-slate-100'
            }`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 bg-red-500/10 text-red-500 rounded-lg flex items-center justify-center animate-pulse">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold truncate">{selectedSong.title}</h4>
                  <p className="text-[10px] text-slate-400 font-medium truncate">Playing Live in Background</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Visual spectrum equalizer bars */}
                <div className="flex items-end gap-0.5 h-4 px-2">
                  <span className="w-0.5 h-3 bg-red-500 animate-pulse"></span>
                  <span className="w-0.5 h-4 bg-red-500 animate-pulse delay-75"></span>
                  <span className="w-0.5 h-2 bg-red-500 animate-pulse delay-150"></span>
                  <span className="w-0.5 h-3.5 bg-red-500 animate-pulse"></span>
                </div>
                <button
                  onClick={() => setIsLyricsModalOpen(false)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-slate-900 text-white'
                  }`}
                >
                  Minimize
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
