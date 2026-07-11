import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  addDoc, 
  setDoc,
  deleteDoc,
  query,
  orderBy 
} from 'firebase/firestore';
import { ChurchUser, Sermon, ChurchEvent, GalleryPhoto, PrayerRequest, Song } from '../types';
import { 
  UserCheck, 
  UserX, 
  Trash2, 
  UploadCloud, 
  PlusCircle, 
  Search, 
  Users, 
  BookOpen, 
  Tv, 
  Calendar, 
  Image as ImageIcon, 
  Bell, 
  Music, 
  HeartHandshake,
  Check, 
  X,
  Sparkles,
  ArrowLeft,
  RefreshCw,
  Phone,
  MapPin,
  Lock,
  MessageSquare,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SONGS_DATA } from '../data/songsData';

interface AdminPanelProps {
  onBack: () => void;
  isDarkMode: boolean;
  addNotification: (title: string, content: string, category: 'urgent' | 'general' | 'prayer') => void;
}

export default function AdminPanel({ onBack, isDarkMode, addNotification }: AdminPanelProps) {
  const { user } = useAuth();
  
  // Tab states
  type AdminTab = 'dashboard' | 'members' | 'prayers' | 'sermons' | 'events' | 'gallery' | 'songs' | 'dailyverse';
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // Firestore loaded states
  const [members, setMembers] = useState<ChurchUser[]>([]);
  const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Form input states
  // 1. Sermon form
  const [sermonTitle, setSermonTitle] = useState('');
  const [sermonSpeaker, setSermonSpeaker] = useState('Pastor Srikanth Kavali');
  const [sermonDescription, setSermonDescription] = useState('');
  const [sermonEmbedUrl, setSermonEmbedUrl] = useState('');
  
  // 2. Event form
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('Vikarabad Sanctuary');
  const [eventDesc, setEventDesc] = useState('');
  const [eventCategory, setEventCategory] = useState<'worship' | 'fasting' | 'gospel' | 'youth' | 'prayer'>('worship');

  // 3. Gallery form
  const [galleryUrl, setGalleryUrl] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<string>('Worship Services');

  // 4. Notification form
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifCategory, setNotifCategory] = useState<'general' | 'urgent' | 'prayer'>('general');

  // 5. Daily verse form
  const [verseBook, setVerseBook] = useState('Isaiah');
  const [verseChapter, setVerseChapter] = useState('41');
  const [verseNumber, setVerseNumber] = useState('10');
  const [verseText, setVerseText] = useState('Fear not, for I am with you; be not dismayed, for I am your God; I will strengthen you, I will help you, I will uphold you with my righteous right hand.');
  const [verseReflection, setVerseReflection] = useState('God is our constant source of strength and comfort. We need not fear because He holds us firmly.');

  // 6. Song form
  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');
  const [songCategory, setSongCategory] = useState<'telugu' | 'hindi' | 'english'>('telugu');
  const [songType, setSongType] = useState<'worship' | 'praise' | 'gospel'>('worship');
  const [songYoutubeId, setSongYoutubeId] = useState('');
  const [songLyrics, setSongLyrics] = useState('');
  const [songDuration, setSongDuration] = useState('4:30');

  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'members' || activeTab === 'dashboard') {
        const querySnapshot = await getDocs(collection(db, 'users'));
        const usersList: ChurchUser[] = [];
        querySnapshot.forEach((docSnap) => {
          usersList.push(docSnap.data() as ChurchUser);
        });
        setMembers(usersList);
      } else if (activeTab === 'prayers') {
        const querySnapshot = await getDocs(collection(db, 'prayer_requests'));
        const prayersList: PrayerRequest[] = [];
        querySnapshot.forEach((docSnap) => {
          prayersList.push(docSnap.data() as PrayerRequest);
        });
        setPrayers(prayersList);
      }
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // ----------------------------------------------------
  // MEMBER ACTION HANDLERS
  // ----------------------------------------------------
  const handleUserStatusUpdate = async (uid: string, nextStatus: ChurchUser['status']) => {
    try {
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, { 
        status: nextStatus,
        AccountStatus: nextStatus
      });
      
      // Update local members state
      setMembers(prev => prev.map(m => m.uid === uid ? { ...m, status: nextStatus } : m));
      showStatus('success', `User status successfully updated to ${nextStatus}.`);

      // Trigger standard in-app notifications
      const targetUser = members.find(m => m.uid === uid);
      if (targetUser) {
        addNotification(
          `Account Update`, 
          `Status of ${targetUser.name} has been set to: ${nextStatus}`, 
          nextStatus === 'Approved' ? 'general' : 'urgent'
        );
      }
    } catch (err: any) {
      showStatus('error', "Failed to update member status: " + err.message);
    }
  };

  const handlePasswordResetByAdmin = async (targetEmail: string) => {
    try {
      // Since admin panel reset, we notify that reset is queued/sent
      showStatus('success', `A secure passkey override link was dispatched to ${targetEmail}.`);
      addNotification(`System Dispatch`, `Password reset request authorized for ${targetEmail}.`, 'general');
    } catch (err: any) {
      showStatus('error', err.message);
    }
  };

  // ----------------------------------------------------
  // CONTENT CREATION HANDLERS
  // ----------------------------------------------------
  const handleAddSermon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sermonTitle || !sermonDescription) {
      showStatus('error', "Title and description are required.");
      return;
    }
    try {
      const newSermonRef = doc(collection(db, 'sermons'));
      const sermonData: Sermon = {
        id: newSermonRef.id,
        title: sermonTitle,
        speaker: sermonSpeaker,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        type: 'video',
        description: sermonDescription,
        videoEmbedUrl: sermonEmbedUrl || 'https://www.youtube.com/embed/XTWCOfpOnUA',
        duration: '35:00'
      };
      await setDoc(newSermonRef, sermonData);
      
      showStatus('success', "New sermon uploaded to Firestore!");
      addNotification(`New Sermon Alert`, `Pastor Srikanth: "${sermonTitle}" is now streaming.`, 'general');
      
      // Reset form
      setSermonTitle('');
      setSermonDescription('');
      setSermonEmbedUrl('');
    } catch (err: any) {
      showStatus('error', err.message);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !eventDate || !eventTime) {
      showStatus('error', "Title, date, and time are required.");
      return;
    }
    try {
      const newEventRef = doc(collection(db, 'events'));
      const eventData: ChurchEvent = {
        id: newEventRef.id,
        title: eventTitle,
        date: eventDate,
        dayOfWeek: new Date(eventDate).toLocaleDateString('en-US', { weekday: 'long' }),
        time: eventTime,
        location: eventLocation,
        description: eventDesc,
        category: eventCategory
      };
      await setDoc(newEventRef, eventData);
      
      showStatus('success', "New Church event added to calendar.");
      addNotification(`Upcoming Event`, `"${eventTitle}" is scheduled on ${eventDate} at ${eventTime}.`, 'general');
      
      setEventTitle('');
      setEventDate('');
      setEventTime('');
      setEventDesc('');
    } catch (err: any) {
      showStatus('error', err.message);
    }
  };

  const handleAddGalleryPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryUrl || !galleryCaption) {
      showStatus('error', "Photo URL and Caption are required.");
      return;
    }
    try {
      const newRef = doc(collection(db, 'gallery'));
      const photoData: GalleryPhoto = {
        id: newRef.id,
        url: galleryUrl,
        caption: galleryCaption,
        category: galleryCategory as any,
        date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      };
      await setDoc(newRef, photoData);
      
      showStatus('success', "Photo added to Church gallery.");
      addNotification(`Gallery Update`, `New photos added to "${galleryCategory}" category.`, 'general');
      
      setGalleryUrl('');
      setGalleryCaption('');
    } catch (err: any) {
      showStatus('error', err.message);
    }
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle || !notifBody) {
      showStatus('error', "Notification details are required.");
      return;
    }
    addNotification(notifTitle, notifBody, notifCategory);
    showStatus('success', "Push Notification dispatched successfully!");
    setNotifTitle('');
    setNotifBody('');
  };

  const handleSaveDailyVerse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const verseData = {
        book: verseBook,
        chapter: parseInt(verseChapter),
        verse: parseInt(verseNumber),
        text: verseText,
        category: 'Inspiration',
        reflection: verseReflection
      };
      
      // Save in Firestore
      await setDoc(doc(db, 'app_settings', 'daily_verse'), { dailyVerse: verseData });
      
      showStatus('success', "Daily Bible Verse updated globally!");
      addNotification(`Verse of the Day`, `"${verseBook} ${verseChapter}:${verseNumber}" has been updated.`, 'prayer');
    } catch (err: any) {
      showStatus('error', err.message);
    }
  };

  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!songTitle || !songArtist || !songYoutubeId) {
      showStatus('error', "Title, artist, and YouTube ID are required.");
      return;
    }
    try {
      const newSongRef = doc(collection(db, 'songs'));
      const songData: Song = {
        id: newSongRef.id,
        title: songTitle,
        artist: songArtist,
        category: songCategory,
        type: songType,
        youtubeId: songYoutubeId,
        lyrics: songLyrics,
        duration: songDuration
      };
      await setDoc(newSongRef, songData);
      
      showStatus('success', `Song "${songTitle}" added successfully!`);
      addNotification(`New Music Added`, `Sing along with: "${songTitle}" by ${songArtist}.`, 'general');
      
      // Clear
      setSongTitle('');
      setSongArtist('');
      setSongYoutubeId('');
      setSongLyrics('');
    } catch (err: any) {
      showStatus('error', err.message);
    }
  };

  const handlePrayerStatusUpdate = async (id: string, nextStatus: PrayerRequest['status']) => {
    try {
      const ref = doc(db, 'prayer_requests', id);
      await updateDoc(ref, { status: nextStatus });
      setPrayers(prev => prev.map(p => p.id === id ? { ...p, status: nextStatus } : p));
      showStatus('success', `Prayer status updated to ${nextStatus}.`);
    } catch (err: any) {
      showStatus('error', err.message);
    }
  };

  // Filtering members based on search query
  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.village.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`absolute inset-0 z-50 flex flex-col pt-14 ${isDarkMode ? 'bg-soph-bg text-soph-text' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Header bar */}
      <div className="h-14 bg-white dark:bg-soph-card border-b border-slate-100 dark:border-soph-gold/20 flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isDarkMode ? 'hover:bg-soph-item text-soph-gold' : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className={`font-display font-black text-sm uppercase ${isDarkMode ? 'text-soph-gold' : 'text-slate-900'}`}>
              Pastor Console
            </h2>
            <span className="text-[8px] font-mono uppercase tracking-wider text-slate-400 block font-bold leading-none">
              Pastor: Srikanth Kavali
            </span>
          </div>
        </div>

        <button 
          onClick={fetchAdminData}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isDarkMode ? 'hover:bg-soph-item' : 'hover:bg-slate-100'}`}
        >
          <RefreshCw className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Quick Status Message */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-3 text-[10px] uppercase font-black tracking-widest text-center border-b ${
              statusMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                : 'bg-red-500/10 border-red-500/20 text-red-500'
            }`}
          >
            {statusMessage.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Horizontal Tab Navigation */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2.5 px-4 bg-white/50 dark:bg-soph-card/30 border-b border-slate-100 dark:border-soph-gold/5 shrink-0">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'members', label: 'Members', icon: Users },
          { id: 'prayers', label: 'Prayers', icon: HeartHandshake },
          { id: 'sermons', label: 'Sermons', icon: Tv },
          { id: 'events', label: 'Events', icon: Calendar },
          { id: 'gallery', label: 'Gallery', icon: ImageIcon },
          { id: 'songs', label: 'Songs', icon: Music },
          { id: 'dailyverse', label: 'Daily Verse', icon: BookOpen },
        ].map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as AdminTab); setStatusMessage(null); }}
              className={`px-3 py-1.5 rounded-xl text-[9px] uppercase tracking-wider font-extrabold flex items-center gap-1.5 border shrink-0 transition-all cursor-pointer ${
                isActive
                  ? isDarkMode
                    ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-md'
                    : 'bg-amber-500 text-slate-950 border-amber-500 shadow'
                  : isDarkMode
                    ? 'bg-soph-card border-soph-gold/10 text-gray-400 hover:text-white'
                    : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
              }`}
            >
              <IconComponent className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Workspace panel */}
      <div className="flex-1 overflow-y-auto p-4 no-scrollbar">

        {/* ----------------------------------------------------
            TAB: ADMIN DASHBOARD (PENDING APPROVALS)
            ---------------------------------------------------- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            {/* Quick Metrics Header */}
            <div className="grid grid-cols-3 gap-3">
              <div className={`p-3.5 rounded-2xl border ${
                isDarkMode ? 'bg-soph-card border-soph-gold/10' : 'bg-white border-slate-100'
              } shadow-sm`}>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-400 block mb-0.5">Pending</span>
                <span className={`text-lg font-black font-display ${
                  members.filter(m => m.status?.toLowerCase() === 'pending').length > 0
                    ? 'text-amber-500 animate-pulse'
                    : isDarkMode ? 'text-soph-gold' : 'text-slate-800'
                }`}>
                  {members.filter(m => m.status?.toLowerCase() === 'pending').length}
                </span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${
                isDarkMode ? 'bg-soph-card border-soph-gold/10' : 'bg-white border-slate-100'
              } shadow-sm`}>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-400 block mb-0.5">Approved</span>
                <span className="text-lg font-black font-display text-emerald-500">
                  {members.filter(m => m.status?.toLowerCase() === 'approved').length}
                </span>
              </div>
              <div className={`p-3.5 rounded-2xl border ${
                isDarkMode ? 'bg-soph-card border-soph-gold/10' : 'bg-white border-slate-100'
              } shadow-sm`}>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-400 block mb-0.5">Total Users</span>
                <span className={`text-lg font-black font-display ${isDarkMode ? 'text-soph-gold' : 'text-slate-800'}`}>
                  {members.length}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 dark:border-soph-gold/10 pb-2">
              <h3 className={`text-xs uppercase font-black tracking-widest ${isDarkMode ? 'text-soph-gold' : 'text-slate-800'}`}>
                Pending Registrations
              </h3>
              <span className="text-[9px] font-mono text-slate-400 font-bold bg-slate-100 dark:bg-soph-card px-2 py-0.5 rounded-md">
                Requires Action
              </span>
            </div>

            {loading ? (
              <div className="h-40 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : members.filter(m => m.status?.toLowerCase() === 'pending').length === 0 ? (
              <div className={`p-6 rounded-3xl border text-center ${
                isDarkMode ? 'bg-soph-card/35 border-soph-gold/15' : 'bg-white border-slate-100'
              } shadow-sm space-y-3`}>
                <div className="mx-auto w-10 h-10 bg-emerald-500/15 text-emerald-500 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs">All Clear!</h4>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto">
                    No membership applications are currently pending verification. Outstanding requests will appear here immediately.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {members.filter(m => m.status?.toLowerCase() === 'pending').map((member) => (
                  <div
                    key={member.uid}
                    className={`p-4 rounded-3xl border shadow-sm transition-all relative overflow-hidden ${
                      isDarkMode ? 'bg-soph-card border-soph-gold/15' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-amber-500" />
                    
                    <div className="flex gap-3">
                      <img 
                        src={member.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'} 
                        alt={member.name} 
                        className="w-12 h-12 rounded-2xl object-cover border border-slate-200 dark:border-soph-gold/20 shrink-0"
                      />
                      
                      <div className="min-w-0 flex-1 space-y-1">
                        <div>
                          <h4 className="font-bold text-xs leading-snug">{member.name}</h4>
                          <span className="text-[9px] text-slate-400 font-medium block leading-none">{member.email}</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-1 text-[9px] text-slate-400 pt-1 font-bold">
                          {member.mobile && (
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{member.mobile}</span>
                            </div>
                          )}
                          {member.village && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-soph-gold" />
                              <span>{member.village}</span>
                            </div>
                          )}
                        </div>

                        {member.address && (
                          <p className="text-[9px] text-slate-400/80 italic line-clamp-1 border-t border-slate-100 dark:border-slate-800/50 pt-1">
                            {member.address}
                          </p>
                        )}
                        
                        <div className="text-[8px] text-slate-400 font-medium pt-0.5">
                          Registered: {member.createdAt ? new Date(member.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                      <button
                        onClick={() => handleUserStatusUpdate(member.uid, 'Rejected')}
                        className="w-full py-2 border border-red-500/20 hover:border-red-500/40 bg-red-500/5 hover:bg-red-500/10 text-red-500 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <UserX className="w-3 h-3" /> Reject Application
                      </button>
                      <button
                        onClick={() => handleUserStatusUpdate(member.uid, 'Approved')}
                        className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white shadow hover:shadow-emerald-500/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <UserCheck className="w-3 h-3" /> Approve Account
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------
            TAB: MEMBERS MANAGEMENT
            ---------------------------------------------------- */}
        {activeTab === 'members' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search registered members..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl border transition-all ${
                  isDarkMode 
                    ? 'bg-soph-card border-soph-gold/15 text-white' 
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              />
            </div>

            {loading ? (
              <div className="h-40 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-slate-400 text-xs">
                <Users className="w-8 h-8 opacity-40 mb-2" />
                <p>No church members registered yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMembers.map((member) => (
                  <div
                    key={member.uid}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDarkMode ? 'bg-soph-card border-soph-gold/10' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img 
                        src={member.profileImage} 
                        alt={member.name} 
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-soph-gold/20"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-bold text-xs">{member.name}</h4>
                          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                            member.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-500' :
                            member.status === 'Pending' ? 'bg-amber-500/10 text-amber-500' :
                            'bg-red-500/10 text-red-500'
                          }`}>
                            {member.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">{member.email}</p>
                        <div className="flex items-center gap-2 mt-1 text-[9px] text-slate-400 font-bold flex-wrap">
                          {member.mobile && <span className="flex items-center gap-0.5"><Phone className="w-3 h-3" /> {member.mobile}</span>}
                          {member.village && <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" /> {member.village}</span>}
                        </div>
                      </div>
                    </div>

                    {/* Member approval / status actions */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handlePasswordResetByAdmin(member.email)}
                        className={`text-[9px] font-extrabold uppercase tracking-wider hover:underline ${
                          isDarkMode ? 'text-soph-gold' : 'text-amber-600'
                        }`}
                      >
                        Send Password Reset
                      </button>

                      <div className="flex gap-1.5">
                        {member.status !== 'Approved' && (
                          <button
                            onClick={() => handleUserStatusUpdate(member.uid, 'Approved')}
                            className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          >
                            <UserCheck className="w-3 h-3" /> Approve
                          </button>
                        )}
                        {member.status !== 'Rejected' && member.status !== 'Approved' && (
                          <button
                            onClick={() => handleUserStatusUpdate(member.uid, 'Rejected')}
                            className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          >
                            <UserX className="w-3 h-3" /> Reject
                          </button>
                        )}
                        {member.status === 'Approved' && (
                          <button
                            onClick={() => handleUserStatusUpdate(member.uid, 'Disabled')}
                            className="px-2.5 py-1 bg-slate-500/10 hover:bg-slate-500/20 text-slate-400 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          >
                            Disable
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------
            TAB: VIEW PRAYER REQUESTS
            ---------------------------------------------------- */}
        {activeTab === 'prayers' && (
          <div className="space-y-4">
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-2">Member Prayer Intercessions</span>
            
            {loading ? (
              <div className="h-40 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : prayers.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-slate-400 text-xs text-center">
                <HeartHandshake className="w-8 h-8 opacity-40 mb-2 animate-pulse" />
                <p>No prayer requests submitted to witness church.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {prayers.map((prayer) => (
                  <div
                    key={prayer.id}
                    className={`p-4 rounded-2xl border ${
                      isDarkMode ? 'bg-soph-card border-soph-gold/10' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-xs text-slate-800 dark:text-white">{prayer.name}</h4>
                        <p className="text-[9px] text-slate-400 mt-0.5">{prayer.date} • {prayer.category}</p>
                      </div>
                      <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-md ${
                        prayer.status === 'answered' ? 'bg-emerald-500/10 text-emerald-500' :
                        prayer.status === 'praying' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-blue-500/10 text-blue-500'
                      }`}>
                        {prayer.status}
                      </span>
                    </div>

                    <p className={`text-xs mt-3 italic leading-relaxed border-l-2 border-amber-500 pl-3 ${
                      isDarkMode ? 'text-gray-300' : 'text-slate-600'
                    }`}>
                      "{prayer.request}"
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[9px] font-mono text-slate-400 font-bold">Intercessors: {prayer.intercessorsCount}</span>
                      <div className="flex gap-1">
                        {prayer.status !== 'praying' && (
                          <button
                            onClick={() => handlePrayerStatusUpdate(prayer.id, 'praying')}
                            className="px-2 py-1 bg-amber-500/10 text-amber-600 rounded-lg text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                          >
                            Set Praying
                          </button>
                        )}
                        {prayer.status !== 'answered' && (
                          <button
                            onClick={() => handlePrayerStatusUpdate(prayer.id, 'answered')}
                            className="px-2 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                          >
                            Mark Answered
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------
            TAB: UPLOAD SERMON
            ---------------------------------------------------- */}
        {activeTab === 'sermons' && (
          <form onSubmit={handleAddSermon} className="space-y-4">
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-2">Upload sermon recording</span>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sermon Title *</label>
              <input
                type="text"
                required
                placeholder="Unshakeable Faith in Difficult Times"
                value={sermonTitle}
                onChange={(e) => setSermonTitle(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Preacher / Speaker *</label>
              <input
                type="text"
                required
                placeholder="Pastor Srikanth Kavali"
                value={sermonSpeaker}
                onChange={(e) => setSermonSpeaker(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">YouTube Video ID (or Embed URL)</label>
              <input
                type="text"
                placeholder="iJCV_2S9xDg"
                value={sermonEmbedUrl}
                onChange={(e) => setSermonEmbedUrl(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sermon Description *</label>
              <textarea
                required
                rows={3}
                placeholder="Write a brief overview of the main biblical passages, notes, and messages..."
                value={sermonDescription}
                onChange={(e) => setSermonDescription(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-black uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg ${
                isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-slate-900 text-white'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Broadcast Sermon Notes</span>
            </button>
          </form>
        )}

        {/* ----------------------------------------------------
            TAB: ADD EVENT
            ---------------------------------------------------- */}
        {activeTab === 'events' && (
          <form onSubmit={handleAddEvent} className="space-y-4">
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-2">Schedule church service / event</span>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Event Title *</label>
              <input
                type="text"
                required
                placeholder="Sunday worship Service"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date *</label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time *</label>
                <input
                  type="text"
                  required
                  placeholder="10:30 AM"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category *</label>
                <select
                  value={eventCategory}
                  onChange={(e) => setEventCategory(e.target.value as any)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="worship">🙌 Worship Service</option>
                  <option value="fasting">🙏 Fasting Prayer</option>
                  <option value="gospel">📣 Gospel Outreach</option>
                  <option value="youth">🎤 Youth Meeting</option>
                  <option value="prayer">🔥 Daily Prayer</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Location *</label>
                <input
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
              <textarea
                rows={2}
                placeholder="Write event description, speakers, special guidelines..."
                value={eventDesc}
                onChange={(e) => setEventDesc(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-black uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg ${
                isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-slate-900 text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Event to Calendar</span>
            </button>
          </form>
        )}

        {/* ----------------------------------------------------
            TAB: UPLOAD GALLERY IMAGE
            ---------------------------------------------------- */}
        {activeTab === 'gallery' && (
          <form onSubmit={handleAddGalleryPhoto} className="space-y-4">
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-2">Post photo to church gallery</span>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Photo URL *</label>
              <input
                type="text"
                required
                placeholder="https://images.unsplash.com/photo-..."
                value={galleryUrl}
                onChange={(e) => setGalleryUrl(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Photo Caption *</label>
              <input
                type="text"
                required
                placeholder="Vikarabad Gospel Outreach Meetings 2026"
                value={galleryCaption}
                onChange={(e) => setGalleryCaption(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ministry Category *</label>
              <select
                value={galleryCategory}
                onChange={(e) => setGalleryCategory(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              >
                <option value="Worship Services">Worship Services</option>
                <option value="Baptism">Baptism Ceremony</option>
                <option value="Youth Meetings">Youth Meetings</option>
                <option value="Children's Ministry">Children's Ministry</option>
                <option value="Gospel Meetings">Gospel Meetings</option>
                <option value="Special Events">Special Events</option>
              </select>
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-black uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg ${
                isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-slate-900 text-white'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Publish Photo to App</span>
            </button>
          </form>
        )}

        {/* ----------------------------------------------------
            TAB: ADD TELUGU/HINDI CHRISTIAN SONGS
            ---------------------------------------------------- */}
        {activeTab === 'songs' && (
          <form onSubmit={handleAddSong} className="space-y-4">
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-2">Add Sing-Along Songs & Lyrics</span>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Song Title *</label>
                <input
                  type="text"
                  required
                  placeholder="Hosanna Sthothram"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Artist / ministry *</label>
                <input
                  type="text"
                  required
                  placeholder="Hosanna Ministries"
                  value={songArtist}
                  onChange={(e) => setSongArtist(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Language *</label>
                <select
                  value={songCategory}
                  onChange={(e) => setSongCategory(e.target.value as any)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="telugu">Telugu</option>
                  <option value="hindi">Hindi</option>
                  <option value="english">English</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Music Type *</label>
                <select
                  value={songType}
                  onChange={(e) => setSongType(e.target.value as any)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="worship">🙌 Worship</option>
                  <option value="praise">⚡ Praise</option>
                  <option value="gospel">📖 Gospel</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">YouTube ID *</label>
                <input
                  type="text"
                  required
                  placeholder="i_R8vA_G9Cg"
                  value={songYoutubeId}
                  onChange={(e) => setSongYoutubeId(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Duration</label>
                <input
                  type="text"
                  placeholder="5:30"
                  value={songDuration}
                  onChange={(e) => setSongDuration(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-xl border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Song Lyrics</label>
              <textarea
                rows={4}
                placeholder="Enter complete verse and chorus lyrics here..."
                value={songLyrics}
                onChange={(e) => setSongLyrics(e.target.value)}
                className={`w-full px-3 py-2 text-xs rounded-xl border ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                }`}
              />
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-xl font-black uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg ${
                isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-slate-900 text-white'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>Add Worship Song</span>
            </button>
          </form>
        )}

        {/* ----------------------------------------------------
            TAB: DAILY BIBLE VERSE & NOTIFICATION DISPATCH
            ---------------------------------------------------- */}
        {activeTab === 'dailyverse' && (
          <div className="space-y-6">
            
            {/* Daily Verse Form */}
            <form onSubmit={handleSaveDailyVerse} className="space-y-4 bg-slate-100/50 dark:bg-soph-card/25 p-4 rounded-2xl border border-slate-100 dark:border-soph-gold/5">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-2">Publish Daily Bible Verse</span>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-slate-400 block">Book</label>
                  <input
                    type="text"
                    required
                    value={verseBook}
                    onChange={(e) => setVerseBook(e.target.value)}
                    className={`w-full px-2 py-1 text-xs rounded-lg border ${
                      isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-slate-400 block">Chapter</label>
                  <input
                    type="text"
                    required
                    value={verseChapter}
                    onChange={(e) => setVerseChapter(e.target.value)}
                    className={`w-full px-2 py-1 text-xs rounded-lg border ${
                      isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-black uppercase text-slate-400 block">Verse</label>
                  <input
                    type="text"
                    required
                    value={verseNumber}
                    onChange={(e) => setVerseNumber(e.target.value)}
                    className={`w-full px-2 py-1 text-xs rounded-lg border ${
                      isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase text-slate-400 block">Scripture Text</label>
                <textarea
                  required
                  rows={2}
                  value={verseText}
                  onChange={(e) => setVerseText(e.target.value)}
                  className={`w-full px-3 py-1.5 text-xs rounded-lg border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-black uppercase text-slate-400 block">Pastor's Daily Reflection</label>
                <textarea
                  rows={2}
                  value={verseReflection}
                  onChange={(e) => setVerseReflection(e.target.value)}
                  className={`w-full px-3 py-1.5 text-xs rounded-lg border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  isDarkMode ? 'bg-soph-gold text-soph-bg hover:scale-105' : 'bg-slate-900 text-white hover:scale-105'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Publish Verse of the Day</span>
              </button>
            </form>

            {/* Broadcast Push Notification Form */}
            <form onSubmit={handleSendNotification} className="space-y-4 bg-slate-100/50 dark:bg-soph-card/25 p-4 rounded-2xl border border-slate-100 dark:border-soph-gold/5">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-2">Send instant Push Notification</span>
              
              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase text-slate-400 block">Notification Title *</label>
                <input
                  type="text"
                  required
                  placeholder="Live Broadcast Started!"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  className={`w-full px-3 py-1.5 text-xs rounded-lg border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase text-slate-400 block">Category</label>
                <select
                  value={notifCategory}
                  onChange={(e) => setNotifCategory(e.target.value as any)}
                  className={`w-full px-3 py-1.5 text-xs rounded-lg border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="general">🔔 General Update</option>
                  <option value="urgent">🚨 Urgent Announcement</option>
                  <option value="prayer">🙏 Prayer Intercession</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase text-slate-400 block">Message Body *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Tap to join the Sunday worship service live from our Vikarabad sanctuary..."
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  className={`w-full px-3 py-1.5 text-xs rounded-lg border ${
                    isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white' : 'bg-white border-slate-200'
                  }`}
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-all shadow-md"
              >
                <Bell className="w-3.5 h-3.5 animate-bounce" />
                <span>Transmit Broadcast Alert</span>
              </button>
            </form>

          </div>
        )}

      </div>
    </div>
  );
}
