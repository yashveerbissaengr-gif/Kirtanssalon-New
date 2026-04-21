"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface FilterOption {
  id: string;
  label: string;
}

interface HerbalFilterProps {
  options: FilterOption[];
  activeId: string;
  onChange: (id: string) => void;
}

export const HerbalFilter: React.FC<HerbalFilterProps> = ({
  options,
  activeId,
  onChange,
}) => {
  return (
    <div className="flex items-center gap-1 p-1.5 rounded-full bg-white/40 backdrop-blur-xl border border-charcoal/5 shadow-sm">
      {options.map((option) => {
        const isActive = activeId === option.id;
        return (
          <button
            key={option.id}
            onClick={() => onChange(option.id)}
            className="relative px-8 py-3 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase transition-colors duration-500"
          >
            {isActive && (
              <motion.div
                layoutId="active-bubble"
                className="absolute inset-0 bg-forest rounded-full"
                transition={{ type: "spring", bounce: 0.15, duration: 0.8 }}
              />
            )}
            <span className={cn(
              "relative z-10",
              isActive ? "text-cream" : "text-charcoal/40 hover:text-charcoal"
            )}>
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
