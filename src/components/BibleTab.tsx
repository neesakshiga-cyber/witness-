import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  RotateCw, 
  Bookmark, 
  BookmarkCheck, 
  Share2, 
  Edit3, 
  Trash2, 
  Search,
  BookMarked,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BIBLE_VERSES } from '../data/bibleVerses';
import { BibleVerse } from '../types';
import pastorPhoto from '../assets/images/pastor_srikanth_kavali_1783745551196.jpg';
import { useLanguage } from '../context/LanguageContext';

interface BibleTabProps {
  isDarkMode: boolean;
  isOffline: boolean;
}

// Popular reading chapters for the library
const SCRIPTURE_LIBRARY = [
  {
    title: "Psalm 23",
    description: "The Divine Shepherd",
    verses: [
      { num: 1, text: "The Lord is my shepherd, I lack nothing." },
      { num: 2, text: "He makes me lie down in green pastures, he leads me beside quiet waters," },
      { num: 3, text: "he refreshes my soul. He guides me along the right paths for his name’s sake." },
      { num: 4, text: "Even though I walk through the darkest valley, I will fear no evil, for you are with me; your rod and your staff, they comfort me." },
      { num: 5, text: "You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows." },
      { num: 6, text: "Surely your goodness and love will follow me all the days of my life, and I will dwell in the house of the Lord forever." }
    ]
  },
  {
    title: "Psalm 91",
    description: "The Shelter of the Most High",
    verses: [
      { num: 1, text: "Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty." },
      { num: 2, text: "I will say of the Lord, 'He is my refuge and my fortress, my God, in whom I trust.'" },
      { num: 3, text: "Surely he will save you from the fowler’s snare and from the deadly pestilence." },
      { num: 4, text: "He will cover you with his feathers, and under his wings you will find refuge; his faithfulness will be your shield and rampart." },
      { num: 5, text: "You will not fear the terror of night, nor the arrow that flies by day," },
      { num: 6, text: "nor the pestilence that stalks in the darkness, nor the plague that destroys at midday." }
    ]
  },
  {
    title: "Matthew 6:25-34",
    description: "Do Not Worry About Tomorrow",
    verses: [
      { num: 25, text: "Therefore I tell you, do not worry about your life, what you will eat or drink; or about your body, what you will wear. Is not life more than food, and the body more than clothes?" },
      { num: 26, text: "Look at the birds of the air; they do not sow or reap or store away in barns, and yet your heavenly Father feeds them. Are you not much more valuable than they?" },
      { num: 27, text: "Can any one of you by worrying add a single hour to your life?" },
      { num: 33, text: "But seek first his kingdom and his righteousness, and all these things will be given to you as well." },
      { num: 34, text: "Therefore do not worry about tomorrow, for tomorrow will worry about itself. Each day has enough trouble of its own." }
    ]
  }
];

