"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface ServicePillProps {
  label: string;
  code: string;
  title: string;
  price?: number;
  isSelected?: boolean;
  onClick?: () => void;
}

export const ServicePill: React.FC<ServicePillProps> = ({
  label,
  code,
  title,
  price,
  isSelected,
  onClick,
}) => {
  return (
    <motion.button
      whileHover={{ y: -4, boxShadow: "0 10px 50px rgba(0,0,0,0.03)" }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-6 p-2 pr-8 rounded-[2.5rem] border transition-all duration-500",
        isSelected 
          ? "bg-forest border-forest text-cream" 
          : "bg-white border-charcoal/5 text-charcoal hover:shadow-2xl shadow-charcoal/5"
      )}
    >
      <div className={cn(
        "flex items-center justify-center w-12 h-12 rounded-full text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-500",
        isSelected ? "bg-cream text-forest" : "bg-forest text-cream"
      )}>
        {code}
      </div>
      <div className="flex flex-col items-start">
        <span className={cn(
          "text-[10px] uppercase font-bold tracking-widest opacity-40 transition-colors duration-500",
          isSelected ? "text-cream" : "text-charcoal"
        )}>
          {label}
        </span>
        <span className="text-sm font-medium leading-tight tracking-tight">{title}</span>
      </div>
      {price !== undefined && (
        <div className="ml-auto pl-6 border-l border-current/10">
          <span className="text-xs font-bold tracking-tighter italic">₹{price}</span>
        </div>
      )}
    </motion.button>
  );
};
