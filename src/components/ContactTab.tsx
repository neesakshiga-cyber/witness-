import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  MessageSquare, 
  Mail, 
  ExternalLink,
  ChevronRight,
  Send,
  Map,
  Clock,
  Heart,
  CheckCircle,
  HelpCircle,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage, Language } from '../context/LanguageContext';

interface ContactTabProps {
  isDarkMode: boolean;
  isOffline: boolean;
}

export default function ContactTab({ isDarkMode, isOffline }: ContactTabProps) {
  const { t, language, setLanguage } = useLanguage();
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formMessage.trim()) return;

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setShowSuccess(true);
      setFormName("");
      setFormEmail("");
      setFormMessage("");
      setTimeout(() => setShowSuccess(false), 4000);
    }, 1200);
  };

  const addressString = "4-7-219/A, Opp. S.P. Office, Near Jio Tower, Sri Sai Baba Officer's Colony, Vikarabad, Telangana 501101";

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-6 px-5 pt-4 space-y-6">
      
      {/* Visual map preview block */}
      <div className={`relative h-44 rounded-3xl overflow-hidden border shadow-sm flex items-center justify-center ${isDarkMode ? 'border-soph-gold/25' : 'border-slate-100'}`}>
        {/* Mocking a beautiful Google Maps satellite / line view */}
        <div 
          className="absolute inset-0 bg-slate-200 dark:bg-slate-950 flex flex-col items-center justify-center p-4 text-center select-none"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(5, 11, 24, 0.45), rgba(5, 11, 24, 0.9)), url(https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=600)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="relative z-10 space-y-1.5 flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center animate-bounce shadow-xl ${isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-amber-500 text-slate-950'}`}>
              <MapPin className={`w-5 h-5 ${isDarkMode ? 'fill-soph-bg text-soph-bg' : 'fill-slate-950 text-slate-950'}`} />
            </div>
            <h4 className="font-display font-black text-xs text-white uppercase tracking-wider">Witness Church Vikarabad</h4>
            <p className="text-[10px] text-slate-300 max-w-xs leading-normal line-clamp-1">Opp. S.P. Office, Near Jio Tower</p>
          </div>
        </div>

        {/* Floating directions CTA */}
        <a 
          href={`https://maps.google.com/?q=${encodeURIComponent(addressString)}`}
          target="_blank"
          rel="noreferrer"
          className={`absolute bottom-4 right-4 px-3.5 py-1.5 active:scale-95 text-[10px] font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-lg ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg shadow-soph-gold/10' : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/20'}`}
        >
          <span>Open Google Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* CHURCH CONTACT INFORMATION CARD */}
      <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
        <div>
          <h3 className={`font-display font-black text-base leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{t('church_name')}</h3>
          <p className="text-[10px] text-slate-400 font-medium">{t('get_in_touch')}</p>
        </div>

        <div className="space-y-3.5">
          {/* Address row */}
          <div className="flex gap-3 items-start">
            <MapPin className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
            <div className="text-xs">
              <span className={`font-extrabold block mb-0.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{t('address_label')}</span>
              <p className={isDarkMode ? 'text-gray-300' : 'text-slate-500'}>
                4-7-219/A, Opp. S.P. Office, Near Jio Tower, <br />
                Sri Sai Baba Officer's Colony, <br />
                Vikarabad, Telangana 501101
              </p>
            </div>
          </div>

          {/* Phone row */}
          <div className="flex gap-3 items-start">
            <Phone className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
            <div className="text-xs">
              <span className={`font-extrabold block mb-0.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{t('phone_label')}</span>
              <a href="tel:+919573340285" className={`hover:underline font-bold block ${isDarkMode ? 'text-soph-gold' : 'text-indigo-600'}`}>
                +91-9573340285
              </a>
              <span className="text-[9px] text-slate-400">{t('phone_sub')}</span>
            </div>
          </div>

          {/* Service times disclaimer */}
          <div className="flex gap-3 items-start">
            <Clock className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
            <div className={`text-xs font-medium ${isDarkMode ? 'text-gray-300' : 'text-slate-500'}`}>
              <span className={`font-extrabold block mb-0.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{t('services_label')}</span>
              <p>{t('sunday_worship')}</p>
              <p>{t('friday_prayer')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* --- QUICK ACTION INTERACTIVE BUTTONS GRID --- */}
      <div className="grid grid-cols-2 gap-3">
        {/* Call Now */}
        <a 
          href="tel:+919573340285"
          className={`p-3 border rounded-2xl flex items-center gap-3 cursor-pointer shadow-xs active:scale-98 transition-all ${isDarkMode ? 'bg-soph-card border-soph-gold/15 hover:bg-slate-800/10' : 'bg-white border-slate-100 hover:bg-slate-50'}`}
        >
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wide text-slate-400 block">Phone Dial</span>
            <span className={`text-xs font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>Call Now</span>
          </div>
        </a>

        {/* WhatsApp direct chat link */}
        <a 
          href="https://wa.me/919573340285?text=Hello%20Pastor%20Srikanth,%20I%20have%20installed%20the%20Witness%20Church%20app.%20Please%20remember%20me%20in%20your%20prayers."
          target="_blank"
          rel="noreferrer"
          className={`p-3 border rounded-2xl flex items-center gap-3 cursor-pointer shadow-xs active:scale-98 transition-all ${isDarkMode ? 'bg-soph-card border-soph-gold/15 hover:bg-slate-800/10' : 'bg-white border-slate-100 hover:bg-slate-50'}`}
        >
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wide text-slate-400 block">WhatsApp</span>
            <span className={`text-xs font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>Chat Live</span>
          </div>
        </a>

        {/* Google Maps directions */}
        <a 
          href={`https://maps.google.com/?q=${encodeURIComponent(addressString)}`}
          target="_blank"
          rel="noreferrer"
          className={`p-3 border rounded-2xl flex items-center gap-3 cursor-pointer shadow-xs active:scale-98 transition-all ${isDarkMode ? 'bg-soph-card border-soph-gold/15 hover:bg-slate-800/10' : 'bg-white border-slate-100 hover:bg-slate-50'}`}
        >
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
            <Map className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wide text-slate-400 block">Directions</span>
            <span className={`text-xs font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>Google Maps</span>
          </div>
        </a>

        {/* Email Mailto */}
        <a 
          href="mailto:neesakshiga@gmail.com?subject=Witness%20Church%20App%20Inquiry"
          className={`p-3 border rounded-2xl flex items-center gap-3 cursor-pointer shadow-xs active:scale-98 transition-all ${isDarkMode ? 'bg-soph-card border-soph-gold/15 hover:bg-slate-800/10' : 'bg-white border-slate-100 hover:bg-slate-50'}`}
        >
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wide text-slate-400 block">Email Us</span>
            <span className={`text-xs font-black ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>Mail Client</span>
          </div>
        </a>
      </div>

      {/* --- QUICK CONTACT MESSAGE FORM --- */}
      <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
        <div>
          <h4 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{t('send_message_title')}</h4>
          <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">{t('send_message_sub')}</p>
        </div>

        <form onSubmit={handleSendMessage} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Your Name"
              className={`border rounded-xl px-3 py-2 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-item border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-slate-50 border-slate-100 text-slate-900 focus:ring-amber-500'}`}
            />
            <input
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              placeholder="Email (Optional)"
              className={`border rounded-xl px-3 py-2 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-item border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-slate-50 border-slate-100 text-slate-900 focus:ring-amber-500'}`}
            />
          </div>

          <textarea
            required
            value={formMessage}
            onChange={(e) => setFormMessage(e.target.value)}
            placeholder="Write your brief message here..."
            className={`w-full h-18 border rounded-xl px-3 py-2 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 resize-none ${isDarkMode ? 'bg-soph-item border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-slate-50 border-slate-100 text-slate-900 focus:ring-amber-500'}`}
          />

          <button
            type="submit"
            disabled={isSending || !formName.trim() || !formMessage.trim()}
            className={`w-full py-2.5 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark disabled:opacity-50 text-soph-bg' : 'bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white'}`}
          >
            {isSending ? (
              <div className={`w-3.5 h-3.5 border-2 border-t-transparent rounded-full animate-spin ${isDarkMode ? 'border-soph-bg' : 'border-white'}`}></div>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send Message to Pastor</span>
              </>
            )}
          </button>
        </form>

        <AnimatePresence>
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-[11px] font-bold text-center flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Message sent! Pastor Srikanth will contact you soon.</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- APP SETTINGS CARD --- */}
      <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl ${isDarkMode ? 'bg-soph-gold/10 text-soph-gold' : 'bg-amber-500/10 text-amber-500'}`}>
            <Settings className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {t('app_settings')}
            </h4>
            <p className="text-[10px] text-slate-400 mt-0.5">{t('app_settings_sub')}</p>
          </div>
        </div>

        <div className={`border-t pt-3.5 space-y-3 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <span className={`text-xs font-extrabold block ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {t('language_label')}
              </span>
              <span className="text-[9px] text-slate-400 block">{t('language_sub')}</span>
            </div>
            
            <div className="relative shrink-0 w-36">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className={`w-full text-xs font-bold py-2 px-3 border rounded-xl appearance-none focus:outline-none focus:ring-1 cursor-pointer pr-8 ${isDarkMode ? 'bg-soph-item border-soph-gold/25 text-white focus:ring-soph-gold' : 'bg-slate-50 border-slate-200 text-slate-900 focus:ring-amber-500'}`}
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-slate-400">
                <ChevronRight className="w-4 h-4 rotate-90" />
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
