import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  ChevronLeft, 
  Tag, 
  Bell, 
  Check, 
  Map, 
  ExternalLink 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EVENTS_DATA } from '../data/eventsData';
import { ChurchEvent } from '../types';
import { db, collection, getDocs } from '../lib/firebase';

interface EventsViewProps {
  onBack: () => void;
  isDarkMode: boolean;
  addNotification: (title: string, content: string, category: 'urgent' | 'general' | 'prayer') => void;
}

export default function EventsView({ onBack, isDarkMode, addNotification }: EventsViewProps) {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);
  const [events, setEvents] = useState<ChurchEvent[]>(EVENTS_DATA);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'events'));
        const dbEvents: ChurchEvent[] = [];
        querySnapshot.forEach(docSnap => {
          dbEvents.push(docSnap.data() as ChurchEvent);
        });
        if (dbEvents.length > 0) {
          const combined = [...dbEvents, ...EVENTS_DATA.filter(e => !dbEvents.some(d => d.id === e.id))];
          setEvents(combined);
        }
      } catch (err) {
        console.error("Error loading db events:", err);
      }
    };
    fetchEvents();
  }, []);

  const handleToggleReminder = (event: ChurchEvent) => {
    const isSaved = savedEventIds.includes(event.id);
    let nextSaved: string[];
    
    if (isSaved) {
      nextSaved = savedEventIds.filter(id => id !== event.id);
      addNotification("Calendar Removed", `Reminder for "${event.title}" is cancelled.`, "general");
    } else {
      nextSaved = [...savedEventIds, event.id];
      addNotification("📅 Reminder Configured", `Witness App will notify you 30 minutes before ${event.title} starts.`, "general");
    }
    
    setSavedEventIds(nextSaved);
  };

  const filteredEvents = events.filter(event => {
    if (activeFilter === "all") return true;
    return event.category === activeFilter;
  });

  const categories = ["all", "worship", "fasting", "prayer", "gospel", "youth", "special"];

  return (
    <div className={`absolute inset-0 z-40 flex flex-col pt-14 ${isDarkMode ? 'bg-soph-bg text-soph-text' : 'bg-slate-50 text-slate-800'}`}>
      {/* Header */}
      <div className={`h-14 px-4 border-b flex items-center justify-between shrink-0 ${isDarkMode ? 'bg-soph-card border-soph-gold/25' : 'bg-white border-slate-100'}`}>
        <button 
          onClick={onBack}
          className={`flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer ${isDarkMode ? 'text-gray-400 hover:text-soph-gold' : 'text-slate-500 hover:text-slate-900'}`}
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <span className={`font-display font-black text-sm tracking-wide ${isDarkMode ? 'text-soph-gold' : 'text-slate-900'}`}>
          Church Events
        </span>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6 px-5 pt-4 space-y-5">
        
        {/* Intro */}
        <div className="space-y-1">
          <h3 className={`font-display font-black text-base leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Upcoming Fellowship
          </h3>
          <p className="text-xs text-slate-400">Join our corporate meetings and experience God's love together</p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 shrink-0">
          {categories.map(cat => {
            const isActive = activeFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-3.5 py-1.5 text-[10px] uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer shrink-0 border ${
                  isActive 
                    ? isDarkMode 
                      ? 'bg-soph-gold text-soph-bg border-soph-gold shadow-md' 
                      : 'bg-amber-500 text-slate-950 border-amber-500 shadow-md' 
                    : isDarkMode 
                      ? 'bg-soph-card text-gray-400 border-soph-gold/15 hover:text-soph-gold hover:border-soph-gold/30' 
                      : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'
                }`}
              >
                {cat === 'all' && '📅 All Events'}
                {cat === 'worship' && '⛪ Sunday Worship'}
                {cat === 'fasting' && '🔥 Fasting'}
                {cat === 'prayer' && '🙏 Prayer'}
                {cat === 'gospel' && '📢 Gospel'}
                {cat === 'youth' && '⚡ Youth'}
                {cat === 'special' && '✨ Special'}
              </button>
            );
          })}
        </div>

        {/* List of Events */}
        <div className="space-y-4">
          {filteredEvents.map(event => {
            const isSaved = savedEventIds.includes(event.id);
            return (
              <div 
                key={event.id}
                className={`rounded-3xl p-5 border shadow-xs space-y-4 ${isDarkMode ? 'bg-soph-card border-soph-gold/20' : 'bg-white border-slate-100'}`}
              >
                {/* Event Title and Category */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className={`text-[8px] uppercase tracking-widest font-black ${isDarkMode ? 'text-soph-gold' : 'text-indigo-600'}`}>
                      {event.category} Ministry
                    </span>
                    <h3 className={`text-xs font-black leading-tight mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                      {event.title}
                    </h3>
                  </div>

                  <button 
                    onClick={() => handleToggleReminder(event)}
                    className={`p-2 rounded-xl transition-all border cursor-pointer ${
                      isSaved 
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                        : isDarkMode 
                          ? 'bg-soph-item border-soph-gold/15 text-gray-400 hover:text-soph-gold' 
                          : 'bg-slate-100 border-slate-100 text-slate-500 hover:text-slate-800'
                    }`}
                    title={isSaved ? "Reminder Set" : "Set Reminder"}
                  >
                    {isSaved ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                  </button>
                </div>

                <p className={`text-xs leading-relaxed font-medium ${isDarkMode ? 'text-gray-300' : 'text-slate-500'}`}>
                  {event.description}
                </p>

                {/* Event Meta Details */}
                <div className={`pt-3.5 border-t grid grid-cols-2 gap-3.5 text-xs ${isDarkMode ? 'border-soph-gold/15 text-gray-300' : 'border-slate-100 text-slate-600'}`}>
                  
                  {/* Date details */}
                  <div className="flex gap-2 items-start">
                    <Calendar className={`w-4 h-4 mt-0.5 shrink-0 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                    <div>
                      <span className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block">Occurs</span>
                      <p className={`font-extrabold leading-tight ${isDarkMode ? 'text-white' : ''}`}>{event.date}</p>
                      <span className="text-[9px] text-slate-400 font-medium">{event.dayOfWeek}s</span>
                    </div>
                  </div>

                  {/* Time details */}
                  <div className="flex gap-2 items-start">
                    <Clock className={`w-4 h-4 mt-0.5 shrink-0 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                    <div>
                      <span className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block">Timing</span>
                      <p className={`font-extrabold leading-tight ${isDarkMode ? 'text-white' : ''}`}>{event.time}</p>
                    </div>
                  </div>

                </div>

                {/* Location row */}
                <div className={`pt-3.5 border-t flex gap-2 items-start text-xs ${isDarkMode ? 'border-soph-gold/15 text-gray-300' : 'border-slate-100 text-slate-600'}`}>
                  <MapPin className={`w-4 h-4 mt-0.5 shrink-0 ${isDarkMode ? 'text-soph-gold' : 'text-amber-500'}`} />
                  <div>
                    <span className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block">Venue</span>
                    <p className={`font-extrabold ${isDarkMode ? 'text-white' : ''}`}>{event.location}</p>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
