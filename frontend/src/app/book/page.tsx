"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ServicePill } from '../../components/ui/ServicePill';
import { useBooking } from '../../lib/useBooking';
import { 
  ArrowRight, ArrowLeft, Check, ShoppingBag, 
  Star, Trash2, Sparkles, Shield
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { toast } from 'sonner';

type Step = 'gender' | 'services' | 'staff' | 'payment';

export default function BookingPage() {
  const { 
    gender, setGender, selectedServices, 
    toggleService, tokenFee, createBooking, isSubmitting 
  } = useBooking();
  
  const [step, setStep] = useState<Step>('gender');
  const [direction, setDirection] = useState(0);

  const services = [
    { id: '1', code: 'A.01', title: 'Editorial Haircut', price: 500, gender: 'Men', category: 'Hair' },
    { id: '2', code: 'B.03', title: 'Beard Sculpting', price: 300, gender: 'Men', category: 'Hair' },
    { id: '3', code: 'C.05', title: 'Deep Facial', price: 800, gender: 'Men', category: 'Skin' },
    { id: '4', code: 'W.01', title: 'Advanced Styling', price: 1200, gender: 'Women', category: 'Hair' },
    { id: '5', code: 'W.09', title: 'Bridal Glow', price: 2500, gender: 'Women', category: 'Skin' },
    { id: '6', code: 'W.12', title: 'Hair Spa', price: 1500, gender: 'Women', category: 'Spa' },
  ];

  const filteredServices = services.filter(s => s.gender === gender);
  const totalPrice = services
    .filter(s => selectedServices.includes(s.id))
    .reduce((acc, s) => acc + s.price, 0);

  const navigate = (newStep: Step, dir: number) => {
    setDirection(dir);
    setStep(newStep);
  };

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col items-center pb-20 pt-0 px-6 lg:px-12 selection:bg-brand-forest selection:text-brand-cream">
      {/* --- PROGRESS BAR --- */}
      <div className="w-full max-w-7xl mb-24 flex justify-between items-center px-4">
        {['Gender', 'Selection', 'Artist', 'Finalize'].map((label, i) => (
          <div key={label} className="flex flex-col items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all duration-700",
              ['gender', 'services', 'staff', 'payment'].indexOf(step) >= i 
                ? "bg-brand-forest border-brand-forest text-brand-cream shadow-2xl shadow-brand-forest/20" 
                : "border-brand-forest/10 text-brand-forest/20"
            )}>
              {i + 1}
            </div>
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-[0.2em] transition-opacity duration-700",
              ['gender', 'services', 'staff', 'payment'].indexOf(step) >= i ? "opacity-100" : "opacity-20"
            )}>
              {label}
            </span>
          </div>
        ))}
      </div>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-20">
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: direction > 0 ? 50 : -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction < 0 ? 50 : -50 }}
              transition={{ duration: 0.6, ease: "circOut" }}
              className="w-full"
            >
              {/* --- STEP 1: GENDER --- */}
              {step === 'gender' && (
                <div className="flex flex-col items-start">
                  <h2 className="text-7xl font-serif text-brand-forest mb-6 leading-tight">
                    Select Your <br />
                    <span className="italic">Experience.</span>
                  </h2>
                  <p className="text-brand-forest/40 text-xl italic mb-16">Nagpur's elite grooming standards, curated for you.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full">
                    {[
                      { id: 'Men', title: 'The Gentleman', img: 'https://images.unsplash.com/photo-1503460293376-303bb31e9382?q=80&w=1000' },
                      { id: 'Women', title: 'The Muse', img: 'https://images.unsplash.com/photo-1595476108010-b4d1f80d77d2?q=80&w=1000' }
                    ].map((g) => (
                      <motion.button
                        key={g.id}
                        whileHover={{ y: -20 }}
                        onClick={() => { setGender(g.id as any); navigate('services', 1); }}
                        className="group relative h-[500px] rounded-[4rem] overflow-hidden border border-brand-forest/5 shadow-xl hover:shadow-2xl transition-all duration-700"
                      >
                        <img src={g.img} className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000" />
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/90 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                        <div className="absolute bottom-12 left-12">
                           <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-cream/60 mb-4 block">Selection</span>
                           <h3 className="text-4xl font-serif text-brand-cream italic">{g.title}</h3>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* --- STEP 2: SERVICES --- */}
              {step === 'services' && (
                <div className="flex flex-col items-start">
                  <h2 className="text-7xl font-serif text-brand-forest mb-16">The Menu</h2>
                  <div className="grid grid-cols-1 gap-6 w-full">
                    {filteredServices.map((svc) => (
                      <ServicePill
                        key={svc.id}
                        label={svc.category}
                        code={svc.code}
                        title={svc.title}
                        price={svc.price}
                        isSelected={selectedServices.includes(svc.id)}
                        onClick={() => toggleService(svc.id)}
                      />
                    ))}
                  </div>
                  <div className="mt-20 flex gap-8">
                    <button onClick={() => navigate('gender', -1)} className="px-12 py-6 rounded-full border border-brand-forest/10 text-brand-forest font-bold text-xs uppercase tracking-widest hover:border-brand-forest transition-all">
                       Back
                    </button>
                    <button 
                      disabled={selectedServices.length === 0}
                      onClick={() => navigate('staff', 1)} 
                      className="px-16 py-6 bg-brand-forest text-brand-cream rounded-full text-xs font-bold uppercase tracking-[0.3em] disabled:opacity-20 hover:bg-brand-charcoal transition-all"
                    >
                       Find Artist
                    </button>
                  </div>
                </div>
              )}

              {/* --- STEP 3: STAFF --- */}
              {step === 'staff' && (
                <div className="flex flex-col items-start">
                   <h2 className="text-7xl font-serif text-brand-forest mb-16">Select Stylist</h2>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                      {[
                        { name: 'Kirtan', bio: 'Creative Director', rating: 5.0, img: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=1000' },
                        { name: 'Ravi', bio: 'Grooming Master', rating: 4.8, img: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=1000' },
                      ].map((staff) => (
                        <motion.button
                          key={staff.name}
                          whileHover={{ y: -10 }}
                          onClick={() => navigate('payment', 1)}
                          className="flex flex-col items-start gap-8 p-10 bg-white rounded-[3rem] border border-brand-forest/5 shadow-xl hover:shadow-2xl transition-all group"
                        >
                          <div className="w-full aspect-square rounded-[2.5rem] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700">
                             <img src={staff.img} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <h3 className="text-3xl font-serif text-brand-forest mb-2">{staff.name}</h3>
                            <p className="text-brand-forest/40 font-medium text-sm italic">{staff.bio}</p>
                          </div>
                          <div className="flex items-center gap-6 mt-auto">
                             <div className="flex items-center gap-2 text-brand-gold">
                                <Star className="w-4 h-4 fill-current" />
                                <span className="text-sm font-bold">{staff.rating}</span>
                             </div>
                             <div className="text-[10px] font-bold uppercase tracking-widest text-brand-forest/20">Active Now</div>
                          </div>
                        </motion.button>
                      ))}
                   </div>
                </div>
              )}

              {/* --- STEP 4: CONFIRMATION --- */}
              {step === 'payment' && (
                <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
                   <div className="w-32 h-32 bg-brand-forest text-brand-cream rounded-[2.5rem] flex items-center justify-center mb-16 shadow-2xl shadow-brand-forest/20">
                      <Sparkles className="w-12 h-12" />
                   </div>
                   <h2 className="text-7xl font-serif text-brand-forest mb-6 italic">Secure Slot.</h2>
                   <p className="text-brand-forest/40 text-xl mb-20">Your reservation is held. Secure your K-Token to confirm your priority entry.</p>

                   <div className="w-full bg-white rounded-[4rem] p-16 border border-brand-forest/5 shadow-2xl flex flex-col gap-10">
                      <div className="flex justify-between items-center pb-10 border-b border-brand-forest/5">
                        <span className="text-[10px] uppercase font-bold tracking-[0.4em] text-brand-forest/40">Registration Fee</span>
                        <span className="text-6xl font-serif text-brand-forest italic">₹{tokenFee}</span>
                      </div>
                      <div className="flex justify-between items-center text-brand-forest/40 font-bold uppercase text-[10px] tracking-[0.3em]">
                         <span>Services Estimate</span>
                         <span>₹{totalPrice}</span>
                      </div>
                   </div>

                   <button 
                    onClick={async () => {
                      const id = await createBooking('Kirtan');
                      if (id) {
                        toast.success(`Token ${id} Generated!`, {
                          description: "Your priority slot is now locked in Nagpur.",
                        });
                        // Reset or redirect
                        setTimeout(() => window.location.href = '/', 3000);
                      }
                    }}
                    disabled={isSubmitting}
                    className="w-full py-8 mt-16 bg-brand-forest text-brand-cream rounded-full font-bold text-xs tracking-[0.4em] uppercase hover:bg-brand-charcoal transition-all flex items-center justify-center gap-6 shadow-2xl shadow-brand-forest/20"
                   >
                      {isSubmitting ? "Generating Token..." : "Confirm K-Token"}
                      <ArrowRight className="w-5 h-5" />
                   </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* --- DYNAMIC SIDE CART --- */}
        <div className="lg:col-span-4">
          <motion.div 
            layout
            className="bg-white rounded-[4rem] p-10 border border-brand-forest/5 shadow-2xl sticky top-20"
          >
            <div className="flex items-center gap-4 mb-12">
               <div className="w-10 h-10 rounded-2xl bg-brand-forest/5 flex items-center justify-center text-brand-forest">
                  <ShoppingBag className="w-5 h-5" />
               </div>
               <h3 className="text-2xl font-serif">Selection</h3>
            </div>
            
            <div className="flex flex-col gap-6 mb-12 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {selectedServices.map((id) => {
                  const svc = services.find(s => s.id === id);
                  return svc ? (
                    <motion.div
                      key={id}
                      layoutId={`svc-${id}`}
                      initial={{ opacity: 0, scale: 0.8, x: 20 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.5, x: -20 }}
                      className="flex justify-between items-center p-6 bg-brand-cream rounded-[2.5rem] border border-brand-forest/5 group"
                    >
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-brand-forest/40 mb-1">{svc.code}</span>
                        <span className="text-sm font-bold text-brand-forest">{svc.title}</span>
                      </div>
                      <button onClick={() => toggleService(id)} className="text-brand-forest/10 hover:text-red-500 transition-colors">
                         <Trash2 className="w-5 h-5" />
                      </button>
                    </motion.div>
                  ) : null;
                })}
              </AnimatePresence>
              {selectedServices.length === 0 && (
                <div className="text-center py-12 flex flex-col items-center gap-6 opacity-20">
                   <Shield className="w-12 h-12" />
                   <p className="text-xs font-bold uppercase tracking-[0.3em]">Selection Empty</p>
                </div>
              )}
            </div>

            <div className="pt-10 border-t border-brand-forest/5 flex flex-col gap-4">
               <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-[0.3em] text-brand-forest/40">
                  <span>Token Multiplier</span>
                  <span>{selectedServices.length}x</span>
               </div>
               <div className="flex justify-between items-center text-4xl font-serif">
                  <span className="text-xl">Total</span>
                  <span className="text-brand-forest italic">₹{tokenFee + totalPrice}</span>
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
