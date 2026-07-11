import React, { useState, useEffect } from 'react';
import { 
  Tv, 
  BookOpen, 
  Heart, 
  Mic, 
  Calendar, 
  Image as ImageIcon, 
  Gift, 
  Phone, 
  MapPin, 
  Clock, 
  ExternalLink,
  ChevronRight,
  User,
  AlertCircle,
  Music
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BIBLE_VERSES } from '../data/bibleVerses';
import pastorPhoto from '../assets/images/pastor_srikanth_kavali_1783745551196.jpg';
import { useLanguage } from '../context/LanguageContext';

interface HomeTabProps {
  setActiveTab: (tab: string) => void;
  openGiving: () => void;
  openSermons: () => void;
  openEvents: () => void;
  openGallery: () => void;
  openSongs: () => void;
  isDarkMode: boolean;
  isOffline: boolean;
}

export default function HomeTab({ 
  setActiveTab, 
  openGiving, 
  openSermons, 
  openEvents, 
  openGallery, 
  openSongs,
  isDarkMode, 
  isOffline 
}: HomeTabProps) {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Quick random verse for the home banner
  const [quickVerse, setQuickVerse] = useState(BIBLE_VERSES[0]);

  useEffect(() => {
    // Pick a daily verse
    const todayIndex = new Date().getDate() % BIBLE_VERSES.length;
    setQuickVerse(BIBLE_VERSES[todayIndex]);
  }, []);

  const carouselSlides = [
    {
      id: 1,
      title: "Join Daily Night Prayer",
      subtitle: "Every Night at 9:00 PM IST",
      cta: "Join Google Meet",
      action: () => window.open("https://meet.google.com/nwy-chmd-wtz", "_blank"),
      bg: "bg-gradient-to-r from-blue-900 to-indigo-800",
      image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=600"
    },
    {
      id: 2,
      title: "Watch Services Live",
      subtitle: "Sunday Worship at 10:30 AM",
      cta: "Tune In Live",
      action: () => setActiveTab("live"),
      bg: "bg-gradient-to-r from-red-900 to-slate-900",
      image: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?q=80&w=600"
    },
    {
      id: 3,
      title: "Send Your Prayer Requests",
      subtitle: "Our prayer team is interceding for you",
      cta: "Submit Form",
      action: () => setActiveTab("prayer"),
      bg: "bg-gradient-to-r from-amber-900 to-indigo-950",
      image: "https://images.unsplash.com/photo-1444212477490-ca407925329e?q=80&w=600"
    },
    {
      id: 4,
      title: "Online Giving & Tithes",
      subtitle: "Support our local & global village missions",
      cta: "Give Securely",
      action: openGiving,
      bg: "bg-gradient-to-r from-indigo-900 to-amber-950",
      image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600"
    }
  ];

  // Auto-play carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % carouselSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Quick access grid list
  const quickActions = [
    { id: 'live', name: "Watch Live", icon: Tv, color: 'text-red-500 bg-red-500/10 dark:bg-red-500/20 border border-red-500/20', action: () => setActiveTab("live") },
    { id: 'bible', name: "Daily Bible", icon: BookOpen, color: 'text-blue-500 bg-blue-500/10 dark:bg-blue-500/20 border border-blue-500/20', action: () => setActiveTab("bible") },
    { id: 'prayer', name: "Prayer Request", icon: Heart, color: 'text-rose-500 bg-rose-500/10 dark:bg-rose-500/20 border border-rose-500/20', action: () => setActiveTab("prayer") },
    { id: 'sermons', name: "Sermons Library", icon: Mic, color: 'text-amber-500 bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/20', action: openSermons },
    { id: 'songs', name: "Worship Songs", icon: Music, color: 'text-pink-500 bg-pink-500/10 dark:bg-pink-500/20 border border-pink-500/20', action: openSongs },
    { id: 'events', name: "Church Events", icon: Calendar, color: 'text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/20', action: openEvents },
    { id: 'gallery', name: "Photo Gallery", icon: ImageIcon, color: 'text-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20', action: openGallery },
    { id: 'giving', name: "Online Giving", icon: Gift, color: 'text-gold-500 bg-gold-500/10 dark:bg-gold-500/20 border border-gold-500/20', action: openGiving },
    { id: 'contact', name: "Contact Us", icon: Phone, color: 'text-slate-500 bg-slate-500/10 dark:bg-slate-500/20 border border-slate-500/20', action: () => setActiveTab("contact") },
  ];

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
      
      {/* Offline Alert Bar */}
      {isOffline && (
        <div className="bg-red-600 text-white text-xs py-1.5 px-4 flex items-center justify-center gap-1.5 font-bold animate-pulse">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Offline Mode. Using local cached data.</span>
        </div>
      )}

      {/* --- HERO SLIDER / CAROUSEL --- */}
      <div className="relative h-48 w-full overflow-hidden mb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.5 }}
            className={`absolute inset-0 ${carouselSlides[currentSlide].bg} flex flex-col justify-end p-5 text-white`}
            style={{
              backgroundImage: `linear-gradient(to top, #050B18 95%, rgba(5, 11, 24, 0.4)), url(${carouselSlides[currentSlide].image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="max-w-[75%] relative z-10">
              <span className={`text-[9px] uppercase tracking-widest font-black ${isDarkMode ? 'text-soph-gold bg-soph-gold/10 border border-soph-gold/30' : 'text-amber-400 bg-amber-400/10 border border-amber-400/30'} px-1.5 py-0.5 rounded-md`}>
                Featured Fellowship
              </span>
              <h2 className="font-display font-extrabold text-lg tracking-tight mt-1.5 leading-snug">
                {carouselSlides[currentSlide].title}
              </h2>
              <p className="text-xs text-slate-300 font-medium line-clamp-1 mt-0.5">
                {carouselSlides[currentSlide].subtitle}
              </p>
            </div>
            
            <button 
              onClick={carouselSlides[currentSlide].action}
              className={`absolute bottom-5 right-5 px-3 py-1.5 ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'} active:scale-95 font-bold text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer shadow-lg`}
            >
              <span>{carouselSlides[currentSlide].cta}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </AnimatePresence>

        {/* Slide Indicators */}
        <div className="absolute bottom-3 left-5 flex gap-1.5 z-20">
          {carouselSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${currentSlide === i ? (isDarkMode ? 'w-5 bg-soph-gold' : 'w-5 bg-amber-500') : 'w-1.5 bg-white/40'}`}
            />
          ))}
        </div>
      </div>

      <div className="px-5 space-y-6">
        
        {/* --- PROMINENT GOOGLE MEET BANNER --- */}
        <motion.div 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => window.open("https://meet.google.com/nwy-chmd-wtz", "_blank")}
          className={`rounded-2xl p-4.5 text-white shadow-lg relative overflow-hidden cursor-pointer border ${isDarkMode ? 'bg-gradient-to-r from-soph-card to-soph-item border-soph-gold/30' : 'bg-gradient-to-r from-blue-600 via-indigo-700 to-indigo-900 border-blue-400/20'} gold-glow`}
        >
          {/* Dynamic glowing particles behind banner */}
          <div className={`absolute top-0 right-0 w-32 h-32 ${isDarkMode ? 'bg-soph-gold/15' : 'bg-amber-500/10'} rounded-full blur-2xl pointer-events-none`}></div>
          
          <div className="flex items-start justify-between relative z-10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
                <span className={`text-[10px] uppercase font-black tracking-widest ${isDarkMode ? 'text-soph-gold' : 'text-amber-300'}`}>Daily Online Prayer</span>
              </div>
              <h3 className="font-display font-black text-base leading-tight">
                Join Daily Prayer Meeting
              </h3>
              <p className="text-xs text-indigo-100/90 font-medium mt-1 leading-relaxed">
                Log in nightly at <strong className="text-white">9:00 PM – 10:00 PM</strong> for prayer, scripture study & worship via Google Meet.
              </p>
              
              <div className={`mt-3.5 flex items-center gap-1.5 text-[11px] font-bold ${isDarkMode ? 'text-soph-gold' : 'text-amber-300'}`}>
                <span>https://meet.google.com/nwy-chmd-wtz</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </div>
            
            <div className="ml-3 bg-white/10 p-2.5 rounded-xl border border-white/10 self-center">
              <Tv className={`w-6 h-6 ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`} />
            </div>
          </div>
        </motion.div>

        {/* --- QUICK ACTION GRID --- */}
        <div>
          <h3 className={`font-display font-black text-sm uppercase tracking-wider mb-3 ${isDarkMode ? 'text-soph-gold/80' : 'text-slate-500'}`}>
            Explore Ministries
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map(action => {
              const Icon = action.icon;
              // Override colors for Sophisticated Dark mode
              const darkIconColor = action.id === 'giving' ? 'text-soph-gold bg-soph-gold/15 border border-soph-gold/30' : 'text-soph-gold bg-soph-item border border-soph-gold/20';
              const appliedIconColor = isDarkMode ? darkIconColor : action.color;
              return (
                <button
                  key={action.id}
                  id={`quick-btn-${action.id}`}
                  onClick={action.action}
                  className={`flex flex-col items-center justify-center p-2 rounded-2xl ${isDarkMode ? 'bg-soph-card border-soph-gold/15 hover:border-soph-gold/30' : 'bg-white border-slate-100'} border shadow-xs hover:shadow-md transition-all active:scale-95 cursor-pointer text-center group`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-1.5 transition-transform group-hover:scale-105 ${appliedIconColor}`}>
                    <Icon className="w-5.5 h-5.5" />
                  </div>
                  <span className={`text-[10px] font-bold tracking-tight line-clamp-1 ${isDarkMode ? 'text-gray-300 group-hover:text-soph-gold' : 'text-slate-700 group-hover:text-indigo-600'}`}>
                    {action.id === 'live' ? t('nav_live') :
                     action.id === 'bible' ? t('nav_bible') :
                     action.id === 'prayer' ? t('nav_prayer') :
                     action.id === 'sermons' ? t('menu_sermons') :
                     action.id === 'songs' ? t('menu_songs') :
                     action.id === 'events' ? t('menu_events') :
                     action.id === 'gallery' ? t('menu_gallery') :
                     action.id === 'giving' ? t('menu_giving') :
                     action.id === 'contact' ? t('nav_contact') : action.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* --- SCRIPTURE OF THE DAY SHORT BANNER --- */}
        <div className={`p-4 rounded-2xl border ${
          isDarkMode 
            ? 'bg-soph-card border-soph-gold/20' 
            : 'bg-amber-500/5 border-amber-500/10'
        }`}>
          <div className="flex items-center gap-1.5 mb-2">
            <span className={`w-1.5 h-3 ${isDarkMode ? 'bg-soph-gold' : 'bg-amber-500'} rounded`}></span>
            <span className={`text-[10px] uppercase tracking-wider font-bold ${isDarkMode ? 'text-soph-gold' : 'text-amber-600'}`}>
              {t('verse_of_day')}
            </span>
          </div>
          <p className={`font-serif italic text-sm leading-relaxed ${isDarkMode ? 'text-gray-200' : 'text-slate-800'}`}>
            &ldquo;{quickVerse.text}&rdquo;
          </p>
          <div className="mt-2 flex items-center justify-between">
            <span className={`text-xs font-bold ${isDarkMode ? 'text-soph-gold' : 'text-indigo-600'}`}>
              {quickVerse.book} {quickVerse.chapter}:{quickVerse.verse}
            </span>
            <button 
              onClick={() => setActiveTab("bible")}
              className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-400 hover:text-soph-gold' : 'text-slate-500 hover:text-indigo-600'} transition-colors cursor-pointer`}
            >
              Read Devotional &rarr;
            </button>
          </div>
        </div>

        {/* --- SERVICE TIMINGS CARD --- */}
        <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${isDarkMode ? 'bg-soph-card border-soph-gold/25' : 'bg-white border-slate-100'}`}>
          <div className={`flex items-center gap-2 border-b pb-3 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
            <Clock className={`w-5 h-5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
            <div>
              <h3 className={`font-display font-black text-base leading-tight ${isDarkMode ? 'text-soph-gold' : 'text-slate-900'}`}>
                {t('services_label')}
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">Join us in person or online</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className={`text-xs font-black px-2 py-1 rounded-md mt-0.5 w-24 text-center ${isDarkMode ? 'bg-soph-item text-soph-gold border border-soph-gold/10' : 'bg-indigo-50 text-indigo-600'}`}>
                Sunday
              </span>
              <div className="flex-1">
                <h4 className={`text-xs font-extrabold leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Worship Service</h4>
                <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>10:30 AM – In-person / Live broadcast</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className={`text-xs font-black px-2 py-1 rounded-md mt-0.5 w-24 text-center ${isDarkMode ? 'bg-soph-item text-soph-gold border border-soph-gold/10' : 'bg-amber-50 text-amber-600'}`}>
                Friday
              </span>
              <div className="flex-1">
                <h4 className={`text-xs font-extrabold leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Fasting Prayer</h4>
                <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>10:00 AM – 3:00 PM – Church Sanctuary</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className={`text-xs font-black px-2 py-1 rounded-md mt-0.5 w-24 text-center ${isDarkMode ? 'bg-soph-item text-soph-gold border border-soph-gold/10' : 'bg-emerald-50 text-emerald-600'}`}>
                Daily Night
              </span>
              <div className="flex-1">
                <h4 className={`text-xs font-extrabold leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Online Group Prayer</h4>
                <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>09:00 PM – 10:00 PM – Video Call</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className={`text-xs font-black px-2 py-1 rounded-md mt-0.5 w-24 text-center ${isDarkMode ? 'bg-soph-item text-soph-gold border border-soph-gold/10' : 'bg-rose-50 text-rose-600'}`}>
                Weekly
              </span>
              <div className="flex-1">
                <h4 className={`text-xs font-extrabold leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Village Gospel Meetings</h4>
                <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>Outreach in surrounding Vikarabad districts</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className={`text-xs font-black px-2 py-1 rounded-md mt-0.5 w-24 text-center ${isDarkMode ? 'bg-soph-item text-soph-gold border border-soph-gold/10' : 'bg-purple-50 text-purple-600'}`}>
                Monthly
              </span>
              <div className="flex-1">
                <h4 className={`text-xs font-extrabold leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Open Gospel Meetings</h4>
                <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-gray-400' : 'text-slate-500'}`}>Mass gospel crusades & healing prayer</p>
              </div>
            </div>
            
            <div className={`pt-2 border-t ${isDarkMode ? 'border-soph-gold/15 text-gray-400' : 'border-slate-100 text-slate-400'} text-[10px] italic flex items-center gap-1.5`}>
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
              Emergency prayer request support available 24/7. Call: +91-9573340285
            </div>
          </div>
        </div>

        {/* --- PASTOR PROFILE CARD --- */}
        <div className={`rounded-3xl p-5 border relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-soph-card to-soph-item border-soph-gold/25' : 'bg-gradient-to-br from-slate-900 to-indigo-950 text-white border-white/5'}`}>
          <div className={`absolute top-0 right-0 w-24 h-24 ${isDarkMode ? 'bg-soph-gold/10' : 'bg-amber-400/10'} rounded-full blur-xl`}></div>
          
          <div className="flex items-center gap-4 relative z-10">
            {/* Pastor Profile Picture */}
            <div className={`w-16 h-16 rounded-2xl overflow-hidden shrink-0 shadow-lg border-2 ${isDarkMode ? 'border-soph-gold' : 'border-amber-400'}`}>
              <img 
                src={pastorPhoto} 
                alt="Pastor Srikanth Kavali" 
                className="w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div>
              <span className={`text-[9px] uppercase tracking-widest font-extrabold ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`}>
                {t('pastor_card_title')}
              </span>
              <h4 className={`font-display font-black text-lg leading-tight ${isDarkMode ? 'text-soph-gold' : 'text-white'}`}>
                {t('pastor_name')}
              </h4>
              <p className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-slate-300'}`}>{t('church_name')}, {t('location')}</p>
            </div>
          </div>
          
          <blockquote className={`mt-4 text-xs italic leading-relaxed border-l-2 pl-3 ${isDarkMode ? 'text-gray-300 border-soph-gold/60' : 'text-slate-300 border-amber-500/60'}`}>
            &ldquo;Our vision is to build an active body of believers witnessing the unchanging power, love, and grace of Jesus Christ to our towns and villages.&rdquo;
          </blockquote>

          <div className={`mt-4 pt-4 border-t flex justify-between items-center text-xs ${isDarkMode ? 'border-soph-gold/15' : 'border-white/10'}`}>
            <span className={`text-[10px] font-medium ${isDarkMode ? 'text-gray-400' : 'text-slate-400'}`}>Contact Pastor Srikanth:</span>
            <a 
              href="tel:+919573340285" 
              className={`hover:underline font-bold flex items-center gap-1 cursor-pointer ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`}
            >
              <Phone className="w-3 h-3" /> +91-9573340285
            </a>
          </div>
        </div>

        {/* --- ADDRESS CARD --- */}
        <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${isDarkMode ? 'bg-soph-card border-soph-gold/25' : 'bg-white border-slate-100'}`}>
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-xl mt-0.5 ${isDarkMode ? 'bg-soph-gold/10 text-soph-gold' : 'bg-amber-500/10 text-amber-500'}`}>
              <MapPin className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <span className={`text-[9px] uppercase tracking-wider font-extrabold ${isDarkMode ? 'text-gray-400' : 'text-slate-400'}`}>
                Witness Church Address
              </span>
              <h4 className={`text-xs font-extrabold leading-tight ${isDarkMode ? 'text-soph-gold' : 'text-slate-900 dark:text-white'}`}>
                Vikarabad Congregation
              </h4>
              <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-slate-500'}`}>
                4-7-219/A, Opp. S.P. Office, Near Jio Tower, Sri Sai Baba Officer's Colony, Vikarabad, Telangana 501101, India
              </p>
            </div>
          </div>
          
          <div className={`pt-2 border-t flex gap-2 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
            <button 
              onClick={() => setActiveTab("contact")}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer text-center ${isDarkMode ? 'bg-soph-item hover:bg-slate-800 text-gray-200 border border-soph-gold/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
            >
              Get Directions
            </button>
            <a 
              href="tel:+919573340285" 
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors text-center cursor-pointer ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'}`}
            >
              Call Church
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
