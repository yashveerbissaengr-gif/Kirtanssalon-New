"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { db } from '../../../lib/firebase';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { 
  TrendingUp, Users, DollarSign, Star, Shield, Zap, 
  BarChart3, PieChart, ArrowUpRight
} from 'lucide-react';
import { cn } from '../../../lib/utils';

const BentoCard = ({ children, className, title, subtitle, variant = "white" }: any) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className={cn(
      "rounded-[3.5rem] p-10 border flex flex-col relative overflow-hidden group",
      variant === "white" ? "bg-white border-brand-forest/5 shadow-2xl" : "bg-brand-forest text-brand-cream border-transparent"
    )}
  >
    {title && (
      <div className="mb-10">
        <h3 className={cn("text-2xl font-serif", variant === "white" ? "text-brand-forest" : "text-brand-cream")}>{title}</h3>
        {subtitle && <p className={cn("text-[10px] font-bold uppercase tracking-[0.3em]", variant === "white" ? "text-brand-forest/30" : "opacity-40")}>{subtitle}</p>}
      </div>
    )}
    {children}
  </motion.div>
);

export default function OwnerDashboard() {
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, "bookings"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
    });
    return () => unsubscribe();
  }, []);

  const totalRevenue = bookings.reduce((acc, b) => acc + (b.fee || 0), 0) + 42000; // Mock base revenue

  return (
    <div className="min-h-screen bg-brand-cream px-6 pb-16 lg:px-16 lg:pb-16 pt-0 selection:bg-brand-forest selection:text-brand-cream">
      <div className="max-w-[1600px] mx-auto">
        
        {/* --- EXECUTIVE HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-20">
          <div className="flex flex-col gap-6">
             <div className="flex items-center gap-3 px-6 py-2 rounded-full bg-brand-forest text-brand-cream text-[10px] font-bold tracking-[0.4em] uppercase w-fit">
                <Shield className="w-4 h-4 text-brand-gold" />
                Executive Access
             </div>
             <h1 className="text-8xl font-serif text-brand-forest leading-none">
               Brand <br />
               <span className="italic">Analytics.</span>
             </h1>
          </div>

          <div className="flex items-center gap-8 p-6 bg-white rounded-full border border-brand-forest/5 shadow-2xl">
             <div className="flex flex-col items-end border-r border-brand-forest/10 pr-8">
                <p className="text-[10px] font-bold uppercase tracking-widest text-brand-forest/40">Owner</p>
                <p className="text-lg font-serif italic text-brand-forest">Kirtan's Salon</p>
             </div>
             <div className="w-16 h-16 rounded-full bg-brand-forest/5 flex items-center justify-center text-brand-forest">
                <TrendingUp className="w-6 h-6" />
             </div>
          </div>
        </div>

        {/* --- OWNER ANALYTICS GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 auto-rows-[minmax(250px,auto)]">
          
          {/* Revenue Focus */}
          <BentoCard className="lg:col-span-8 lg:row-span-2" variant="forest" title="Gross Revenue" subtitle="Real-time Financial Growth">
             <div className="mt-auto flex flex-col gap-6">
                <div className="flex items-baseline gap-4">
                   <h2 className="text-9xl font-serif italic">₹{totalRevenue.toLocaleString()}</h2>
                   <ArrowUpRight className="w-10 h-10 text-brand-gold" />
                </div>
                <div className="flex gap-10">
                   <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">Monthly Target</span>
                      <span className="text-2xl font-serif">₹1,50,000</span>
                   </div>
                   <div className="w-px h-12 bg-white/10" />
                   <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">Direct Tokens</span>
                      <span className="text-2xl font-serif">₹{bookings.length * 20}</span>
                   </div>
                </div>
             </div>
             <div className="absolute top-0 right-0 p-24 opacity-5 pointer-events-none">
                <BarChart3 className="w-64 h-64" />
             </div>
          </BentoCard>

          {/* Quick Stats Column */}
          <BentoCard className="lg:col-span-4" title="Client Retention">
             <div className="mt-auto flex flex-col gap-4">
                <p className="text-5xl font-serif text-brand-forest italic">84.2%</p>
                <div className="w-full h-2 bg-brand-forest/5 rounded-full overflow-hidden">
                   <motion.div initial={{ width: 0 }} animate={{ width: "84.2%" }} className="h-full bg-brand-gold" />
                </div>
             </div>
          </BentoCard>

          <BentoCard className="lg:col-span-4" title="Average Ticket">
             <div className="mt-auto flex flex-col gap-4">
                <p className="text-5xl font-serif text-brand-forest italic">₹850</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-brand-forest/30">Across all services</p>
             </div>
          </BentoCard>

          {/* Staff Performance (Executive View) */}
          <BentoCard className="lg:col-span-6 md:row-span-2" title="Staff Leaderboard" subtitle="Efficiency & Revenue">
             <div className="flex flex-col gap-8 mt-6">
                {[
                  { name: 'Kirtan', rev: '₹12,400', load: '92%', rating: 5.0 },
                  { name: 'Ravi', rev: '₹8,900', load: '84%', rating: 4.8 },
                  { name: 'Priya', rev: '₹7,500', load: '78%', rating: 4.9 },
                ].map((s) => (
                  <div key={s.name} className="flex items-center justify-between p-6 bg-brand-cream/50 rounded-3xl border border-brand-forest/5 group hover:bg-brand-forest hover:text-brand-cream transition-all duration-500">
                    <div className="flex items-center gap-6">
                       <div className="w-12 h-12 rounded-2xl bg-brand-forest/5 group-hover:bg-brand-cream/10 flex items-center justify-center font-bold italic">
                          {s.name[0]}
                       </div>
                       <div>
                          <p className="font-bold uppercase text-xs tracking-tight">{s.name}</p>
                          <p className="text-[10px] uppercase tracking-widest opacity-40">Load: {s.load}</p>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-lg font-serif italic">{s.rev}</p>
                       <div className="flex items-center gap-1 text-brand-gold">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="text-[10px] font-bold">{s.rating}</span>
                       </div>
                    </div>
                  </div>
                ))}
             </div>
          </BentoCard>

          {/* Market Position */}
          <BentoCard className="lg:col-span-6 bg-brand-gold text-brand-forest" title="Market Position" subtitle="Nagpur Sector 2">
             <div className="mt-auto flex flex-col gap-6">
                <div className="flex items-center justify-between">
                   <h4 className="text-4xl font-serif italic">Tier-1</h4>
                   <Zap className="w-8 h-8 opacity-40" />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-60 leading-relaxed">
                   Ranked #1 for Luxury Grooming in Netaji Nagar based on digital token volume.
                </p>
             </div>
          </BentoCard>

          {/* Export & Compliance */}
          <BentoCard className="lg:col-span-6" title="Data Export">
             <div className="grid grid-cols-2 gap-4 mt-auto">
                <button className="py-5 bg-brand-forest text-brand-cream rounded-full font-bold text-[10px] uppercase tracking-[0.3em] hover:shadow-2xl transition-all">Audit Logs</button>
                <button className="py-5 bg-white border border-brand-forest/10 rounded-full font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-brand-forest/5 transition-all">Finance CSV</button>
             </div>
          </BentoCard>

        </div>
      </div>
    </div>
  );
}
