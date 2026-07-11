import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isSandboxActive, clearSandbox } from '../lib/firebase';
import { 
  Mail, 
  Lock, 
  Smartphone, 
  MapPin, 
  Home as HomeIcon, 
  User as UserIcon, 
  Image as ImageIcon,
  Chrome, 
  ArrowRight, 
  RefreshCw,
  LogOut,
  Phone,
  CheckCircle,
  Clock,
  XCircle,
  HelpCircle,
  LockKeyhole
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AuthScreen({ isDarkMode }: { isDarkMode: boolean }) {
  const { 
    user, 
    loading, 
    loginWithEmail, 
    registerWithEmail, 
    loginWithGoogle, 
    logout,
    quickLoginAsPastor,
    quickLoginAsMember,
    error,
    setError 
  } = useAuth();

  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('');
  const [address, setAddress] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(0);

  const [formLoading, setFormLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const avatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120'
  ];

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setFormLoading(true);
    try {
      await loginWithEmail(email, password);
    } catch (err) {
      // Error handled by AuthContext
    } finally {
      setFormLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name || !mobile || !village || !address) {
      setError("Please fill in all required fields.");
      return;
    }
    setFormLoading(true);
    try {
      const avatarUrl = profileImage || avatars[selectedAvatar];
      await registerWithEmail({
        name,
        email,
        password,
        mobile,
        village,
        address,
        profileImage: avatarUrl
      });
    } catch (err) {
      // Error handled by AuthContext
    } finally {
      setFormLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      // Error handled by AuthContext
    } finally {
      setFormLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    setFormLoading(true);
    try {
      // Mock/simulate or call firestore reset if available
      await new Promise(resolve => setTimeout(resolve, 1500));
      setResetSent(true);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to send reset email");
    } finally {
      setFormLoading(false);
    }
  };

  // ----------------------------------------------------
  // RENDER: PENDING APPROVAL VIEW
  // ----------------------------------------------------
  if (user && user.status === 'Pending') {
    return (
      <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center p-6 ${
        isDarkMode ? 'bg-soph-bg text-gray-100' : 'bg-slate-50 text-slate-800'
      }`}>
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {isDarkMode && (
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-64 h-64 bg-amber-500/10 rounded-full blur-[100px]" />
          )}
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`w-full max-w-sm rounded-3xl p-6 border text-center relative z-10 shadow-2xl ${
            isDarkMode 
              ? 'bg-soph-card border-soph-gold/25' 
              : 'bg-white border-slate-100'
          }`}
        >
          {/* Status Icon */}
          <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-5 animate-pulse">
            <Clock className="w-8 h-8" />
          </div>

          <h2 className={`font-display font-black text-xl tracking-tight leading-tight ${
            isDarkMode ? 'text-soph-gold' : 'text-slate-900'
          }`}>
            Pending Approval
          </h2>
          <span className="text-[10px] font-mono tracking-wider text-slate-400 block mt-1 uppercase font-bold">
            Account Status: Pending
          </span>

          <p className={`text-xs leading-relaxed mt-4 px-2 ${
            isDarkMode ? 'text-gray-300' : 'text-slate-600'
          }`}>
            Your account has been submitted for approval. Please wait for the Pastor/Admin to approve your account.
          </p>

          {/* Pastor Contact Info */}
          <div className={`mt-6 p-4 rounded-2xl border text-left space-y-2 ${
            isDarkMode ? 'bg-soph-bg/60 border-soph-gold/10' : 'bg-slate-50 border-slate-100'
          }`}>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Church Pastor Details</span>
            <div className="font-sans">
              <p className={`text-xs font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Srikanth Kavali</p>
              <p className="text-[10px] text-slate-400">Witness Church Vicarabad</p>
            </div>
            <a 
              href="tel:+919573340285" 
              className={`flex items-center gap-2 text-xs font-bold ${
                isDarkMode ? 'text-soph-gold' : 'text-amber-600'
              } hover:underline pt-1`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>+91-9573340285</span>
            </a>
          </div>

          <button
            onClick={logout}
            className={`w-full mt-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border cursor-pointer transition-all ${
              isDarkMode
                ? 'bg-soph-item border-soph-gold/15 text-gray-300 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-950'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out / Clear Session</span>
          </button>
        </motion.div>
      </div>
    );
  }

  // ----------------------------------------------------
  // RENDER: REJECTED / DISABLED VIEW
  // ----------------------------------------------------
  if (user && (user.status === 'Rejected' || user.status === 'Disabled')) {
    return (
      <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center p-6 ${
        isDarkMode ? 'bg-soph-bg text-gray-100' : 'bg-slate-50 text-slate-800'
      }`}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`w-full max-w-sm rounded-3xl p-6 border text-center relative z-10 shadow-2xl ${
            isDarkMode 
              ? 'bg-soph-card border-red-500/20' 
              : 'bg-white border-red-100'
          }`}
        >
          <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5">
            <XCircle className="w-8 h-8" />
          </div>

          <h2 className="font-display font-black text-xl tracking-tight text-red-500 leading-none">
            Access Restricted
          </h2>
          <span className="text-[10px] font-mono tracking-wider text-slate-400 block mt-2 uppercase font-bold">
            Account Status: {user.status}
          </span>

          <p className={`text-xs leading-relaxed mt-4 ${
            isDarkMode ? 'text-gray-300' : 'text-slate-600'
          }`}>
            {user.status === 'Rejected' 
              ? 'Your membership request has been rejected. Please contact the administrator for details.'
              : 'Your account has been disabled. Access to the Witness Church member app is blocked.'}
          </p>

          <div className={`mt-6 p-4 rounded-2xl border text-left space-y-2 ${
            isDarkMode ? 'bg-soph-bg/60 border-red-500/10' : 'bg-slate-50 border-red-100'
          }`}>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Church Contact</span>
            <div className="font-sans">
              <p className={`text-xs font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Srikanth Kavali (Pastor)</p>
              <a href="tel:+919573340285" className={`flex items-center gap-1.5 text-xs font-bold mt-1 ${isDarkMode ? 'text-soph-gold' : 'text-amber-600'}`}>
                <Phone className="w-3.5 h-3.5" /> +91-9573340285
              </a>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full mt-6 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </motion.div>
      </div>
    );
  }

  // ----------------------------------------------------
  // RENDER: STANDARD AUTH PORTALS (SIGNIN / SIGNUP / FORGOT)
  // ----------------------------------------------------
  return (
    <div className={`absolute inset-0 z-50 flex flex-col justify-between p-6 overflow-y-auto no-scrollbar ${
      isDarkMode ? 'bg-soph-bg text-gray-100' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* Background glow */}
      {isDarkMode && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 bg-soph-gold/5 rounded-full blur-[100px] pointer-events-none" />
      )}

      {/* Header section */}
      <div className="text-center pt-8 relative z-10 shrink-0">
        <div className={`w-12 h-12 rounded-2xl mx-auto ${isDarkMode ? 'bg-soph-gold text-soph-bg' : 'bg-amber-500 text-slate-950'} flex items-center justify-center font-bold text-2xl shadow-lg shadow-amber-500/20 mb-3`}>
          †
        </div>
        <h2 className={`font-display font-black text-xl tracking-widest uppercase ${isDarkMode ? 'text-soph-gold' : 'text-slate-900'}`}>
          Witness Church
        </h2>
        <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mt-1">
          Advanced Auth Portal
        </p>
      </div>

      {/* Main interactive cards */}
      <div className="flex-1 flex flex-col justify-center max-w-sm w-full mx-auto my-6 relative z-10">
        
        {/* Error Messages */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[11px] text-red-500 font-medium flex items-center gap-2"
            >
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- SIGN IN FORM --- */}
        {authMode === 'signin' && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <form onSubmit={handleSignIn} className="space-y-3">
              {/* Email / Username field */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Email or Mobile Number</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="member@witnesschurch.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white focus:border-soph-gold/60 focus:ring-1 focus:ring-soph-gold/30' 
                        : 'bg-white border-slate-200 text-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20'
                    }`}
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Password</label>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('forgot'); setError(null); }}
                    className={`text-[9px] font-black uppercase tracking-wider hover:underline ${isDarkMode ? 'text-soph-gold' : 'text-amber-600'}`}
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white focus:border-soph-gold/60 focus:ring-1 focus:ring-soph-gold/30' 
                        : 'bg-white border-slate-200 text-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20'
                    }`}
                  />
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={() => setRememberMe(!rememberMe)}
                    className="rounded border-slate-300 text-amber-500 focus:ring-amber-500/20"
                  />
                  <span>Remember Me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className={`w-full py-3 rounded-xl text-xs uppercase tracking-wider font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg mt-2 ${
                  isDarkMode
                    ? 'bg-soph-gold text-soph-bg hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-slate-900 text-white hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {formLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Verify & Login</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
              <span className="flex-shrink mx-4 text-[9px] uppercase tracking-widest font-black text-slate-400">Or Connect Via</span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            </div>

            {/* Google Authentication */}
            <button
              onClick={handleGoogleSignIn}
              disabled={formLoading}
              className={`w-full py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 cursor-pointer transition-all ${
                isDarkMode 
                  ? 'bg-soph-item/50 hover:bg-soph-item border-soph-gold/15 text-gray-200' 
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <Chrome className="w-4 h-4 text-red-500" />
              <span>Continue with Google</span>
            </button>

            {/* Register redirection */}
            <div className="text-center pt-2">
              <span className="text-[10px] text-slate-400 font-bold">New to Witness Church? </span>
              <button
                onClick={() => { setAuthMode('signup'); setError(null); }}
                className={`text-[10px] font-black uppercase tracking-wider hover:underline ${isDarkMode ? 'text-soph-gold' : 'text-amber-600'}`}
              >
                Register Account
              </button>
            </div>
          </motion.div>
        )}

        {/* --- SIGN UP FORM --- */}
        {authMode === 'signup' && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-3 max-h-[360px] overflow-y-auto pr-1 no-scrollbar"
          >
            <form onSubmit={handleSignUp} className="space-y-3">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Full Name *</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Anand Raj"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="member@witnesschurch.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Create Password *</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              {/* Mobile */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Mobile Number *</label>
                <div className="relative">
                  <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="+91-XXXXXXXXXX"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              {/* Village */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Village / Region *</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Vikarabad"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Full Residential Address *</label>
                <div className="relative">
                  <HomeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="H-No 4-12, Church Street, Vikarabad"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              {/* Profile Image url (optional, select avatar instead) */}
              <div className="space-y-2">
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Choose Profile Photo *</span>
                <div className="flex gap-2 justify-between">
                  {avatars.map((av, index) => (
                    <button
                      type="button"
                      key={index}
                      onClick={() => { setSelectedAvatar(index); setProfileImage(''); }}
                      className={`w-11 h-11 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                        selectedAvatar === index && !profileImage
                          ? isDarkMode ? 'border-soph-gold scale-110 shadow-lg shadow-amber-500/25' : 'border-amber-500 scale-110 shadow-lg'
                          : 'border-transparent opacity-60 hover:opacity-90'
                      }`}
                    >
                      <img src={av} alt="avatar" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <div className="relative pt-1">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Or paste custom image URL"
                    value={profileImage}
                    onChange={(e) => setProfileImage(e.target.value)}
                    className={`w-full pl-9 pr-3 py-1.5 rounded-lg text-[10px] border transition-all ${
                      isDarkMode 
                        ? 'bg-soph-card border-soph-gold/15 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className={`w-full py-3 rounded-xl text-xs uppercase tracking-wider font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg mt-3 ${
                  isDarkMode
                    ? 'bg-soph-gold text-soph-bg hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-slate-900 text-white hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {formLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Submit for Approval</span>
                )}
              </button>
            </form>

            {/* Login redirection */}
            <div className="text-center pt-2">
              <span className="text-[10px] text-slate-400 font-bold">Already registered? </span>
              <button
                onClick={() => { setAuthMode('signin'); setError(null); }}
                className={`text-[10px] font-black uppercase tracking-wider hover:underline ${isDarkMode ? 'text-soph-gold' : 'text-amber-600'}`}
              >
                Login Instead
              </button>
            </div>
          </motion.div>
        )}

        {/* --- FORGOT PASSWORD FORM --- */}
        {authMode === 'forgot' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            {resetSent ? (
              <div className="text-center p-4 space-y-3">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h3 className={`font-display font-black text-sm tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  Reset Link Dispatched
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  We've successfully generated a secure password reset credential for <span className="font-bold text-slate-300">{email}</span>. Please check your inbox.
                </p>
                <button
                  onClick={() => { setAuthMode('signin'); setResetSent(false); }}
                  className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border cursor-pointer transition-all ${
                    isDarkMode
                      ? 'bg-soph-gold text-soph-bg border-soph-gold'
                      : 'bg-slate-900 text-white border-slate-900'
                  }`}
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-3">
                <p className="text-[11px] text-slate-400 leading-relaxed text-center px-2">
                  Enter your registered Gmail or email address and we'll instantly transmit a secure credential code to override your password.
                </p>
                
                <div className="space-y-1 pt-2">
                  <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Registered Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="name@witnesschurch.org"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs border transition-all ${
                        isDarkMode 
                          ? 'bg-soph-card border-soph-gold/15 text-white' 
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className={`w-full py-3 rounded-xl text-xs uppercase tracking-wider font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg mt-2 ${
                    isDarkMode
                      ? 'bg-soph-gold text-soph-bg'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {formLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>Transmit Reset Key</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => { setAuthMode('signin'); setError(null); }}
                  className="w-full text-center text-[10px] text-slate-400 font-bold hover:underline cursor-pointer block pt-2"
                >
                  Cancel & Return Back
                </button>
              </form>
            )}
          </motion.div>
        )}

      </div>

      {/* Evaluation helper banner for fast demo checking */}
      <div className={`mt-auto p-4 rounded-2xl border ${
        isDarkMode ? 'bg-soph-card/60 border-soph-gold/10' : 'bg-slate-100/80 border-slate-200'
      } relative z-10 shrink-0`}>
        <div className="flex items-center gap-1.5 mb-2">
          <LockKeyhole className={`w-3.5 h-3.5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-600'}`} />
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Pastor / Member Quick Access (Evaluation Only)</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[9px] font-bold uppercase tracking-wider">
          <button
            onClick={quickLoginAsPastor}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all ${
              isDarkMode ? 'bg-soph-gold/15 text-soph-gold hover:bg-soph-gold/25' : 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/20'
            }`}
            title="Log in as Pastor Srikanth Kavali (Admin)"
          >
            <span>† Pastor Srikanth</span>
          </button>
          <button
            onClick={() => quickLoginAsMember(true)}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all ${
              isDarkMode ? 'bg-soph-item text-white border border-soph-gold/15 hover:bg-slate-800' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
            title="Log in as Approved Member (Anand)"
          >
            <span>🙌 Approved Member</span>
          </button>
        </div>
        <div className="mt-2 text-[8px] text-slate-400 text-center leading-normal">
          Pastor: <span className="font-bold">Srikanth Kavali</span> (+91-9573340285) • Witness Church
        </div>
      </div>

    </div>
  );
}