export default function BibleTab({ isDarkMode, isOffline }: BibleTabProps) {
  const { t } = useLanguage();
  const [selectedVerse, setSelectedVerse] = useState<BibleVerse>(BIBLE_VERSES[0]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeSubTab, setActiveSubTab] = useState<'daily' | 'read' | 'notes'>('daily');
  
  // Bookmarked verses saved in state
  const [bookmarks, setBookmarks] = useState<BibleVerse[]>([]);
  
  // Custom reflections notes
  const [noteText, setNoteText] = useState<string>("");
  const [savedNotes, setSavedNotes] = useState<{ id: string; verse: string; note: string; date: string }[]>([]);

  // Selected reading chapter
  const [selectedChapter, setSelectedChapter] = useState(SCRIPTURE_LIBRARY[0]);

  // Load bookmarks and notes from localStorage on mount
  useEffect(() => {
    try {
      const storedBookmarks = localStorage.getItem('witness_bible_bookmarks');
      if (storedBookmarks) setBookmarks(JSON.parse(storedBookmarks));

      const storedNotes = localStorage.getItem('witness_bible_notes');
      if (storedNotes) setSavedNotes(JSON.parse(storedNotes));
    } catch (e) {
      // LocalStorage access issues inside some iframe contexts
    }
  }, []);

  // Sync bookmarks
  const toggleBookmark = (verse: BibleVerse) => {
    const exists = bookmarks.some(b => b.text === verse.text);
    let newBookmarks: BibleVerse[] = [];
    if (exists) {
      newBookmarks = bookmarks.filter(b => b.text !== verse.text);
    } else {
      newBookmarks = [...bookmarks, verse];
    }
    setBookmarks(newBookmarks);
    try {
      localStorage.setItem('witness_bible_bookmarks', JSON.stringify(newBookmarks));
    } catch (e) {}
  };

  // Refresh verse function
  const handleRefresh = () => {
    setIsRefreshing(true);
    
    // Animate spinner and pick a random verse different from the current one
    setTimeout(() => {
      let filteredVerses = BIBLE_VERSES;
      if (activeCategory !== "All") {
        filteredVerses = BIBLE_VERSES.filter(v => v.category === activeCategory);
      }
      
      // If we only have 1 verse in this category, pick it, otherwise find a new one
      let randomVerse = selectedVerse;
      if (filteredVerses.length > 1) {
        const otherVerses = filteredVerses.filter(v => v.text !== selectedVerse.text);
        randomVerse = otherVerses[Math.floor(Math.random() * otherVerses.length)];
      } else if (filteredVerses.length === 1) {
        randomVerse = filteredVerses[0];
      } else {
        randomVerse = BIBLE_VERSES[Math.floor(Math.random() * BIBLE_VERSES.length)];
      }
      
      setSelectedVerse(randomVerse);
      setIsRefreshing(false);
    }, 600);
  };

  // Switch category
  const selectCategory = (category: string) => {
    setActiveCategory(category);
    let filtered = BIBLE_VERSES;
    if (category !== "All") {
      filtered = BIBLE_VERSES.filter(v => v.category === category);
    }
    if (filtered.length > 0) {
      setSelectedVerse(filtered[0]);
    }
  };

  // Handle saving personal journaling note
  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    
    const newNote = {
      id: `note-${Date.now()}`,
      verse: `${selectedVerse.book} ${selectedVerse.chapter}:${selectedVerse.verse}`,
      note: noteText,
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    };
    
    const updated = [newNote, ...savedNotes];
    setSavedNotes(updated);
    setNoteText("");
    try {
      localStorage.setItem('witness_bible_notes', JSON.stringify(updated));
    } catch (e) {}
    
    // Jump to notes display
    setActiveSubTab('notes');
  };

  const handleDeleteNote = (id: string) => {
    const updated = savedNotes.filter(n => n.id !== id);
    setSavedNotes(updated);
    try {
      localStorage.setItem('witness_bible_notes', JSON.stringify(updated));
    } catch (e) {}
  };

  // List of unique categories + All
  const categories = ["All", "Peace", "Strength", "Grace", "Courage", "Hope", "Faithfulness"];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      
      {/* Sub tabs header */}
      <div className={`flex p-1.5 border-b ${isDarkMode ? 'bg-soph-bg border-soph-gold/25' : 'bg-slate-900/10 border-slate-100'}`}>
        <button
          onClick={() => setActiveSubTab('daily')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeSubTab === 'daily' ? (isDarkMode ? 'bg-soph-gold text-soph-bg shadow-sm' : 'bg-amber-500 text-slate-950 shadow-sm') : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'}`}
        >
          Daily Verse
        </button>
        <button
          onClick={() => setActiveSubTab('read')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeSubTab === 'read' ? (isDarkMode ? 'bg-soph-gold text-soph-bg shadow-sm' : 'bg-amber-500 text-slate-950 shadow-sm') : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'}`}
        >
          Scripture Library
        </button>
        <button
          onClick={() => setActiveSubTab('notes')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeSubTab === 'notes' ? (isDarkMode ? 'bg-soph-gold text-soph-bg shadow-sm' : 'bg-amber-500 text-slate-950 shadow-sm') : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'}`}
        >
          My Journal ({savedNotes.length})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
        <AnimatePresence mode="wait">
          
          {/* --- SUB-TAB: DAILY BIBLE VERSE --- */}
          {activeSubTab === 'daily' && (
            <motion.div
              key="daily"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-5 pt-4 space-y-6"
            >
              {/* Category selector capsules */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                {categories.map(cat => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => selectCategory(cat)}
                      className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition-all cursor-pointer shrink-0 border ${
                        isActive 
                          ? isDarkMode 
                            ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-md'
                            : 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                          : isDarkMode 
                            ? 'bg-soph-card text-gray-400 border-soph-gold/15 hover:text-soph-gold hover:border-soph-gold/30'
                            : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Scripture Card */}
              <div className={`relative rounded-3xl p-6.5 border shadow-xl overflow-hidden gold-glow ${isDarkMode ? 'bg-gradient-to-br from-soph-card to-soph-item border-soph-gold/25' : 'bg-gradient-to-br from-indigo-900 to-indigo-950 text-white border-white/10'}`}>
                
                {/* Visual watermark cross */}
                <div className={`absolute top-4 right-4 pointer-events-none ${isDarkMode ? 'text-soph-gold/5' : 'text-white/5'}`}>
                  <BookOpen className="w-40 h-40" />
                </div>

                <div className="flex justify-between items-center mb-6 relative z-10">
                  <span className={`text-[9px] uppercase tracking-widest font-black ${isDarkMode ? 'text-soph-gold bg-soph-gold/10 border border-soph-gold/20' : 'text-amber-400 bg-amber-400/10 border border-amber-400/20'} px-2 py-0.5 rounded-md`}>
                    Category: {selectedVerse.category}
                  </span>
                  
                  <div className="flex items-center gap-1">
                    {/* Bookmark Toggle */}
                    <button 
                      onClick={() => toggleBookmark(selectedVerse)}
                      className={`p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors ${isDarkMode ? 'hover:text-soph-gold' : ''}`}
                      title="Save Scripture"
                    >
                      {bookmarks.some(b => b.text === selectedVerse.text) ? (
                        <BookmarkCheck className={`w-4 h-4 ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`} />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                    
                    {/* Refresh Button */}
                    <button 
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-all active:rotate-45 disabled:opacity-50"
                      title="Next Verse"
                    >
                      <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Verse Text */}
                <div className="min-h-24 flex items-center mb-6">
                  <p className="font-serif italic text-base sm:text-lg text-slate-100 leading-relaxed text-center w-full">
                    &ldquo;{selectedVerse.text}&rdquo;
                  </p>
                </div>

                {/* Verse Reference */}
                <div className="text-center">
                  <h4 className={`font-display font-black tracking-wider text-base ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`}>
                    {selectedVerse.book} {selectedVerse.chapter}:{selectedVerse.verse}
                  </h4>
                  <p className="text-[10px] text-slate-300 font-medium tracking-widest mt-0.5 uppercase">King James Version / NIV</p>
                </div>
              </div>

              {/* Pastor's Devotional Reflection */}
              {selectedVerse.reflection && (
                <div className={`rounded-3xl p-5 border shadow-sm ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
                  <div className={`flex items-center gap-2 border-b pb-3 mb-3 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
                    <div className={`w-8 h-8 rounded-full overflow-hidden shrink-0 border ${isDarkMode ? 'border-soph-gold' : 'border-amber-400'}`}>
                      <img 
                        src={pastorPhoto} 
                        alt="Pastor Srikanth Kavali" 
                        className="w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <h4 className={`text-xs font-black leading-tight ${isDarkMode ? 'text-soph-gold' : 'text-slate-900 dark:text-white'}`}>
                        {t('reflection_title')}
                      </h4>
                      <p className="text-[9px] text-slate-400 font-medium">{t('reflection_by')}</p>
                    </div>
                  </div>
                  <p className={`text-xs leading-relaxed italic ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                    &ldquo;{selectedVerse.reflection}&rdquo;
                  </p>
                </div>
              )}

              {/* Personal Reflection Notepad */}
              <div className={`rounded-3xl p-5 border shadow-sm space-y-3 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
                <div className="flex items-center gap-2">
                  <Edit3 className={`w-4 h-4 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                  <h4 className={`text-xs font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    Selah: Write Your Reflection
                  </h4>
                </div>
                
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="What is the Holy Spirit speaking to you through this scripture? Write your private notes or prayer here..."
                  className={`w-full h-24 p-3 rounded-2xl border text-xs placeholder-slate-400 focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-item border-soph-gold/15 text-gray-200 focus:ring-soph-gold' : 'bg-slate-50 border-slate-100 text-slate-700 focus:ring-amber-500'}`}
                />

                <button
                  onClick={handleSaveNote}
                  disabled={!noteText.trim()}
                  className={`w-full py-2.5 disabled:opacity-50 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'}`}
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  Save Note to Journal
                </button>
              </div>
            </motion.div>
          )}

          {/* --- SUB-TAB: FULL SCRIPTURE READING LIBRARY --- */}
          {activeSubTab === 'read' && (
            <motion.div
              key="read"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-5 pt-4 space-y-6"
            >
              {/* Select chapter list */}
              <div className="grid grid-cols-3 gap-2">
                {SCRIPTURE_LIBRARY.map(chap => {
                  const isActive = selectedChapter.title === chap.title;
                  return (
                    <button
                      key={chap.title}
                      onClick={() => setSelectedChapter(chap)}
                      className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                        isActive
                          ? isDarkMode 
                            ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-md'
                            : 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                          : isDarkMode 
                            ? 'bg-soph-card border-soph-gold/15 text-gray-300 hover:text-soph-gold'
                            : 'bg-white border-slate-100 text-slate-700'
                      }`}
                    >
                      <span className="text-xs font-extrabold block">{chap.title}</span>
                      <span className="text-[8px] opacity-75 truncate block">{chap.description}</span>
                    </button>
                  );
                })}
              </div>

              {/* Styled chapter display */}
              <div className={`rounded-3xl p-6 border shadow-sm space-y-5 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
                <div className={`text-center border-b pb-4 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
                  <h3 className={`font-serif font-black text-lg ${isDarkMode ? 'text-white' : 'text-slate-950'}`}>{selectedChapter.title}</h3>
                  <p className={`text-xs font-medium tracking-wide mt-0.5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`}>{selectedChapter.description}</p>
                </div>
                
                <div className="space-y-4 max-h-[350px] overflow-y-auto no-scrollbar pr-1">
                  {selectedChapter.verses.map(v => (
                    <div key={v.num} className="flex gap-3 items-start text-xs leading-relaxed">
                      <span className={`font-mono font-bold shrink-0 mt-0.5 w-4 text-right ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`}>{v.num}</span>
                      <p className={isDarkMode ? 'text-gray-300' : 'text-slate-750'}>{v.text}</p>
                    </div>
                  ))}
                </div>

                <div className={`pt-2 border-t flex justify-between items-center text-[10px] text-slate-400 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
                  <span>Witness Church Bible Ministry</span>
                  <span>KJV / NIV Study Tool</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* --- SUB-TAB: PERSONAL REFLECTION JOURNAL --- */}
          {activeSubTab === 'notes' && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-5 pt-4 space-y-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Heart className={`w-5 h-5 animate-pulse ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                <div>
                  <h3 className={`font-display font-black text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>My Reflection Journal</h3>
                  <p className="text-[10px] text-slate-400">Your personal private study diaries</p>
                </div>
              </div>

              {savedNotes.length === 0 ? (
                <div className={`h-64 flex flex-col items-center justify-center gap-2 text-center rounded-3xl border p-6 ${isDarkMode ? 'bg-soph-card border-soph-gold/20 text-gray-400' : 'bg-white border-slate-100 text-slate-400'}`}>
                  <Edit3 className={`w-10 h-10 opacity-30 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                  <h4 className={`font-extrabold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Journal is Empty</h4>
                  <p className="text-xs max-w-xs leading-relaxed">Read a daily verse, write down what God is teaching you, and save it here to keep a private spiritual record!</p>
                  <button 
                    onClick={() => setActiveSubTab('daily')}
                    className={`mt-2 text-xs font-bold hover:underline cursor-pointer ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`}
                  >
                    View Verses Now
                  </button>
                </div>
              ) : (
                <div className="space-y-4.5">
                  {savedNotes.map(note => (
                    <div 
                      key={note.id}
                      className={`p-4 rounded-2xl border shadow-xs space-y-2 relative ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}
                    >
                      <button 
                        onClick={() => handleDeleteNote(note.id)}
                        className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors cursor-pointer p-1"
                        title="Delete journal entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      
                      <span className={`text-[9px] uppercase tracking-wider font-extrabold ${isDarkMode ? 'text-soph-gold' : 'text-indigo-600'}`}>
                        {note.verse}
                      </span>
                      
                      <p className={`text-xs leading-relaxed font-serif pr-6 ${isDarkMode ? 'text-gray-300' : 'text-slate-700'}`}>
                        &ldquo;{note.note}&rdquo;
                      </p>
                      
                      <span className={`text-[9px] text-slate-400 font-mono block pt-1 border-t ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-50'}`}>
                        Recorded on {note.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
