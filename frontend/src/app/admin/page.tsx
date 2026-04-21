"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { 
  TrendingUp, Users, DollarSign, Star, Calendar, ArrowUpRight, 
  Bell, User, Shield, Zap, Clock
} from 'lucide-react';
import { cn } from '../../lib/utils';

const BentoCard = ({ children, className, title, subtitle }: any) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className={cn(
      "bg-white rounded-[3.5rem] p-10 border border-brand-forest/5 shadow-2xl flex flex-col relative overflow-hidden group",
      className
    )}
  >
    {title && (
      <div className="mb-10">
        <h3 className="text-2xl font-serif text-brand-forest">{title}</h3>
        {subtitle && <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-forest/30 mt-2">{subtitle}</p>}
      </div>
    )}
    {children}
  </motion.div>
);

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "bookings"), orderBy("timestamp", "desc"), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
      
      // Flash effect for new bookings
      setFlash(true);
      setTimeout(() => setFlash(false), 2000);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-brand-cream px-6 pb-16 lg:px-16 lg:pb-16 pt-0 selection:bg-brand-forest selection:text-brand-cream">
      <div className="max-w-[1600px] mx-auto">
        
        {/* --- DYNAMIC HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-12 mb-20">
          <div>
             <motion.div 
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-brand-forest/5 text-brand-forest text-[10px] font-bold tracking-[0.4em] uppercase mb-6"
             >
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               Operational Live Feed
             </motion.div>
             <h1 className="text-7xl font-serif text-brand-forest leading-tight">
               Command <br />
               <span className="italic">Center.</span>
             </h1>
          </div>

          <div className="flex items-center gap-6 p-4 bg-white rounded-full border border-brand-forest/5 shadow-xl">
             <div className="w-14 h-14 rounded-full bg-brand-forest flex items-center justify-center text-brand-cream">
                <Shield className="w-6 h-6" />
             </div>
             <div className="pr-8">
                <p className="text-[10px] font-bold uppercase tracking-widest text-brand-forest/40">Verified Access</p>
                <p className="text-sm font-bold text-brand-forest">asbrothermountain</p>
             </div>
          </div>
        </div>

        {/* --- BENTO GRID SYSTEM --- */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 auto-rows-[minmax(200px,auto)]">
          
          {/* Main Stat: Live Revenue */}
          <BentoCard className="md:col-span-8 md:row-span-2 bg-brand-forest text-brand-cream" title="Total Revenue" subtitle="Real-time Performance">
             <div className="mt-auto">
                <h2 className="text-8xl font-serif mb-6 italic">₹42,850</h2>
                <div className="flex items-center gap-4 text-brand-gold">
                   <TrendingUp className="w-6 h-6" />
                   <span className="text-xl font-serif">+12.4% from yesterday</span>
                </div>
             </div>
             <div className="absolute top-0 right-0 p-20 opacity-10 pointer-events-none">
                <Zap className="w-64 h-64" />
             </div>
          </BentoCard>

          {/* New Payment Flash Feed */}
          <BentoCard 
            className={cn(
              "md:col-span-4 transition-colors duration-1000",
              flash ? "bg-green-500/10 border-green-500" : ""
            )}
            title="Live Feed" 
            subtitle="Latest Transactions"
          >
             <div className="flex flex-col gap-6">
                <AnimatePresence mode="popLayout">
                  {bookings.slice(0, 3).map((b) => (
                    <motion.div 
                      key={b.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-6 p-4 bg-brand-cream/50 rounded-3xl border border-brand-forest/5"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-brand-forest text-brand-cream flex items-center justify-center text-xs font-serif italic">
                         {b.tokenId}
                      </div>
                      <div className="flex-1">
                         <p className="text-xs font-bold text-brand-forest">{b.gender} Grooming</p>
                         <p className="text-[10px] uppercase tracking-widest text-brand-forest/40">{b.staff}</p>
                      </div>
                      <span className="text-sm font-serif italic">₹{b.fee}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
             </div>
          </BentoCard>

          {/* Rating Tile */}
          <BentoCard className="md:col-span-4" title="Client Rating">
             <div className="flex flex-col gap-4 mt-auto">
                <div className="flex gap-2 text-brand-gold">
                   {[1,2,3,4,5].map(i => <Star key={i} className="w-6 h-6 fill-current" />)}
                </div>
                <p className="text-4xl font-serif text-brand-forest">4.92 <span className="text-sm font-sans font-bold text-brand-forest/20">/ 5</span></p>
             </div>
          </BentoCard>

          {/* Token Queue (Bento Long) */}
          <BentoCard className="md:col-span-6 md:row-span-2" title="Active Token Queue" subtitle="Operational Status">
             <div className="flex flex-col gap-4">
                {bookings.map((b, i) => (
                  <div key={b.id} className="flex items-center gap-8 p-6 hover:bg-brand-forest/5 rounded-[2.5rem] transition-all group">
                     <span className="text-3xl font-serif italic text-brand-forest/20 group-hover:text-brand-forest transition-colors">
                        {String(i + 1).padStart(2, '0')}
                     </span>
                     <div className="flex-1">
                        <h4 className="text-lg font-bold text-brand-forest uppercase tracking-tight">{b.tokenId}</h4>
                        <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-brand-forest/40">
                           <Clock className="w-3 h-3" /> {new Date(b.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                     </div>
                     <div className="px-6 py-2 rounded-full border border-brand-forest/10 text-[10px] font-bold uppercase tracking-widest">
                        {b.status}
                     </div>
                  </div>
                ))}
             </div>
          </BentoCard>

          {/* Staff Performance (Bento) */}
          <BentoCard className="md:col-span-6" title="Staff Leaderboard">
             <div className="flex gap-10 overflow-x-auto pb-4 custom-scrollbar">
                {[
                  { name: 'Kirtan', rev: '12k', rank: 1 },
                  { name: 'Ravi', rev: '9k', rank: 2 },
                  { name: 'Priya', rev: '8k', rank: 3 },
                ].map((s) => (
                  <div key={s.name} className="flex flex-col items-center gap-6 min-w-[120px]">
                     <div className={cn(
                       "w-20 h-20 rounded-full border-4 flex items-center justify-center font-serif text-2xl",
                       s.rank === 1 ? "border-brand-gold bg-brand-gold/10 text-brand-gold" : "border-brand-forest/10 text-brand-forest/40"
                     )}>
                        {s.name[0]}
                     </div>
                     <div className="text-center">
                        <p className="text-sm font-bold text-brand-forest uppercase tracking-widest">{s.name}</p>
                        <p className="text-xl font-serif italic text-brand-forest/60">₹{s.rev}</p>
                     </div>
                  </div>
                ))}
             </div>
          </BentoCard>

          {/* Quick Actions */}
          <BentoCard className="md:col-span-6 bg-brand-gold text-brand-forest" title="Quick Export">
             <div className="grid grid-cols-2 gap-4 mt-auto">
                <button className="py-4 bg-brand-forest text-brand-cream rounded-full font-bold text-[10px] uppercase tracking-widest">Export Daily CSV</button>
                <button className="py-4 bg-white/20 border border-brand-forest/20 rounded-full font-bold text-[10px] uppercase tracking-widest">Print Tokens</button>
             </div>
          </BentoCard>

        </div>
      </div>
    </div>
  );
}
