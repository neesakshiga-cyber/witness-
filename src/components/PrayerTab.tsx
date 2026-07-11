import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  User, 
  Phone, 
  Mail, 
  HelpCircle, 
  CheckCircle, 
  FileText, 
  HeartHandshake,
  Lock,
  Compass,
  Smile
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PrayerRequest } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { db, collection, getDocs, setDoc, doc, updateDoc } from '../lib/firebase';

interface PrayerTabProps {
  isDarkMode: boolean;
  isOffline: boolean;
  addNotification: (title: string, content: string, category: 'urgent' | 'general' | 'prayer') => void;
}

const PRESEEDED_PRAYERS: PrayerRequest[] = [
  {
    id: "p-seed-1",
    name: "Brother Anil Kumar",
    mobile: "+91 944XXXX120",
    category: "Financial Breakthrough",
    request: "Facing a severe debt crisis in our farming cooperative. Please pray for God's open door and financial guidance so we can pay back our workers.",
    date: "July 08, 2026",
    status: "praying",
    intercessorsCount: 18
  },
  {
    id: "p-seed-2",
    name: "Sister Priya G.",
    mobile: "+91 998XXXX754",
    category: "Physical Healing",
    request: "My little daughter is suffering from typhoid fever and severe weakness. Please stand in agreement for her total physical restoration and supernatural fever cooling.",
    date: "July 09, 2026",
    status: "praying",
    intercessorsCount: 24
  },
  {
    id: "p-seed-3",
    name: "Devadas K.",
    mobile: "+91 957XXXX882",
    category: "Spiritual Growth",
    request: "Requesting prayer for a deeper hunger to read the Bible and seek Jesus in our rural village gatherings in the mornings. Wanting to start a youth small group.",
    date: "July 05, 2026",
    status: "answered",
    intercessorsCount: 32
  }
];

