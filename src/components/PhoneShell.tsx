import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  Battery, 
  Signal, 
  Moon, 
  Sun, 
  Bell, 
  BellOff, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2,
  ChevronDown,
  Info,
  Smartphone,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppNotification } from '../types';

interface PhoneShellProps {
  children: (props: { 
    isDarkMode: boolean; 
    isOffline: boolean; 
    notifications: AppNotification[];
    addNotification: (title: string, content: string, category: 'urgent' | 'general' | 'prayer') => void;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    openGiving: () => void;
  }) => React.ReactNode;
}

export default function PhoneShell({ children }: PhoneShellProps) {
  // Application settings states
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  
  // Notification States
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: "n1",
      title: "Welcome to Witness Church",
      content: "Thank you for installing our official app! Explore daily Bible verses, send prayer requests, and watch sermons.",
      timestamp: "Just now",
      read: false,
      category: "general"
    },
    {
      id: "n2",
      title: "🔴 Watch Sunday Worship Live",
      content: "Join us this Sunday at 10:30 AM for a powerful word on standing firm in faith. Set your reminders!",
      timestamp: "2 hours ago",
      read: false,
      category: "urgent"
    },
    {
      id: "n3",
      title: "🙏 Google Meet Prayer Daily",
      content: "We gather every night at 9:00 PM IST for our daily night online video prayer. Tap the banner on the Home screen to join.",
      timestamp: "Yesterday",
      read: true,
      category: "prayer"
    }
  ]);
  
  const [showNotificationDrawer, setShowNotificationDrawer] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("home");
  const [showToast, setShowToast] = useState<string | null>(null);

  // Live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const triggerToast = (message: string) => {
    setShowToast(message);
    setTimeout(() => {
      setShowToast(null);
    }, 3000);
  };

  const addNotification = (title: string, content: string, category: 'urgent' | 'general' | 'prayer') => {
    const newNotif: AppNotification = {
      id: `n-${Date.now()}`,
      title,
      content,
      timestamp: "Just now",
      read: false,
      category
    };
    setNotifications(prev => [newNotif, ...prev]);
    triggerToast(`New Notification: ${title}`);
    
    // Play sound if not muted
    if (!isMuted) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.15);
      } catch (e) {
        // AudioContext browser restrictions or failure
      }
    }
  };

  const toggleOffline = () => {
    setIsOffline(prev => {
      const next = !prev;
      triggerToast(next ? "Network disconnected. Offline mode active." : "Network reconnected. Syncing data...");
      return next;
    });
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      triggerToast(!prev ? "Dark theme enabled" : "Light theme enabled");
      return !prev;
    });
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    triggerToast("All notifications cleared");
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    triggerToast("All marked as read");
  };

  // Demo simulator functions (users can fire alerts from top shelf)
  const triggerDemoNotification = () => {
    const alerts = [
      { title: "🔥 Friday Fasting Prayer", content: "Join us this Friday from 10:00 AM to 3:00 PM at our Vikarabad Sanctuary.", category: "general" },
      { title: "🎤 New Sermon Uploaded", content: "Pastor Srikanth Kavali: 'Standing Firm in Unshakable Faith' is now ready to play.", category: "general" },
      { title: "🙏 Prayer Request Answered!", content: "Brother John's healing request is answered! Praise God for His goodness.", category: "prayer" },
      { title: "📣 Village Gospel Meeting Tonight", content: "Our evangelism team is heading out to a village outreach at 6:00 PM. Please cover us in prayer.", category: "urgent" }
    ];
    const randomAlert = alerts[Math.floor(Math.random() * alerts.length)];
    addNotification(randomAlert.title, randomAlert.content, randomAlert.category as any);
  };

  return (
    <div className={`min-h-screen w-full flex flex-col items-center justify-center transition-colors duration-500 p-0 sm:p-4 md:p-8 ${isDarkMode ? 'bg-soph-bg text-gray-100' : 'bg-slate-100 text-slate-800'}`}>
      
      {/* Simulation Helper Panel on Desktop - Hidden on small mobile */}
      <div className={`hidden lg:flex flex-row items-center justify-between w-full max-w-6xl mb-4 p-4 rounded-2xl ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-200'} border shadow-xl text-xs font-medium gap-4`}>
        <div className="flex items-center gap-2">
          <Smartphone className={`w-5 h-5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'} animate-pulse`} />
          <div>
            <span className={`font-bold text-sm block ${isDarkMode ? 'text-soph-gold' : 'text-slate-800'}`}>Android Device Simulator (Sophisticated Dark)</span>
            <span className={`${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>Click top status bar to pull down Notification & Quick Settings Drawer!</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            id="sim-notif-btn"
            onClick={triggerDemoNotification} 
            className={`flex items-center gap-1 px-3 py-2 ${isDarkMode ? 'bg-soph-gold text-soph-bg hover:bg-soph-gold-dark' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'} font-bold rounded-lg transition-colors cursor-pointer shadow-md`}
          >
            <Bell className="w-3.5 h-3.5" /> Trigger Push Notification
          </button>
          
          <button 
            id="sim-offline-btn"
            onClick={toggleOffline} 
            className={`flex items-center gap-1 px-3 py-2 rounded-lg font-bold transition-colors cursor-pointer shadow-md ${isOffline ? 'bg-emerald-600 text-white hover:bg-emerald-700' : isDarkMode ? 'bg-soph-item text-white border border-soph-gold/25 hover:bg-slate-800' : 'bg-slate-700 hover:bg-slate-600 text-slate-100'}`}
          >
            {isOffline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {isOffline ? 'Go Online' : 'Simulate Offline'}
          </button>

          <button 
            id="sim-dark-btn"
            onClick={toggleDarkMode} 
            className={`flex items-center gap-1 px-3 py-2 ${isDarkMode ? 'bg-soph-item text-white border border-soph-gold/25 hover:bg-slate-800' : 'bg-slate-700 hover:bg-slate-600 text-slate-100'} rounded-lg font-bold transition-colors cursor-pointer shadow-md`}
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-soph-gold" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </button>

          <button 
            id="sim-full-btn"
            onClick={() => setIsFullscreen(!isFullscreen)} 
            className={`flex items-center gap-1 px-3 py-2 ${isDarkMode ? 'bg-soph-item text-white border border-soph-gold/25 hover:bg-slate-800' : 'bg-slate-700 hover:bg-slate-600 text-slate-100'} rounded-lg font-bold transition-colors cursor-pointer shadow-md`}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFullscreen ? 'Standard Shell' : 'Fit Container'}
          </button>
        </div>
      </div>

      {/* Main Container - Framed on desktop, full-screen on mobile */}
      <div 
        id="phone-frame-container"
        className={`relative transition-all duration-500 overflow-hidden ${
          isFullscreen 
            ? 'w-full max-w-full h-screen rounded-none border-none shadow-none' 
            : 'w-full sm:w-[420px] h-screen sm:h-[880px] sm:rounded-[50px] sm:border-[12px] sm:border-slate-800 dark:sm:border-slate-800 shadow-2xl'
        } bg-slate-50 dark:bg-soph-bg flex flex-col`}
        style={{
          boxShadow: isFullscreen ? 'none' : '0 25px 60px -15px rgba(0, 0, 0, 0.4), inset 0 0 4px 2px rgba(255, 255, 255, 0.1)'
        }}
      >
        {/* Mock Android Camera Notch - Hidden in full screen if desired, or styled as a dynamic island */}
        {!isFullscreen && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 dark:bg-slate-800 rounded-full z-50 flex items-center justify-center">
            <div className="w-3 h-3 bg-slate-900 rounded-full mr-12 border border-slate-700"></div>
            <div className="w-2 h-2 bg-slate-900 rounded-full border border-slate-700"></div>
          </div>
        )}

        {/* --- DEVICE STATUS BAR --- */}
        <div 
          id="status-bar"
          onClick={() => setShowNotificationDrawer(!showNotificationDrawer)}
          className={`h-14 pt-6 px-6 ${isDarkMode ? 'bg-soph-card border-b border-soph-gold/30 text-soph-gold' : 'bg-gradient-to-b from-slate-900/60 to-transparent text-white'} absolute top-0 left-0 w-full z-40 flex items-center justify-between text-xs font-semibold select-none cursor-pointer hover:bg-white/5 transition-colors`}
        >
          {/* Time & App Icon */}
          <div className="flex items-center gap-1.5 font-display text-[13px]">
            <span>{currentTime}</span>
            <span className={`text-[10px] ${isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-amber-500 text-slate-950'} font-black px-1.5 py-0.5 rounded scale-90`}>WITNESS</span>
          </div>
          
          {/* Status Icons */}
          <div className="flex items-center gap-2">
            {/* Active notifications indicator dot */}
            {notifications.some(n => !n.read) && (
              <span className={`w-2 h-2 ${isDarkMode ? 'bg-soph-gold' : 'bg-amber-400'} rounded-full animate-ping mr-1`}></span>
            )}
            
            {/* Signal Strength */}
            <Signal className={`w-4 h-4 ${isDarkMode ? 'text-soph-gold/80' : 'text-white/90'}`} />
            
            {/* Network Indicator */}
            {isOffline ? (
              <WifiOff className="w-4 h-4 text-red-400 animate-pulse" />
            ) : (
              <Wifi className={`w-4 h-4 ${isDarkMode ? 'text-soph-gold/80' : 'text-white/90'}`} />
            )}

            {/* Battery */}
            <div className="flex items-center gap-1">
              <span className={`text-[10px] ${isDarkMode ? 'text-soph-gold/80' : 'text-white/80'}`}>92%</span>
              <Battery className={`w-4 h-4 ${isDarkMode ? 'text-soph-gold/80' : 'text-white/90'} rotate-90 scale-x-90`} />
            </div>
          </div>
        </div>

        {/* --- PUSH NOTIFICATION DRAWER / QUICK SETTINGS OVERLAY --- */}
        <AnimatePresence>
          {showNotificationDrawer && (
            <motion.div 
              id="notification-drawer"
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 180 }}
              className="absolute inset-0 bg-slate-950/95 text-slate-100 z-50 pt-16 px-6 pb-20 flex flex-col"
            >
              {/* Drawer Pull-up handle */}
              <div 
                onClick={() => setShowNotificationDrawer(false)}
                className="absolute bottom-2 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-slate-700 hover:bg-slate-500 rounded-full cursor-pointer transition-colors"
              ></div>

              {/* Quick Settings Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                <span className="font-display font-bold text-lg text-amber-500">Quick Settings</span>
                <button 
                  onClick={() => setShowNotificationDrawer(false)}
                  className="p-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Settings Buttons Grid */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                {/* WiFi toggle */}
                <button 
                  onClick={toggleOffline}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl transition-colors cursor-pointer ${!isOffline ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
                >
                  {!isOffline ? <Wifi className="w-5 h-5 mb-1" /> : <WifiOff className="w-5 h-5 mb-1" />}
                  <span className="text-[10px] font-bold">{!isOffline ? 'Online' : 'Offline'}</span>
                </button>

                {/* Dark Mode toggle */}
                <button 
                  onClick={toggleDarkMode}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl transition-colors cursor-pointer ${isDarkMode ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
                >
                  {isDarkMode ? <Moon className="w-5 h-5 mb-1" /> : <Sun className="w-5 h-5 mb-1" />}
                  <span className="text-[10px] font-bold">{isDarkMode ? 'Dark Theme' : 'Light Theme'}</span>
                </button>

                {/* Mute Toggle */}
                <button 
                  onClick={() => {
                    setIsMuted(!isMuted);
                    triggerToast(!isMuted ? "Sound muted" : "Sound enabled");
                  }}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl transition-colors cursor-pointer ${isMuted ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-400'}`}
                >
                  {isMuted ? <VolumeX className="w-5 h-5 mb-1" /> : <Volume2 className="w-5 h-5 mb-1" />}
                  <span className="text-[10px] font-bold">{isMuted ? 'Silent' : 'Sound'}</span>
                </button>

                {/* Fullscreen fit */}
                <button 
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl transition-colors cursor-pointer ${isFullscreen ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                >
                  {isFullscreen ? <Minimize2 className="w-5 h-5 mb-1" /> : <Maximize2 className="w-5 h-5 mb-1" />}
                  <span className="text-[10px] font-bold">{isFullscreen ? 'Standard' : 'Fit'}</span>
                </button>
              </div>

              {/* Notification Center Title */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500" />
                  <span className="font-display font-bold text-sm tracking-wide">Notifications ({notifications.filter(n => !n.read).length} new)</span>
                </div>
                {notifications.length > 0 && (
                  <div className="flex gap-3 text-xs">
                    <button onClick={markAllAsRead} className="text-amber-500 hover:underline font-semibold cursor-pointer">Mark all read</button>
                    <button onClick={clearAllNotifications} className="text-red-400 hover:underline font-semibold cursor-pointer">Clear all</button>
                  </div>
                )}
              </div>

              {/* Notification Stack */}
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1">
                <AnimatePresence initial={false}>
                  {notifications.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-slate-500 gap-2">
                      <BellOff className="w-8 h-8 opacity-50" />
                      <p className="text-sm">No notification alerts</p>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <motion.div 
                        key={notif.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-4 rounded-xl relative overflow-hidden transition-all border ${
                          notif.read 
                            ? 'bg-slate-900/60 border-slate-800 text-slate-300' 
                            : 'bg-slate-900 border-amber-500/30 text-white shadow-md shadow-amber-500/5'
                        }`}
                      >
                        {!notif.read && (
                          <span className="absolute top-4 right-4 w-2 h-2 bg-amber-400 rounded-full"></span>
                        )}
                        <h4 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                          {notif.category === 'urgent' && '🚨'}
                          {notif.category === 'prayer' && '🙏'}
                          {notif.title}
                        </h4>
                        <p className="text-xs mt-1 text-slate-300 leading-relaxed">{notif.content}</p>
                        <span className="text-[9px] text-slate-500 font-medium block mt-2">{notif.timestamp}</span>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
                
                {/* Simulated notification generator button inside drawer */}
                <div className="pt-4 pb-2">
                  <button 
                    onClick={triggerDemoNotification}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-850 rounded-xl border border-slate-800 flex items-center justify-center gap-2 text-xs font-bold text-amber-500 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Force Simulate App Notification
                  </button>
                </div>
              </div>

              {/* App Version Info */}
              <div className="pt-4 border-t border-slate-900 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>Vicarabad, Telangana, India</span>
                <span>Witness Church v1.0.4 (Release)</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- GLOBAL APP TOAST (SIMULATING ANDROID OS TOASTS) --- */}
        <AnimatePresence>
          {showToast && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm pointer-events-none">
              <motion.div 
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mx-auto bg-slate-900/95 text-white py-2.5 px-4 rounded-xl text-center text-xs font-semibold shadow-xl border border-slate-800 backdrop-blur"
              >
                {showToast}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* --- MAIN WEB APP VIEWPORT CONTAINER --- */}
        <div 
          id="app-viewport-wrapper"
          className="flex-1 w-full relative flex flex-col overflow-hidden"
        >
          {children({
            isDarkMode,
            isOffline,
            notifications,
            addNotification,
            activeTab,
            setActiveTab,
            openGiving: () => setActiveTab("giving")
          })}
        </div>

        {/* --- BOTTOM SOFTWARE KEYBOARD INDICATOR / ANDROID PILL --- */}
        <div className="h-5 bg-transparent w-full z-40 relative flex items-center justify-center select-none pointer-events-none">
          <div className="w-36 h-1 bg-slate-500/40 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
