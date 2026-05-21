/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, CheckSquare, Calendar, Pill, StickyNote, CalendarHeart, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useApp } from '../context/AppContext';

type View = 'home' | 'tasks' | 'calendar' | 'meds' | 'notes' | 'dates' | 'settings';

interface NavigationProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onViewChange }) => {
  const { settings } = useApp();
  
  const navItems = [
    { id: 'home', icon: Home, label: 'Giriş' },
    { id: 'tasks', icon: CheckSquare, label: 'İşler' },
    { id: 'calendar', icon: Calendar, label: 'Takvim' },
    { id: 'meds', icon: Pill, label: 'İlaç' },
    { id: 'notes', icon: StickyNote, label: 'Notlar' },
    { id: 'dates', icon: CalendarHeart, label: 'Günler' },
    { id: 'settings', icon: Settings, label: 'Ayar' },
  ] as const;

  return (
    <nav className="absolute bottom-6 left-6 right-6 bg-slate-900/90 backdrop-blur-2xl px-2 py-3.5 flex justify-between items-center z-50 rounded-[2.5rem] shadow-2xl shadow-slate-900/20">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              "flex flex-col items-center justify-center transition-all duration-300 min-w-[3.2rem] rounded-[1.2rem] py-1 relative",
              isActive ? "scale-110" : "opacity-40 hover:opacity-60"
            )}
            style={{ 
              color: 'white'
            }}
          >
            <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className={cn(isActive && "text-teal-400")} />
            {isActive && (
              <motion.div 
                layoutId="active-nav"
                className="absolute -top-1 w-1 h-1 bg-teal-400 rounded-full"
              />
            )}
            <span className={cn(
              "text-[8px] mt-1 font-black tracking-widest uppercase transition-all",
              isActive ? "opacity-100 text-teal-400" : "opacity-0"
            )}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default Navigation;