export default function PrayerTab({ isDarkMode, isOffline, addNotification }: PrayerTabProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
  
  // Form fields
  const [name, setName] = useState<string>("");
  const [mobile, setMobile] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [category, setCategory] = useState<string>("Physical Healing");
  const [requestText, setRequestText] = useState<string>("");
  
  // UI states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'request' | 'list'>('request');
  const [prayedIds, setPrayedIds] = useState<string[]>([]);

  // Pre-fill fields from Auth User
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setMobile(user.mobile || "");
      setEmail(user.email || "");
    }
  }, [user]);

  // Load prayer requests
  useEffect(() => {
    const fetchPrayers = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'prayer_requests'));
        const dbPrayers: PrayerRequest[] = [];
        querySnapshot.forEach(docSnap => {
          dbPrayers.push(docSnap.data() as PrayerRequest);
        });
        
        if (dbPrayers.length > 0) {
          // Combine and filter out duplicates
          const combined = [...dbPrayers, ...PRESEEDED_PRAYERS.filter(p => !dbPrayers.some(d => d.id === p.id))];
          setPrayers(combined);
        } else {
          setPrayers(PRESEEDED_PRAYERS);
        }
      } catch (e) {
        console.error("Error loading db prayers:", e);
        setPrayers(PRESEEDED_PRAYERS);
      }
    };
    fetchPrayers();

    const storedPrayed = localStorage.getItem('witness_prayed_ids');
    if (storedPrayed) setPrayedIds(JSON.parse(storedPrayed));
  }, [activeTab]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim() || !requestText.trim()) return;

    setIsSubmitting(true);

    try {
      const newId = `p-${Date.now()}`;
      const newRequest: PrayerRequest = {
        id: newId,
        name,
        mobile,
        email: email.trim() || undefined,
        category,
        request: requestText,
        date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
        status: "received",
        intercessorsCount: 1
      };

      // Write to Firestore
      await setDoc(doc(db, 'prayer_requests', newId), newRequest);

      setPrayers(prev => [newRequest, ...prev]);

      // Add a push notification alert to demonstrate action
      addNotification(
        "🙏 Prayer Request Received",
        `Pastor Srikanth & prayer team are interceding for your ${category} request.`,
        "prayer"
      );

      // Reset form (keep auto-fill)
      setRequestText("");
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Error submitting prayer:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // User clicks "I am praying for this request"
  const handleSupportPrayer = async (id: string) => {
    if (prayedIds.includes(id)) return; // Already prayed

    const updatedPrayers = prayers.map(p => {
      if (p.id === id) {
        return { ...p, intercessorsCount: p.intercessorsCount + 1 };
      }
      return p;
    });

    const nextPrayed = [...prayedIds, id];
    setPrayers(updatedPrayers);
    setPrayedIds(nextPrayed);

    try {
      localStorage.setItem('witness_prayed_ids', JSON.stringify(nextPrayed));
      // Try writing to firestore if it's not a seed id
      if (!id.startsWith('p-seed-')) {
        const prayerRef = doc(db, 'prayer_requests', id);
        const target = prayers.find(p => p.id === id);
        if (target) {
          await updateDoc(prayerRef, { intercessorsCount: target.intercessorsCount + 1 });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const categories = [
    "Physical Healing",
    "Family Restoration",
    "Spiritual Growth",
    "Financial Breakthrough",
    "Deliverance & Protection",
    "Child Blessing",
    "Thanksgiving Prayer"
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      
      {/* Sub-tabs header */}
      <div className={`flex p-1.5 border-b shrink-0 ${isDarkMode ? 'bg-soph-bg border-soph-gold/25' : 'bg-slate-900/10 border-slate-100'}`}>
        <button
          onClick={() => setActiveTab('request')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeTab === 'request' ? (isDarkMode ? 'bg-soph-gold text-soph-bg shadow-sm' : 'bg-amber-500 text-slate-950 shadow-sm') : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'}`}
        >
          {t('post_prayer')}
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeTab === 'list' ? (isDarkMode ? 'bg-soph-gold text-soph-bg shadow-sm' : 'bg-amber-500 text-slate-950 shadow-sm') : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white'}`}
        >
          {t('prayer_warriors')} ({prayers.length})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
        <AnimatePresence mode="wait">
          
          {/* --- VIEW: PRAYER REQUEST FORM --- */}
          {activeTab === 'request' && (
            <motion.div
              key="request-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="px-5 pt-4 space-y-5"
            >
              {/* Header Inspiration */}
              <div className="text-center space-y-1 mb-2">
                <h3 className={`font-serif font-black text-lg leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  How Can We Pray For You?
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  &ldquo;For where two or three gather in my name, there am I with them.&rdquo; <span className={isDarkMode ? 'text-soph-gold font-bold' : 'font-bold'}>- Matthew 18:20</span>
                </p>
              </div>

              {/* Confidentiality Callout Card */}
              <div className={`border rounded-2xl p-4 flex gap-3.5 items-start ${isDarkMode ? 'bg-soph-gold/10 border-soph-gold/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
                <Lock className={`w-5 h-5 shrink-0 mt-0.5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                <p className={`text-xs font-medium leading-relaxed italic ${isDarkMode ? 'text-gray-300' : 'text-slate-600'}`}>
                  &ldquo;Our prayer team will pray for your request with love and confidentiality.&rdquo;
                </p>
              </div>

              {/* Form Input fields */}
              <form onSubmit={handleFormSubmit} className="space-y-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{t('form_name')} <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className={`w-full border rounded-2xl py-3 pl-10 pr-4 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-white border-slate-100 text-slate-900 focus:ring-amber-500'}`}
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{t('form_phone')} <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="e.g., +91 9573340285"
                      className={`w-full border rounded-2xl py-3 pl-10 pr-4 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-white border-slate-100 text-slate-900 focus:ring-amber-500'}`}
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Email Address (Optional)</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.name@example.com"
                      className={`w-full border rounded-2xl py-3 pl-10 pr-4 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-white border-slate-100 text-slate-900 focus:ring-amber-500'}`}
                    />
                  </div>
                </div>

                {/* Prayer Category */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Prayer Category</label>
                  <div className="relative">
                    <Compass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className={`w-full border rounded-2xl py-3 pl-10 pr-4 text-xs appearance-none focus:outline-none focus:ring-1 cursor-pointer ${isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-white border-slate-100 text-slate-900 focus:ring-amber-500'}`}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat} className={isDarkMode ? 'bg-soph-card text-white' : ''}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Prayer Request details */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">{t('form_request')} <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                    <textarea
                      required
                      value={requestText}
                      onChange={(e) => setRequestText(e.target.value)}
                      placeholder="Write your specific request here in detail so our prayer team can intercede specifically..."
                      className={`w-full h-28 border rounded-2xl py-3 pl-10 pr-4 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 resize-none ${isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-white border-slate-100 text-slate-900 focus:ring-amber-500'}`}
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3.5 font-extrabold text-xs rounded-2xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg shadow-soph-gold/5' : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/10'}`}
                >
                  {isSubmitting ? (
                    <>
                      <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${isDarkMode ? 'border-soph-bg' : 'border-slate-950'}`}></div>
                      <span>Submitting to Prayer Team...</span>
                    </>
                  ) : (
                    <>
                      <HeartHandshake className="w-4 h-4" />
                      <span>{t('submit_request')}</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          )}

          {/* --- VIEW: ACTIVE PRAYER WALL LIST --- */}
          {activeTab === 'list' && (
            <motion.div
              key="prayer-list"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="px-5 pt-4 space-y-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Smile className={`w-5 h-5 animate-pulse ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                <div>
                  <h3 className={`font-display font-black text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Active Prayer Wall</h3>
                  <p className="text-[10px] text-slate-400">Join other intercessors and pray for the church family</p>
                </div>
              </div>

              {prayers.map(prayer => (
                <div 
                  key={prayer.id}
                  className={`rounded-3xl p-4.5 border shadow-xs space-y-3 relative overflow-hidden ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className={`text-[8px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full ${isDarkMode ? 'bg-soph-item text-soph-gold' : 'bg-indigo-50 text-indigo-600'}`}>
                        {prayer.category}
                      </span>
                      <h4 className={`text-xs font-black mt-1.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{prayer.name}</h4>
                    </div>

                    {/* Status badge */}
                    <div>
                      {prayer.status === 'received' && (
                        <span className="text-[8px] font-bold text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded">
                          🟢 RECEIVED
                        </span>
                      )}
                      {prayer.status === 'praying' && (
                        <span className={`text-[8px] font-bold bg-soph-gold/10 px-2 py-0.5 rounded animate-pulse ${isDarkMode ? 'text-soph-gold' : 'text-amber-500 bg-amber-500/10'}`}>
                          🔥 PRAYING
                        </span>
                      )}
                      {prayer.status === 'answered' && (
                        <span className="text-[8px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
                          ✨ ANSWERED!
                        </span>
                      )}
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed font-serif p-3 rounded-xl italic ${isDarkMode ? 'text-gray-300 bg-soph-bg/60' : 'text-slate-600 bg-slate-50'}`}>
                    &ldquo;{prayer.request}&rdquo;
                  </p>

                  <div className={`pt-2 border-t flex justify-between items-center ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
                    <span className="text-[9px] text-slate-400 font-mono">Date: {prayer.date}</span>

                    {/* Action button to pray with them */}
                    <button
                      onClick={() => handleSupportPrayer(prayer.id)}
                      disabled={prayedIds.includes(prayer.id)}
                      className={`py-1 px-2.5 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 cursor-pointer ${
                        prayedIds.includes(prayer.id)
                          ? isDarkMode 
                            ? 'bg-soph-gold/10 text-soph-gold border border-soph-gold/20'
                            : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          : isDarkMode 
                            ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg shadow-sm'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                      }`}
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      <span>
                        {prayedIds.includes(prayer.id) ? 'I stand in prayer' : 'I am praying'} ({prayer.intercessorsCount})
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* --- SUCCESS CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`rounded-3xl p-6 border text-center space-y-4 max-w-sm shadow-2xl relative ${isDarkMode ? 'bg-soph-card border-soph-gold/25' : 'bg-white border-slate-100'}`}
            >
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-500 flex items-center justify-center mx-auto text-xl">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className={`font-display font-black text-base ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Request Submitted</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your prayer request has been sent to Pastor Srikanth Kavali and our dedicated Witness Church prayer chain.
                </p>
                <p className={`text-[11px] font-bold mt-2 italic ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`}>
                  &ldquo;Your request will be prayed for in full love and confidentiality.&rdquo;
                </p>
              </div>
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  setActiveTab('list'); // Jump to see prayer list
                }}
                className={`w-full py-2.5 font-bold text-xs rounded-xl transition-colors cursor-pointer ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'}`}
              >
                View Active Prayer Wall
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
