"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Clock, Users, Shield, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import Link from 'next/link';
import { db } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  }
} as const;

export default function HomePage() {
  const [liveTokenCount, setLiveTokenCount] = React.useState(100);

  React.useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "bookings"), (snapshot) => {
      setLiveTokenCount(100 + snapshot.size);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="w-full bg-brand-cream overflow-x-hidden selection:bg-brand-forest selection:text-brand-cream">
      {/* --- ASYMMETRICAL HERO --- */}
      <section className="relative min-h-[85vh] flex items-center pt-0 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="lg:col-span-7 flex flex-col items-start text-left"
          >
            <motion.div variants={itemVariants} className="flex items-center gap-3 px-6 py-2 rounded-full bg-brand-forest/5 text-brand-forest text-[10px] font-bold tracking-[0.3em] uppercase mb-10">
              <Sparkles className="w-4 h-4 text-brand-gold animate-pulse" />
              K-{liveTokenCount + 1} Booking Open
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-7xl md:text-[110px] font-serif leading-[0.95] text-brand-forest mb-12">
              Neo <span className="italic font-light">Luxury</span> <br />
              <span className="pl-12 md:pl-24">Grooming.</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="max-w-lg text-brand-forest/70 text-xl font-sans leading-relaxed mb-16">
              Experience an editorial-grade grooming standard in the heart of Nagpur. 
              Where precision meets a human-crafted aesthetic.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
              <Link href="/book">
                <button className="w-full sm:w-auto px-12 py-6 rounded-full bg-brand-forest text-brand-cream font-bold text-xs tracking-[0.2em] uppercase hover:bg-brand-charcoal transition-all duration-500 flex items-center justify-center gap-4 group">
                  Reserve Slot
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                </button>
              </Link>
              <button className="w-full sm:w-auto px-12 py-6 rounded-full border border-brand-forest/20 text-brand-forest font-bold text-xs tracking-[0.2em] uppercase hover:border-brand-forest transition-all duration-500">
                View Gallery
              </button>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-[4rem] overflow-hidden aspect-[4/5] shadow-2xl shadow-brand-forest/10 border-8 border-white/50">
               <img 
                 src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=1000" 
                 alt="Luxury Grooming" 
                 className="w-full h-full object-cover grayscale-[0.1] hover:scale-110 transition-transform duration-[2000ms]"
               />
               <div className="absolute inset-0 bg-brand-forest/5 mix-blend-multiply" />
            </div>
            
            {/* Floating Bento Stats */}
            <motion.div 
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-10 -left-10 md:-left-20 bg-white p-8 rounded-[3rem] shadow-2xl border border-brand-forest/5 flex items-center gap-6"
            >
               <div className="p-4 bg-brand-forest/5 rounded-2xl text-brand-forest">
                  <Shield className="w-8 h-8" />
               </div>
               <div>
                  <h3 className="text-2xl font-serif">4.92 / 5</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-forest/40">Nagpur's Top Rated</p>
               </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* --- FLUID STORY SECTION --- */}
      <section className="py-20 px-6">
         <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
               <motion.div 
                 initial={{ opacity: 0, x: -30 }}
                 whileInView={{ opacity: 1, x: 0 }}
                 viewport={{ once: true }}
                 className="flex flex-col gap-12"
               >
                  <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-brand-gold">Our Philosophy</span>
                  <h2 className="text-6xl md:text-8xl font-serif text-brand-forest leading-[1.1]">
                    Elegance <br />
                    <span className="italic pl-12">Is Refined.</span>
                  </h2>
                  <p className="text-brand-forest/60 text-xl leading-relaxed font-sans">
                    At Kirtan's Salon, we believe that style isn't about complexity—it's about the precision of the essentials. 
                    Our artists study your unique features to craft a look that is effortlessly yours.
                  </p>
               </motion.div>

               <div className="grid grid-cols-2 gap-8">
                  <motion.div 
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="flex flex-col gap-8 pt-20"
                  >
                     <div className="aspect-square rounded-[3rem] bg-brand-forest/5 p-12 flex flex-col justify-center gap-4">
                        <Users className="w-10 h-10 text-brand-forest" />
                        <h4 className="text-3xl font-serif">15k+</h4>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-brand-forest/40">Satisfied Clients</p>
                     </div>
                     <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-xl">
                        <img src="https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=1000" className="w-full h-full object-cover" />
                     </div>
                  </motion.div>
                  <motion.div 
                    initial={{ opacity: 0, y: -50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="flex flex-col gap-8"
                  >
                     <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-xl">
                        <img src="https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=1000" className="w-full h-full object-cover" />
                     </div>
                     <div className="aspect-square rounded-[3rem] bg-brand-forest text-brand-cream p-12 flex flex-col justify-center gap-4">
                        <Clock className="w-10 h-10" />
                        <h4 className="text-3xl font-serif">Since 2016</h4>
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Nagpur Excellence</p>
                     </div>
                  </motion.div>
               </div>
            </div>
         </div>
      </section>

      {/* --- TESTIMONIALS SECTION --- */}
      <section id="testimonials" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center text-center mb-20">
            <span className="text-[10px] font-bold tracking-[0.5em] uppercase text-brand-gold mb-6">Testimonials</span>
            <h2 className="text-5xl md:text-7xl font-serif text-brand-forest">Voice of the <span className="italic">Elite.</span></h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { 
                name: "Aman Varma", 
                role: "Editorial Client", 
                text: "The best editorial cut I've had in Nagpur. Kirtan's precision is unmatched.",
                img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=500" 
              },
              { 
                name: "Riya Sharma", 
                role: "Luxury Muse", 
                text: "Luxury at its finest. The Silk Cream aesthetic makes the whole experience feel like a spa retreat.",
                img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=500" 
              },
              { 
                name: "Karan Malhotra", 
                role: "Regular", 
                text: "The K-Token system is a game changer for busy professionals. Fast and consistent.",
                img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=500" 
              },
              { 
                name: "Sneha Rao", 
                role: "Skin Care Client", 
                text: "The attention to detail in their skin revival treatment is incredible. My skin has never looked better.",
                img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=500" 
              }
            ].map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-[3rem] border border-brand-forest/5 shadow-xl hover:shadow-2xl transition-all group"
              >
                <div className="w-16 h-16 rounded-2xl overflow-hidden mb-8 border-2 border-brand-cream group-hover:scale-110 transition-transform duration-500">
                  <img src={t.img} className="w-full h-full object-cover" />
                </div>
                <div className="flex gap-1 mb-6 text-brand-gold">
                  {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 fill-current" />)}
                </div>
                <p className="text-brand-forest/60 text-sm italic mb-8 leading-relaxed">"{t.text}"</p>
                <div className="mt-auto">
                  <p className="text-sm font-bold uppercase tracking-widest text-brand-forest">{t.name}</p>
                  <p className="text-[10px] uppercase tracking-widest text-brand-forest/20">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section id="about" className="py-20 px-6 bg-white rounded-[5rem] mx-4 my-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-[4rem] overflow-hidden aspect-square border-8 border-brand-cream"
          >
             <img 
               src="https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=1000" 
               alt="Our Craft" 
               className="w-full h-full object-cover grayscale-[0.3]"
             />
             <div className="absolute inset-0 bg-brand-forest/10 mix-blend-overlay" />
          </motion.div>

          <div className="flex flex-col gap-12">
            <span className="text-[10px] font-bold tracking-[0.5em] uppercase text-brand-gold">The Craft</span>
            <h2 className="text-6xl md:text-8xl font-serif text-brand-forest leading-[1.1]">
              Human <br />
              <span className="italic pl-12 md:pl-24">Precision.</span>
            </h2>
            <div className="flex flex-col gap-8 text-brand-forest/60 text-xl leading-relaxed">
              <p>
                Founded in 2016 in Nagpur, The Kirtan's Salon was born from a simple mission: to elevate the standard of male and female grooming through a blend of traditional artistry and modern sophistication.
              </p>
              <p className="italic font-serif">
                "We don't just cut hair; we sculpt confidence. Every client is a new canvas, and every service is a signature move."
              </p>
              <div className="flex items-center gap-6 pt-6">
                 <div className="w-16 h-16 rounded-full bg-brand-forest/5 flex items-center justify-center font-bold italic text-brand-forest">KS</div>
                 <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-brand-forest">Kirtan</p>
                    <p className="text-xs italic">Founder & Creative Director</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- LIVE BENTO GRID --- */}
      <section className="py-20 px-6 bg-brand-forest rounded-[5rem] mx-4 mb-20 text-brand-cream overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center text-center mb-32">
            <motion.span 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="text-[10px] font-bold tracking-[0.5em] uppercase text-brand-gold mb-8"
            >
              The Experience
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-6xl md:text-8xl font-serif"
            >
              Beyond the <span className="italic">Chair.</span>
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <BentoCard 
              title="Editorial Cuts" 
              desc="High-precision styling tailored to your unique structure."
              icon={<Sparkles />}
            />
            <BentoCard 
              title="Skin Revival" 
              desc="Advanced therapy to restore your natural glow."
              icon={<Shield />}
              className="md:row-span-2"
              bgImg="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?q=80&w=1000"
            />
            <BentoCard 
              title="Royal Shave" 
              desc="A traditional multi-step ritual for the modern man."
              icon={<Star />}
            />
            <BentoCard 
              title="The K-Token" 
              desc="Frictionless booking with real-time slot tracking."
              icon={<ArrowRight />}
              className="md:col-span-2 bg-brand-gold text-brand-forest"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function BentoCard({ title, desc, icon, className, bgImg }: any) {
  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className={cn(
        "relative p-12 rounded-[4rem] bg-white/5 border border-white/10 overflow-hidden group transition-all duration-500",
        className
      )}
    >
      {bgImg && (
        <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-700">
          <img src={bgImg} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="relative z-10 h-full flex flex-col">
        <div className="w-16 h-16 rounded-3xl bg-brand-cream/10 flex items-center justify-center mb-12 text-brand-gold group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <h3 className="text-3xl font-serif mb-4">{title}</h3>
        <p className="text-brand-cream/40 text-lg leading-relaxed">{desc}</p>
      </div>
    </motion.div>
  );
}
