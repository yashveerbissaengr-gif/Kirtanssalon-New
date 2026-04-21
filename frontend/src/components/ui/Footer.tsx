"use client";

import React from 'react';
import { Scissors, Mail, Phone, MapPin, Instagram, Facebook } from 'lucide-react';
import Link from 'next/link';

export const Footer = () => {
  return (
    <footer className="w-full bg-brand-forest text-brand-cream py-16 px-6 lg:px-12 mt-20 rounded-t-[5rem]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-20">
        
        {/* Brand Info */}
        <div className="md:col-span-5 flex flex-col gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-cream text-brand-forest flex items-center justify-center">
              <Scissors className="w-5 h-5" />
            </div>
            <span className="text-3xl font-serif tracking-tighter">Kirtan's</span>
          </div>
          <p className="text-brand-cream/40 max-w-sm leading-relaxed text-lg">
            Nagpur's premier grooming sanctuary. Combining editorial mastery with a human-crafted aesthetic since 2016.
          </p>
          <div className="flex gap-6">
            <a href="#" className="p-3 rounded-full bg-white/5 hover:bg-brand-gold hover:text-brand-forest transition-all">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="#" className="p-3 rounded-full bg-white/5 hover:bg-brand-gold hover:text-brand-forest transition-all">
              <Facebook className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Contact Details */}
        <div className="md:col-span-4 flex flex-col gap-8">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-gold">Visit Us</h4>
          <div className="flex flex-col gap-6">
            <div className="flex items-start gap-4 group">
              <MapPin className="w-5 h-5 text-brand-gold mt-1" />
              <div>
                <p className="text-sm font-bold uppercase tracking-widest mb-1">Location</p>
                <p className="text-brand-cream/60 leading-relaxed italic">Shop no 2, Netaji Nagar,<br />Nagpur, Maharashtra</p>
              </div>
            </div>
            <div className="flex items-start gap-4 group">
              <Phone className="w-5 h-5 text-brand-gold mt-1" />
              <div>
                <p className="text-sm font-bold uppercase tracking-widest mb-1">Booking</p>
                <p className="text-brand-cream/60 leading-relaxed font-serif text-xl italic">+91 8830002443</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3 flex flex-col gap-8">
          <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-gold">Administrative</h4>
          <div className="flex flex-col gap-4">
            <Link href="/admin/staff" className="text-brand-cream/40 hover:text-brand-gold transition-colors font-serif italic text-lg">Staff Workspace</Link>
            <Link href="/admin/owner" className="text-brand-cream/40 hover:text-brand-gold transition-colors font-serif italic text-lg">Executive Board</Link>
            <Link href="/book" className="text-brand-cream/40 hover:text-brand-gold transition-colors font-serif italic text-lg underline underline-offset-8">Private Booking</Link>
          </div>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-20 mt-20 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream/20">
          © 2026 The Kirtan's Salon. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
           <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream/20 italic">Architected by</span>
           <span className="text-brand-gold text-[10px] font-bold uppercase tracking-[0.5em]">asbrothermountain</span>
        </div>
      </div>
    </footer>
  );
};
