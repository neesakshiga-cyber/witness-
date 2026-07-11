import React, { useState, useEffect } from 'react';
import { 
  User, 
  Phone, 
  MapPin, 
  Mail, 
  ChevronLeft, 
  Save, 
  Camera, 
  CheckCircle, 
  Lock,
  LogOut,
  Sparkles,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

interface ProfileViewProps {
  onBack: () => void;
  isDarkMode: boolean;
}

export default function ProfileView({ onBack, isDarkMode }: ProfileViewProps) {
  const { user, updateUserProfile, logout } = useAuth();
  
  // Form fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('');
  const [address, setAddress] = useState('');
  const [profileImage, setProfileImage] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setMobile(user.mobile || '');
      setVillage(user.village || '');
      setAddress(user.address || '');
      setProfileImage(user.profileImage || '');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name.trim() || !mobile.trim() || !village.trim() || !address.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await updateUserProfile(user.uid, {
        name: name.trim(),
        mobile: mobile.trim(),
        village: village.trim(),
        address: address.trim(),
        profileImage: profileImage.trim()
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const avatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120'
  ];

  if (!user) return null;

  return (
    <div className={`absolute inset-0 z-40 flex flex-col pt-14 ${isDarkMode ? 'bg-soph-bg' : 'bg-slate-50'}`}>
      {/* Header */}
      <div className={`h-14 px-4 border-b flex items-center justify-between shrink-0 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
        <button 
          onClick={onBack}
          className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <span className={`font-display font-black text-sm tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          Member Profile
        </span>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-6">
        {/* Profile Card Summary */}
        <div className={`rounded-3xl p-5 border relative overflow-hidden ${
          isDarkMode ? 'bg-gradient-to-br from-soph-card to-soph-item border-soph-gold/25' : 'bg-gradient-to-br from-indigo-900 to-indigo-950 text-white'
        }`}>
          <div className="flex items-center gap-4 relative z-10">
            <div className={`w-18 h-18 rounded-2xl overflow-hidden shrink-0 border-2 relative group ${
              isDarkMode ? 'border-soph-gold' : 'border-amber-400'
            }`}>
              <img 
                src={profileImage || avatars[0]} 
                alt={user.name} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className={`text-[9px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md ${
                isDarkMode ? 'bg-soph-gold/15 text-soph-gold border border-soph-gold/30' : 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
              }`}>
                {user.role === 'Pastor Admin' ? 'Pastor Admin' : 'Church Member'}
              </span>
              <h2 className={`font-display font-black text-lg tracking-tight mt-1 leading-tight ${isDarkMode ? 'text-soph-gold' : 'text-white'}`}>
                {user.name}
              </h2>
              <p className="text-[10px] text-slate-300 font-medium mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className={`mt-4 pt-4 border-t flex justify-between items-center text-xs ${isDarkMode ? 'border-soph-gold/15' : 'border-white/10'}`}>
            <span className="text-slate-400 text-[10px]">Village Congregation:</span>
            <span className={`font-bold ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`}>{user.village}</span>
          </div>
        </div>

        {/* Success / Error Banners */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-2xl flex items-center gap-2.5 text-emerald-500 text-xs font-bold"
            >
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>Profile updated successfully! Changes saved to database.</span>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-500/10 border border-red-500/20 p-3.5 rounded-2xl text-red-500 text-xs font-bold"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Profile Edit Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <h3 className={`font-display font-black text-xs uppercase tracking-wider ${isDarkMode ? 'text-soph-gold/80' : 'text-slate-500'}`}>
            Edit Account Details
          </h3>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input 
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs font-bold border transition-all ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:border-soph-gold' : 'bg-white border-slate-200 text-slate-800'
                }`}
              />
            </div>
          </div>

          {/* Mobile Number */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Mobile Number</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input 
                type="tel"
                required
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs font-bold border transition-all ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:border-soph-gold' : 'bg-white border-slate-200 text-slate-800'
                }`}
              />
            </div>
          </div>

          {/* Village */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Village</label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input 
                type="text"
                required
                value={village}
                onChange={e => setVillage(e.target.value)}
                placeholder="e.g. Vikarabad"
                className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs font-bold border transition-all ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:border-soph-gold' : 'bg-white border-slate-200 text-slate-800'
                }`}
              />
            </div>
          </div>

          {/* Detailed Address */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Detailed Address</label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-4 w-4.5 h-4.5 text-slate-400" />
              <textarea 
                required
                rows={3}
                value={address}
                onChange={e => setAddress(e.target.value)}
                className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs font-bold border transition-all ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:border-soph-gold' : 'bg-white border-slate-200 text-slate-800'
                }`}
              />
            </div>
          </div>

          {/* Profile Photo URL */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Profile Photo Link / URL</label>
            <div className="relative">
              <Camera className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input 
                type="url"
                value={profileImage}
                onChange={e => setProfileImage(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs font-bold border transition-all ${
                  isDarkMode ? 'bg-soph-card border-soph-gold/15 text-white focus:border-soph-gold' : 'bg-white border-slate-200 text-slate-800'
                }`}
              />
            </div>
          </div>

          {/* Quick Avatar selector */}
          <div className="space-y-2 pt-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Or Select Default Avatar</span>
            <div className="flex gap-3">
              {avatars.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setProfileImage(url)}
                  className={`w-11 h-11 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    profileImage === url ? (isDarkMode ? 'border-soph-gold scale-105' : 'border-indigo-600 scale-105') : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={url} alt={`avatar-${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={isSaving}
              className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-all ${
                isDarkMode 
                  ? 'bg-soph-gold text-soph-bg' 
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>

        {/* Logout section */}
        <div className={`pt-6 border-t ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-200'}`}>
          <button
            onClick={() => {
              onBack();
              logout();
            }}
            className="w-full py-3 rounded-xl text-red-500 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out From Account</span>
          </button>
        </div>

      </div>
    </div>
  );
}
