import React, { useState, useEffect } from 'react';
import { 
  ImageIcon, 
  ChevronLeft, 
  X, 
  Calendar, 
  ChevronRight, 
  Tag,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GALLERY_DATA } from '../data/galleryData';
import { GalleryPhoto } from '../types';
import { db, collection, getDocs } from '../lib/firebase';

interface GalleryViewProps {
  onBack: () => void;
  isDarkMode: boolean;
}

export default function GalleryView({ onBack, isDarkMode }: GalleryViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);
  const [photos, setPhotos] = useState<GalleryPhoto[]>(GALLERY_DATA);

  const categories = [
    "All", 
    "Worship Services", 
    "Baptism", 
    "Youth Meetings", 
    "Children's Ministry", 
    "Gospel Meetings", 
    "Special Events"
  ];

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'gallery'));
        const dbPhotos: GalleryPhoto[] = [];
        querySnapshot.forEach(docSnap => {
          dbPhotos.push(docSnap.data() as GalleryPhoto);
        });
        if (dbPhotos.length > 0) {
          const combined = [...dbPhotos, ...GALLERY_DATA.filter(p => !dbPhotos.some(d => d.id === p.id))];
          setPhotos(combined);
        }
      } catch (err) {
        console.error("Error loading db gallery:", err);
      }
    };
    fetchPhotos();
  }, []);

  const filteredPhotos = photos.filter(photo => {
    if (activeCategory === "All") return true;
    return photo.category === activeCategory;
  });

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
          Photo Gallery
        </span>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6 px-5 pt-4 space-y-5">
        
        {/* Intro */}
        <div className="space-y-1">
          <h3 className={`font-display font-black text-base leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Our Church Life
          </h3>
          <p className="text-xs text-slate-400">Captured memories of God's wonderful works in Vikarabad</p>
        </div>

        {/* Category Pills Slider */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 shrink-0">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 text-[10px] uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer shrink-0 border ${
                activeCategory === cat 
                  ? isDarkMode 
                    ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-md'
                    : 'bg-amber-500 text-slate-950 border-amber-500 shadow-md' 
                  : isDarkMode
                    ? 'bg-soph-card text-gray-400 border-soph-gold/15 hover:bg-slate-800/20'
                    : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Image Grid */}
        <div className="grid grid-cols-2 gap-3.5">
          <AnimatePresence>
            {filteredPhotos.map(photo => (
              <motion.div
                key={photo.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => setActivePhoto(photo)}
                className={`relative aspect-square rounded-2xl overflow-hidden border group cursor-pointer shadow-xs hover:shadow-md transition-shadow ${isDarkMode ? 'border-soph-gold/15' : 'border-slate-100'}`}
              >
                <img 
                  src={photo.url} 
                  alt={photo.caption} 
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                
                {/* Visual hover caption gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex flex-col justify-end p-3 text-white">
                  <span className={`text-[8px] uppercase tracking-wider font-extrabold block mb-0.5 ${isDarkMode ? 'text-soph-gold' : 'text-amber-400'}`}>
                    {photo.category}
                  </span>
                  <p className="text-[10px] font-bold line-clamp-2 leading-tight">
                    {photo.caption}
                  </p>
                </div>

                <div className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/40 backdrop-blur-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>

      {/* --- PHOTO LIGHTBOX FULLSCREEN OVERLAY --- */}
      <AnimatePresence>
        {activePhoto && (
          <div className="absolute inset-0 z-50 bg-black/98 flex flex-col justify-between p-6">
            {/* Header action */}
            <div className="flex justify-between items-center text-white shrink-0 mt-8">
              <span className="text-xs font-mono text-slate-400">{activePhoto.date}</span>
              <button 
                onClick={() => setActivePhoto(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Picture */}
            <div className="flex-1 flex items-center justify-center relative my-4">
              <img 
                src={activePhoto.url} 
                alt={activePhoto.caption}
                className="max-w-full max-h-[50vh] object-contain rounded-2xl shadow-2xl border border-white/5"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Description Text Footer */}
            <div className="text-white space-y-2 text-center pb-8 shrink-0">
              <span className={`inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-black px-2.5 py-0.5 rounded-md ${isDarkMode ? 'text-soph-gold bg-soph-gold/10 border border-soph-gold/25' : 'text-amber-400 bg-amber-400/10 border border-amber-400/25'}`}>
                <Tag className="w-3 h-3" />
                {activePhoto.category}
              </span>
              <h4 className="font-display font-black text-sm sm:text-base leading-tight max-w-sm mx-auto">
                {activePhoto.caption}
              </h4>
              <p className="text-[10px] text-slate-400">Witness Church Vikarabad congregation</p>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
