/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  BookOpen, 
  Tv, 
  Heart, 
  PhoneCall, 
  HeartHandshake,
  User,
  ShieldAlert
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from './context/LanguageContext';
import { useAuth } from './context/AuthContext';
import { isSandboxActive, clearSandbox } from './lib/firebase';

// Core Shell & Screens
import PhoneShell from './components/PhoneShell';
import SplashScreen from './components/SplashScreen';
import HomeTab from './components/HomeTab';
import BibleTab from './components/BibleTab';
import LiveTab from './components/LiveTab';
import PrayerTab from './components/PrayerTab';
import ContactTab from './components/ContactTab';

// Subviews
import SermonsView from './components/SermonsView';
import EventsView from './components/EventsView';
import GalleryView from './components/GalleryView';
import GivingView from './components/GivingView';
import SongsView from './components/SongsView';
import AuthScreen from './components/AuthScreen';
import AdminPanel from './components/AdminPanel';
import ProfileView from './components/ProfileView';

export default function App() {
  const [splashFinished, setSplashFinished] = useState<boolean>(false);
  const [activeSubView, setActiveSubView] = useState<'sermons' | 'events' | 'gallery' | 'giving' | 'songs' | 'admin' | 'profile' | null>(null);
  const { t } = useLanguage();
  const { user, loading } = useAuth();

  // Auto skip splash screen in 2.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashFinished(true);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <PhoneShell>
      {({ 
        isDarkMode, 
        isOffline, 
        notifications, 
        addNotification, 
        activeTab, 
        setActiveTab, 
        openGiving 
      }) => {
        const isUserApproved = user && (user.status === 'Approved' || user.role === 'Pastor Admin');

        return (
          <div id="main-viewport" className={`h-full w-full flex flex-col relative overflow-hidden transition-colors duration-300 ${isDarkMode ? 'dark bg-soph-bg text-soph-text' : 'bg-slate-50 text-slate-800'}`}>
            
            {/* --- SANDBOX ACTIVE NOTICE BANNER --- */}
            {isSandboxActive() && (
              <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-[9px] font-black uppercase tracking-widest flex items-center justify-between shadow-inner shrink-0 relative z-[60]">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-slate-950 rounded-full animate-ping" />
                  <span>Local Sandbox Simulation Active</span>
                </div>
                <button 
                  onClick={clearSandbox}
                  className="px-1.5 py-0.5 rounded border border-slate-950/20 hover:bg-slate-950/10 text-[8px] font-black transition-all cursor-pointer"
                >
                  Clear Sandbox
                </button>
              </div>
            )}

            {/* --- SPLASH SCREEN --- */}
            <AnimatePresence>
              {!splashFinished && (
                <SplashScreen 
                  onFinish={() => setSplashFinished(true)} 
                  isDarkMode={isDarkMode} 
                />
              )}
            </AnimatePresence>

            {/* --- LOADING AUTH STATE --- */}
            {splashFinished && loading && (
              <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center ${isDarkMode ? 'bg-soph-bg' : 'bg-slate-50'}`}>
                <div className="flex flex-col items-center gap-3">
                  <div className={`w-10 h-10 border-2 rounded-full border-t-transparent animate-spin ${isDarkMode ? 'border-soph-gold' : 'border-indigo-600'}`}></div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Establishing Connection...</span>
                </div>
              </div>
            )}

            {/* --- IMMERSIVE AUTH SCREEN (IF NOT LOGGED IN / PENDING / REJECTED) --- */}
            {splashFinished && !loading && !isUserApproved && (
              <AuthScreen isDarkMode={isDarkMode} />
            )}

            {/* --- VIEW HEADER TITLE BAR (APPROVED USERS ONLY) --- */}
            {splashFinished && !loading && isUserApproved && (
              <div id="app-top-header" className="h-16 shrink-0 bg-white dark:bg-soph-card border-b border-slate-100 dark:border-soph-gold/25 flex items-center justify-between px-5 pt-4">
                <div className="flex items-center gap-2">
                  {/* Visual church logo cross */}
                  <div className={`w-8 h-8 rounded-xl ${isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-amber-500 text-slate-950'} flex items-center justify-center font-bold text-lg shadow-sm shadow-amber-500/20`}>
                    †
                  </div>
                  <div>
                    <h1 className={`font-display font-black text-sm tracking-widest uppercase leading-none ${isDarkMode ? 'text-soph-gold' : 'text-slate-900'}`}>
                      {t('church_name')}
                    </h1>
                    <span className={`text-[8px] uppercase tracking-widest font-bold mt-1 block ${isDarkMode ? 'text-gray-400' : 'text-slate-400'}`}>
                      {t('location')}
                    </span>
                  </div>
                </div>
                
                {/* Profile and Quick Admin access */}
                <div className="flex items-center gap-2.5">
                  {user && user.role === 'Pastor Admin' && (
                    <button
                      onClick={() => setActiveSubView('admin')}
                      className={`p-1.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                        isDarkMode 
                          ? 'bg-soph-gold/10 hover:bg-soph-gold/20 border-soph-gold/30 text-soph-gold' 
                          : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-600'
                      } animate-pulse`}
                      title="Pastor Admin Console"
                    >
                      <ShieldAlert className="w-4 h-4" />
                    </button>
                  )}
                  
                  <button
                    onClick={() => setActiveSubView('profile')}
                    className={`w-8 h-8 rounded-full overflow-hidden border-2 cursor-pointer transition-all hover:scale-105 ${
                      isDarkMode ? 'border-soph-gold/60' : 'border-indigo-600/60'
                    }`}
                    title="My Profile"
                  >
                    <img 
                      src={user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                </div>
              </div>
            )}

            {/* --- CENTRAL TRANSITIONING ACTIVE CONTENT VIEWER --- */}
            <div id="app-content-area" className="flex-1 overflow-hidden relative flex flex-col bg-slate-50 dark:bg-soph-bg">
              {splashFinished && !loading && isUserApproved && (
                <AnimatePresence mode="wait">
                  {/* Home Tab */}
                  {activeTab === 'home' && (
                    <motion.div 
                      key="home-tab" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="absolute inset-0 flex flex-col"
                    >
                      <HomeTab 
                        setActiveTab={setActiveTab}
                        openGiving={() => setActiveSubView('giving')}
                        openSermons={() => setActiveSubView('sermons')}
                        openEvents={() => setActiveSubView('events')}
                        openGallery={() => setActiveSubView('gallery')}
                        openSongs={() => setActiveSubView('songs')}
                        isDarkMode={isDarkMode}
                        isOffline={isOffline}
                      />
                    </motion.div>
                  )}

                  {/* Bible Tab */}
                  {activeTab === 'bible' && (
                    <motion.div 
                      key="bible-tab" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="absolute inset-0 flex flex-col"
                    >
                      <BibleTab 
                        isDarkMode={isDarkMode}
                        isOffline={isOffline}
                      />
                    </motion.div>
                  )}

                  {/* Live Tab */}
                  {activeTab === 'live' && (
                    <motion.div 
                      key="live-tab" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="absolute inset-0 flex flex-col"
                    >
                      <LiveTab 
                        isDarkMode={isDarkMode}
                        isOffline={isOffline}
                      />
                    </motion.div>
                  )}

                  {/* Prayer Tab */}
                  {activeTab === 'prayer' && (
                    <motion.div 
                      key="prayer-tab" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="absolute inset-0 flex flex-col"
                    >
                      <PrayerTab 
                        isDarkMode={isDarkMode}
                        isOffline={isOffline}
                        addNotification={addNotification}
                      />
                    </motion.div>
                  )}

                  {/* Contact Tab */}
                  {activeTab === 'contact' && (
                    <motion.div 
                      key="contact-tab" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      className="absolute inset-0 flex flex-col"
                    >
                      <ContactTab 
                        isDarkMode={isDarkMode}
                        isOffline={isOffline}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}

              {/* --- SLIDING OVERLAY SUB-VIEWS (Sermons, Events, Photo Gallery, Giving, Songs, Admin, Profile) --- */}
              <AnimatePresence>
                {activeSubView === 'sermons' && (
                  <SermonsView 
                    onBack={() => setActiveSubView(null)} 
                    isDarkMode={isDarkMode} 
                  />
                )}

                {activeSubView === 'events' && (
                  <EventsView 
                    onBack={() => setActiveSubView(null)} 
                    isDarkMode={isDarkMode}
                    addNotification={addNotification}
                  />
                )}

                {activeSubView === 'gallery' && (
                  <GalleryView 
                    onBack={() => setActiveSubView(null)} 
                    isDarkMode={isDarkMode} 
                  />
                )}

                {activeSubView === 'giving' && (
                  <GivingView 
                    onBack={() => setActiveSubView(null)} 
                    isDarkMode={isDarkMode} 
                  />
                )}

                {activeSubView === 'songs' && (
                  <SongsView 
                    onBack={() => setActiveSubView(null)} 
                    isDarkMode={isDarkMode} 
                  />
                )}

                {activeSubView === 'admin' && (
                  <AdminPanel 
                    onBack={() => setActiveSubView(null)} 
                    isDarkMode={isDarkMode} 
                    addNotification={addNotification}
                  />
                )}

                {activeSubView === 'profile' && (
                  <ProfileView 
                    onBack={() => setActiveSubView(null)} 
                    isDarkMode={isDarkMode} 
                  />
                )}
              </AnimatePresence>
            </div>

            {/* --- BOTTOM NAVIGATION BAR BAR --- */}
            {splashFinished && !loading && isUserApproved && (
              <div id="app-bottom-nav" className="h-16 shrink-0 bg-white dark:bg-soph-card border-t border-slate-100 dark:border-soph-gold/25 flex items-center justify-around px-2 pb-1.5 relative z-30 shadow-lg">
                
                {/* Bottom Nav Home */}
                <button
                  id="nav-btn-home"
                  onClick={() => {
                    setActiveTab('home');
                    setActiveSubView(null);
                  }}
                  className={`flex flex-col items-center justify-center w-14 h-full cursor-pointer transition-all ${activeTab === 'home' && !activeSubView ? 'text-soph-gold scale-105' : 'text-slate-400 hover:text-slate-600 dark:hover:text-soph-gold'}`}
                >
                  <Home className="w-5 h-5 mb-1" />
                  <span className="text-[9px] font-black tracking-wide">{t('nav_home')}</span>
                </button>

                {/* Bottom Nav Bible */}
                <button
                  id="nav-btn-bible"
                  onClick={() => {
                    setActiveTab('bible');
                    setActiveSubView(null);
                  }}
                  className={`flex flex-col items-center justify-center w-14 h-full cursor-pointer transition-all ${activeTab === 'bible' && !activeSubView ? 'text-soph-gold scale-105' : 'text-slate-400 hover:text-slate-600 dark:hover:text-soph-gold'}`}
                >
                  <BookOpen className="w-5 h-5 mb-1" />
                  <span className="text-[9px] font-black tracking-wide">{t('nav_bible')}</span>
                </button>

                {/* Bottom Nav Live */}
                <button
                  id="nav-btn-live"
                  onClick={() => {
                    setActiveTab('live');
                    setActiveSubView(null);
                  }}
                  className={`flex flex-col items-center justify-center w-14 h-full cursor-pointer transition-all relative ${activeTab === 'live' && !activeSubView ? 'text-soph-gold scale-105' : 'text-slate-400 hover:text-slate-600 dark:hover:text-soph-gold'}`}
                >
                  {/* Small indicator active broadcast ring */}
                  {!isOffline && (
                    <span className="absolute top-1 right-3 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
                  )}
                  <Tv className="w-5 h-5 mb-1" />
                  <span className="text-[9px] font-black tracking-wide">{t('nav_live')}</span>
                </button>

                {/* Bottom Nav Prayer */}
                <button
                  id="nav-btn-prayer"
                  onClick={() => {
                    setActiveTab('prayer');
                    setActiveSubView(null);
                  }}
                  className={`flex flex-col items-center justify-center w-14 h-full cursor-pointer transition-all ${activeTab === 'prayer' && !activeSubView ? 'text-soph-gold scale-105' : 'text-slate-400 hover:text-slate-600 dark:hover:text-soph-gold'}`}
                >
                  <HeartHandshake className="w-5 h-5 mb-1" />
                  <span className="text-[9px] font-black tracking-wide">{t('nav_prayer')}</span>
                </button>

                {/* Bottom Nav Contact */}
                <button
                  id="nav-btn-contact"
                  onClick={() => {
                    setActiveTab('contact');
                    setActiveSubView(null);
                  }}
                  className={`flex flex-col items-center justify-center w-14 h-full cursor-pointer transition-all ${activeTab === 'contact' && !activeSubView ? 'text-soph-gold scale-105' : 'text-slate-400 hover:text-slate-600 dark:hover:text-soph-gold'}`}
                >
                  <PhoneCall className="w-5 h-5 mb-1" />
                  <span className="text-[9px] font-black tracking-wide">{t('nav_contact')}</span>
                </button>

              </div>
            )}

          </div>
        );
      }}
    </PhoneShell>
  );
}

