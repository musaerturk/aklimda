/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import Home from './components/Home';
import TaskModule from './components/TaskModule';
import CalendarModule from './components/CalendarModule';
import MedicationModule from './components/MedicationModule';
import NotesModule from './components/NotesModule';
import ImportantDatesModule from './components/ImportantDatesModule';
import SettingsModule from './components/SettingsModule';
import { motion, AnimatePresence } from 'motion/react';
import { useNotifications } from './hooks/useNotifications';

type View = 'home' | 'tasks' | 'calendar' | 'meds' | 'notes' | 'dates' | 'settings';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('home');
  const { settings } = useApp();
  
  // Initialize notifications
  useNotifications();

  const renderView = () => {
    switch (currentView) {
      case 'home': return <Home onViewChange={setCurrentView} />;
      case 'tasks': return <TaskModule />;
      case 'calendar': return <CalendarModule />;
      case 'meds': return <MedicationModule />;
      case 'notes': return <NotesModule />;
      case 'dates': return <ImportantDatesModule />;
      case 'settings': return <SettingsModule />;
      default: return <Home onViewChange={setCurrentView} />;
    }
  };

  return (
    <div 
      className="min-h-screen bg-[#f1f3f5] text-slate-900 transition-colors duration-300 font-sans flex items-center justify-center sm:p-8"
      style={{ 
        '--theme-color': settings.themeColor,
        fontSize: settings.fontSize === 'small' ? '0.875rem' : settings.fontSize === 'large' ? '1.125rem' : '1rem'
      } as React.CSSProperties}
    >
      <div className="w-full h-screen sm:h-[844px] sm:max-w-md bg-white sm:shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] sm:rounded-[3rem] flex flex-col overflow-hidden relative border-white">
        <main className="flex-1 overflow-y-auto pb-32 scroll-smooth scrollbar-hide bg-[#fbfcfd]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="h-full"
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </main>

        <Navigation currentView={currentView} onViewChange={setCurrentView} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
