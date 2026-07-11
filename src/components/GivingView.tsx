import React, { useState } from 'react';
import { 
  Gift, 
  ChevronLeft, 
  Copy, 
  Check, 
  Heart, 
  CheckCircle2, 
  CreditCard, 
  Info,
  DollarSign,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GivingViewProps {
  onBack: () => void;
  isDarkMode: boolean;
}

export default function GivingView({ onBack, isDarkMode }: GivingViewProps) {
  const [giveAmount, setGiveAmount] = useState<string>("");
  const [giveCategory, setGiveCategory] = useState<string>("Village Gospel Mission");
  const [donorName, setDonorName] = useState<string>("");
  const [donorPhone, setDonorPhone] = useState<string>("");
  
  // Clipboard copy states
  const [copiedAccount, setCopiedAccount] = useState<boolean>(false);
  const [copiedIfsc, setCopiedIfsc] = useState<boolean>(false);
  
  // Simulation states
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showReceipt, setShowReceipt] = useState<boolean>(false);

  const bankDetails = {
    accountName: "Witness Church",
    bankName: "State Bank of India (SBI)",
    accountNumber: "40957334028",
    ifscCode: "SBIN0020120",
    branch: "Vikarabad Town Branch"
  };

  const copyToClipboard = (text: string, type: 'account' | 'ifsc') => {
    try {
      navigator.clipboard.writeText(text);
      if (type === 'account') {
        setCopiedAccount(true);
        setTimeout(() => setCopiedAccount(false), 2500);
      } else {
        setCopiedIfsc(true);
        setTimeout(() => setCopiedIfsc(false), 2500);
      }
    } catch (e) {
      // Browser permissions error
    }
  };

  const handleProceedGiving = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giveAmount || isNaN(Number(giveAmount)) || Number(giveAmount) <= 0) return;

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setShowReceipt(true);
    }, 1500);
  };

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
          Online Giving
        </span>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6 px-5 pt-4 space-y-5">
        
        {/* Intro */}
        <div className="text-center space-y-1">
          <Gift className={`w-8 h-8 mx-auto animate-pulse ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
          <h3 className={`font-display font-black text-base leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Sow a Blessing
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            &ldquo;Every man according as he purposeth in his heart, so let him give... for God loveth a cheerful giver.&rdquo; <span className={isDarkMode ? 'text-soph-gold font-bold' : 'font-bold'}>- 2 Cor 9:7</span>
          </p>
        </div>

        {/* --- BANK ACCOUNT DETAILS FOR GIVING --- */}
        <div className={`rounded-3xl p-5 shadow-xl space-y-4 border ${isDarkMode ? 'bg-gradient-to-br from-soph-card via-soph-bg to-soph-item border-soph-gold/25 text-white' : 'bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white border-white/5'}`}>
          <div>
            <span className={`text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md ${isDarkMode ? 'text-soph-gold bg-soph-gold/15 border border-soph-gold/30' : 'text-amber-400 bg-amber-400/15 border border-amber-400/30'}`}>
              Direct Bank Transfer
            </span>
            <h4 className="text-xs font-black mt-2">Witness Church Congregation Account</h4>
            <p className="text-[10px] text-slate-300">You can transfer tithes, offerings, or village outreach funds directly:</p>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            {/* Account Name */}
            <div className="flex justify-between items-center py-1.5 border-b border-white/10">
              <span className="text-slate-400 font-sans text-[10px]">Account Name</span>
              <span className="font-bold text-white">{bankDetails.accountName}</span>
            </div>

            {/* Bank Name */}
            <div className="flex justify-between items-center py-1.5 border-b border-white/10">
              <span className="text-slate-400 font-sans text-[10px]">Bank Name</span>
              <span className="font-bold text-white text-right text-[11px]">{bankDetails.bankName}</span>
            </div>

            {/* Account Number with Copy */}
            <div className="flex justify-between items-center py-1.5 border-b border-white/10">
              <span className="text-slate-400 font-sans text-[10px]">Account No.</span>
              <div className="flex items-center gap-2">
                <span className={`font-bold tracking-wider ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`}>{bankDetails.accountNumber}</span>
                <button 
                  onClick={() => copyToClipboard(bankDetails.accountNumber, 'account')}
                  className="p-1 rounded-md bg-white/10 hover:bg-white/25 text-white transition-colors cursor-pointer"
                  title="Copy account number"
                >
                  {copiedAccount ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* IFSC Code with Copy */}
            <div className="flex justify-between items-center py-1.5 border-b border-white/10">
              <span className="text-slate-400 font-sans text-[10px]">IFSC Code</span>
              <div className="flex items-center gap-2">
                <span className={`font-bold tracking-wider ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`}>{bankDetails.ifscCode}</span>
                <button 
                  onClick={() => copyToClipboard(bankDetails.ifscCode, 'ifsc')}
                  className="p-1 rounded-md bg-white/10 hover:bg-white/25 text-white transition-colors cursor-pointer"
                  title="Copy IFSC code"
                >
                  {copiedIfsc ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Branch */}
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-400 font-sans text-[10px]">Branch</span>
              <span className="font-bold text-white text-[11px]">{bankDetails.branch}</span>
            </div>
          </div>
        </div>

        {/* --- SIMULATED SECURE UPI TRANSACTION PANEL --- */}
        <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}>
          <div className={`flex items-center gap-2 border-b pb-3 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
            <CreditCard className={`w-4.5 h-4.5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
            <div>
              <h4 className={`text-xs font-black leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Simulated App Payment Portal</h4>
              <p className="text-[9px] text-slate-400">Mock secure UPI simulation (GPAY, PHONEPE)</p>
            </div>
          </div>

          <form onSubmit={handleProceedGiving} className="space-y-3.5">
            {/* Amount input */}
            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block">Giving Amount (₹ INR)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-400">₹</span>
                <input
                  type="number"
                  required
                  min="1"
                  value={giveAmount}
                  onChange={(e) => setGiveAmount(e.target.value)}
                  placeholder="e.g. 1000"
                  className={`w-full border rounded-2xl py-3 pl-8 pr-4 text-xs font-extrabold focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-item border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-slate-50 border-slate-100 text-slate-900 focus:ring-amber-500'}`}
                />
              </div>
            </div>

            {/* Category Select */}
            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block">Giving Category</label>
              <select
                value={giveCategory}
                onChange={(e) => setGiveCategory(e.target.value)}
                className={`w-full border rounded-2xl py-3 px-4 text-xs appearance-none focus:outline-none focus:ring-1 cursor-pointer ${isDarkMode ? 'bg-soph-item border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-slate-50 border-slate-100 text-slate-900 focus:ring-amber-500'}`}
              >
                <option value="Tithe (10%)" className={isDarkMode ? 'bg-soph-card' : ''}>Tithe (10%)</option>
                <option value="Thanksgiving Seed" className={isDarkMode ? 'bg-soph-card' : ''}>Thanksgiving Seed</option>
                <option value="Village Gospel Mission" className={isDarkMode ? 'bg-soph-card' : ''}>Village Gospel Mission</option>
                <option value="Youth & Children Ministry" className={isDarkMode ? 'bg-soph-card' : ''}>Youth & Children Ministry</option>
                <option value="Love offering / Worship" className={isDarkMode ? 'bg-soph-card' : ''}>Love offering / Worship</option>
              </select>
            </div>

            {/* Donor Name optional */}
            <div className="space-y-1">
              <label className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block">Donor Name (Optional)</label>
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Write your name"
                className={`w-full border rounded-2xl py-2.5 px-4 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 ${isDarkMode ? 'bg-soph-item border-soph-gold/15 text-white focus:ring-soph-gold' : 'bg-slate-50 border-slate-100 text-slate-900 focus:ring-amber-500'}`}
              />
            </div>

            <button
              type="submit"
              disabled={isProcessing || !giveAmount}
              className={`w-full py-3.5 font-black text-xs rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg disabled:opacity-50' : 'bg-amber-500 hover:bg-amber-600 text-slate-950 disabled:opacity-50'}`}
            >
              {isProcessing ? (
                <>
                  <div className={`w-3.5 h-3.5 border-2 border-t-transparent rounded-full animate-spin ${isDarkMode ? 'border-soph-bg' : 'border-slate-950'}`}></div>
                  <span>Securing UPI Connection...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Proceed with ₹{giveAmount || '0'} offering</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className={`p-4 rounded-2xl text-[10px] text-slate-400 italic flex gap-2 leading-relaxed ${isDarkMode ? 'bg-soph-gold/5' : 'bg-amber-500/5'}`}>
          <Info className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
          <span>
            Every single seed sown in online giving supports our rural evangelical village gospel outlines, emergency medical relief, and local daily night video fellowships in the Vikarabad region.
          </span>
        </div>

      </div>

      {/* --- RECEIPT DIALOG MODAL --- */}
      <AnimatePresence>
        {showReceipt && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`rounded-3xl p-6 border text-center space-y-4 max-w-sm shadow-2xl relative w-full ${isDarkMode ? 'bg-soph-card border-soph-gold/25 text-slate-100' : 'bg-white border-slate-100 text-slate-800'}`}
            >
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-500 flex items-center justify-center mx-auto text-xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-widest font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
                  Payment Successful
                </span>
                <h4 className={`font-display font-black text-base mt-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>₹{giveAmount} Received</h4>
                <p className="text-[10px] text-slate-400">Thank you for your generous backing!</p>
              </div>

              {/* Receipt info */}
              <div className={`border-y border-dashed py-3.5 space-y-2.5 font-mono text-[10px] text-left text-slate-600 dark:text-slate-300 ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}>
                <div className="flex justify-between">
                  <span>Category</span>
                  <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{giveCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span>Donor</span>
                  <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{donorName || "Anonymous Believer"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Reference ID</span>
                  <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>TXN-{Date.now().toString().slice(-8)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className="font-bold text-emerald-500">Secured UPI Seed</span>
                </div>
              </div>

              <blockquote className="text-xs italic text-slate-400 font-serif leading-relaxed px-2">
                &ldquo;And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work.&rdquo; <br />
                <span className={`font-sans font-bold text-[10px] not-italic block mt-1 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`}>2 Corinthians 9:8</span>
              </blockquote>

              <button
                onClick={() => {
                  setShowReceipt(false);
                  setGiveAmount("");
                  setDonorName("");
                  onBack(); // Go back home
                }}
                className={`w-full py-2.5 font-bold text-xs rounded-xl transition-colors cursor-pointer ${isDarkMode ? 'bg-soph-gold hover:bg-soph-gold-dark text-soph-bg' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'}`}
              >
                Close & Return Home
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
