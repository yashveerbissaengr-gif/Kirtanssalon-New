"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../../../lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { 
  Users, Star, Clock, Scissors, CheckCircle2, AlertCircle
} from 'lucide-react';
import { cn } from '../../../lib/utils';

const BentoCard = ({ children, className, title, subtitle }: any) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className={cn(
      "bg-white rounded-[3.5rem] p-8 border border-brand-forest/5 shadow-2xl flex flex-col relative overflow-hidden group",
      className
    )}
  >
    {title && (
      <div className="mb-8">
        <h3 className="text-xl font-serif text-brand-forest">{title}</h3>
        {subtitle && <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-brand-forest/30 mt-2">{subtitle}</p>}
      </div>
    )}
    {children}
  </motion.div>
);

export default function StaffDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, "bookings"), orderBy("timestamp", "desc"), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-brand-cream px-6 pb-16 lg:px-16 lg:pb-16 pt-0 selection:bg-brand-forest selection:text-brand-cream">
      <div className="max-w-[1400px] mx-auto">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16">
          <div>
             <h1 className="text-6xl font-serif text-brand-forest leading-tight">
               Staff <br />
               <span className="italic">Workspace.</span>
             </h1>
          </div>
          <div className="flex items-center gap-6 p-4 bg-brand-forest text-brand-cream rounded-full shadow-2xl">
             <div className="w-12 h-12 rounded-full bg-brand-cream/10 flex items-center justify-center">
                <Scissors className="w-5 h-5" />
             </div>
             <div className="pr-6">
                <p className="text-[9px] font-bold uppercase tracking-widest opacity-40">Active Stylist</p>
                <p className="text-sm font-bold tracking-tight">Kirtan</p>
             </div>
          </div>
        </div>

        {/* --- MAIN GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Active Queue */}
          <BentoCard className="lg:col-span-8 lg:row-span-2" title="Current Token Queue" subtitle="Assigned to you">
             <div className="flex flex-col gap-4">
                {bookings.length > 0 ? bookings.map((b, i) => (
                  <motion.div 
                    key={b.id} 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-8 p-6 bg-brand-cream/30 hover:bg-brand-forest/5 rounded-[2.5rem] border border-transparent hover:border-brand-forest/5 transition-all group"
                  >
                     <div className="w-14 h-14 rounded-2xl bg-brand-forest text-brand-cream flex items-center justify-center text-lg font-serif italic shadow-xl shadow-brand-forest/10">
                        {b.tokenId}
                     </div>
                     <div className="flex-1">
                        <h4 className="text-lg font-bold text-brand-forest uppercase tracking-tight">{b.gender} Grooming</h4>
                        <div className="flex items-center gap-4 text-[9px] font-bold uppercase tracking-widest text-brand-forest/30">
                           <Clock className="w-3 h-3" /> {new Date(b.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                     </div>
                     <button className="px-6 py-2.5 rounded-full bg-brand-forest/5 text-brand-forest text-[9px] font-bold uppercase tracking-widest hover:bg-brand-forest hover:text-brand-cream transition-all">
                        Complete
                     </button>
                  </motion.div>
                )) : (
                  <div className="py-20 text-center opacity-20 italic">No active tokens in queue</div>
                )}
             </div>
          </BentoCard>

          {/* Performance Card */}
          <BentoCard className="lg:col-span-4" title="Your Stats" subtitle="Daily Performance">
             <div className="mt-auto grid grid-cols-2 gap-4">
                <div className="p-6 bg-brand-forest/5 rounded-[2.5rem]">
                   <p className="text-[9px] font-bold uppercase tracking-widest text-brand-forest/40 mb-2">Tokens</p>
                   <p className="text-4xl font-serif text-brand-forest">{bookings.length}</p>
                </div>
                <div className="p-6 bg-brand-gold/10 rounded-[2.5rem]">
                   <p className="text-[9px] font-bold uppercase tracking-widest text-brand-gold/60 mb-2">Rating</p>
                   <p className="text-4xl font-serif text-brand-gold italic">5.0</p>
                </div>
             </div>
          </BentoCard>

          {/* Quick Support */}
          <BentoCard className="lg:col-span-4 bg-brand-forest text-brand-cream" title="Operational Alerts">
             <div className="flex flex-col gap-4 mt-auto">
                <div className="flex items-start gap-4 p-4 bg-white/5 rounded-3xl">
                   <AlertCircle className="w-5 h-5 text-brand-gold" />
                   <p className="text-xs leading-relaxed opacity-60 italic">Shift handover at 09:00 PM. Please sync all tokens.</p>
                </div>
                <button className="w-full py-5 rounded-full bg-brand-cream text-brand-forest text-[9px] font-bold uppercase tracking-[0.3em]">
                   Request Support
                </button>
             </div>
          </BentoCard>

        </div>
      </div>
    </div>
  );
}
