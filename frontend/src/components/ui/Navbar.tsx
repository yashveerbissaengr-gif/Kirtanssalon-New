"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Scissors, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/#about' },
    { name: 'Testimonials', href: '/#testimonials' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-[1000] transition-all duration-500 px-6 lg:px-12",
      isScrolled ? "py-4" : "py-8"
    )}>
      <div className={cn(
        "max-w-7xl mx-auto flex items-center justify-between px-8 py-3 rounded-full transition-all duration-500 border",
        isScrolled 
          ? "bg-white/90 backdrop-blur-xl border-brand-forest/10 shadow-2xl shadow-brand-forest/5" 
          : "bg-white/40 backdrop-blur-md border-brand-forest/5"
      )}>
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-brand-forest flex items-center justify-center text-brand-cream group-hover:scale-110 transition-transform duration-500">
            <Scissors className="w-4 h-4" />
          </div>
          <span className="text-lg font-serif text-brand-forest tracking-tighter font-bold">Kirtan's</span>
        </Link>

        {/* DESKTOP NAV */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className={cn(
                "text-[10px] font-bold uppercase tracking-[0.25em] transition-all hover:text-brand-gold flex items-center gap-2",
                (pathname === link.href || (pathname === '/' && link.href.startsWith('/#'))) ? "text-brand-forest" : "text-brand-forest/40"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* MOBILE TOGGLE */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 text-brand-forest"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="absolute top-full left-6 right-6 mt-4 p-10 bg-white rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.1)] border border-brand-forest/5 md:hidden"
          >
            <div className="flex flex-col gap-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-2xl font-serif text-brand-forest flex items-center justify-between group"
                >
                  <span className="group-hover:pl-4 transition-all duration-500">{link.name}</span>
                  <ArrowRight className="w-5 h-5 text-brand-gold opacity-0 group-hover:opacity-100 transition-all" />
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
