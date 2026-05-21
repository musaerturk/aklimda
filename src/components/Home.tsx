/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format, isToday, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { 
  Bell, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Plus,
  Pill,
  StickyNote,
  Send,
  CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface HomeProps {
  onViewChange: (view: any) => void;
}

const Home: React.FC<HomeProps> = ({ onViewChange }) => {
  const [quickNote, setQuickNote] = useState('');
  const [isAddingReminder, setIsAddingReminder] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remType, setRemType] = useState<'time' | 'location'>('time');
  const [remTime, setRemTime] = useState('12:00');
  const [remAddress, setRemAddress] = useState('');

  const { 
    tasks, 
    medications, 
    reminders, 
    settings,
    toggleTask,
    markMedTaken,
    toggleReminder,
    addReminder,
    addNote
  } = useApp();

  const handleQuickNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNote.trim()) return;
    addNote({
      title: 'Hızlı Not',
      content: quickNote,
      color: '#ffffff'
    });
    setQuickNote('');
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    addReminder({
      title: remTitle,
      triggerType: remType,
      time: remType === 'time' ? remTime : undefined,
      location: remType === 'location' ? {
        lat: 0, lng: 0, address: remAddress, radius: 100
      } : undefined
    });
    setRemTitle('');
    setIsAddingReminder(false);
  };

  const today = new Date();
  const currentTimeStr = format(today, 'HH:mm');

  const todayTasks = tasks
    .filter(t => isToday(parseISO(t.dueDate)))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  // Flatten medications into a timeline with status logic
  const medTimeline = medications.flatMap(med => 
    med.times.map(time => {
      const medTime = parseISO(`${format(today, 'yyyy-MM-dd')}T${time}`);
      const isTaken = med.takenToday.includes(time);
      const isPast = currentTimeStr > time;
      
      // Proximity logic: "approaching" - within 60 minutes
      const diffMinutes = (medTime.getTime() - today.getTime()) / (1000 * 60);
      const isApproaching = diffMinutes > 0 && diffMinutes <= 60;

      return {
        ...med,
        time,
        isTaken,
        isPast,
        isApproaching,
        status: isTaken ? 'completed' : (isPast ? 'missed' : (isApproaching ? 'approaching' : 'future'))
      };
    })
  ).sort((a, b) => a.time.localeCompare(b.time));

  const pastTasks = todayTasks.filter(t => format(parseISO(t.dueDate), 'HH:mm') < currentTimeStr);
  const futureTasks = todayTasks.filter(t => format(parseISO(t.dueDate), 'HH:mm') >= currentTimeStr);

  return (
    <div className="p-8 space-y-10 pb-32">
      {/* Header */}
      <header className="flex justify-between items-start pt-4">
        <div className="space-y-4">
          <div className="bg-slate-900 text-white px-5 py-2 rounded-2xl inline-flex items-center gap-2 shadow-2xl shadow-slate-200 group transition-all hover:-translate-y-1">
            <CalendarDays size={14} className="text-teal-400" />
            <p className="text-[10px] font-black uppercase tracking-[0.15em] leading-none">
              {format(today, 'd MMMM EEEE', { locale: tr })}
            </p>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-none">
            aklımda
          </h1>
        </div>
        <button 
          className="w-14 h-14 bg-white shadow-sm border border-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-400 hover:text-teal-600 transition-all hover:shadow-xl hover:shadow-slate-100 relative group"
          onClick={() => onViewChange('settings')}
        >
          <Bell size={22} strokeWidth={1.5} className="group-hover:animate-bounce" />
          {settings.notificationsEnabled && (
            <span className="absolute top-4 right-4 w-2 h-2 bg-teal-500 rounded-full border-2 border-white" />
          )}
        </button>
      </header>

      {/* Medication Time Bar */}
      <section className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400">İlaç Takvimi</h3>
          <div className="flex items-center gap-1.5 bg-slate-100/50 px-2.5 py-1 rounded-full">
            <div className={cn(
                "w-1.5 h-1.5 rounded-full animate-pulse",
                medTimeline.some(m => m.status === 'missed') ? "bg-orange-500" : "bg-teal-500"
            )} />
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
              {medTimeline.filter(m => m.isTaken).length}/{medTimeline.length} TAMAM
            </span>
          </div>
        </div>
        
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-8 px-8">
          {medTimeline.length === 0 ? (
            <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-[2rem] py-8 flex flex-col items-center justify-center w-full opacity-60">
              <Pill size={24} className="text-slate-300 mb-2" />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kayıtlı ilaç yok</p>
            </div>
          ) : (
            medTimeline.map((item, idx) => (
              <button
                key={`${item.id}-${item.time}-${idx}`}
                onClick={() => markMedTaken(item.id, item.time)}
                className={cn(
                  "min-w-[90px] p-4 rounded-[1.5rem] border-2 transition-all flex flex-col items-center gap-2 relative overflow-hidden group active:scale-95",
                  item.status === 'completed' && "bg-slate-50 border-transparent opacity-40 grayscale",
                  item.status === 'missed' && "bg-orange-50 border-orange-200 text-orange-900 shadow-lg shadow-orange-100",
                  item.status === 'approaching' && "bg-teal-500 border-teal-500 text-white shadow-xl shadow-teal-100",
                  item.status === 'future' && "bg-white border-slate-50 text-slate-400"
                )}
              >
                <div className={cn(
                  "p-1.5 rounded-xl transition-colors",
                  item.status === 'completed' && "bg-slate-200/50",
                  item.status === 'missed' && "bg-orange-100",
                  item.status === 'approaching' && "bg-white/20",
                  item.status === 'future' && "bg-slate-50"
                )}>
                  <Pill size={14} className={cn(
                      item.status === 'completed' && "text-slate-400",
                      item.status === 'missed' && "text-orange-600",
                      item.status === 'approaching' && "text-white",
                      item.status === 'future' && "text-slate-300"
                  )} />
                </div>
                <div className="text-center">
                  <span className={cn(
                    "text-[8px] font-black uppercase tracking-widest block",
                    item.status === 'approaching' ? "text-teal-100" : "text-slate-300"
                  )}>{item.time}</span>
                  <span className="text-[9px] font-black truncate w-16 block">{item.name}</span>
                </div>
                
                {item.isTaken && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2"
                  >
                    <CheckCircle2 size={10} className="text-teal-600" />
                  </motion.div>
                )}
              </button>
            ))
          )}
        </div>
      </section>

      {/* Daily Timeline (Tasks) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400">Günün Görevleri</h3>
          <div className="flex items-center gap-2">
            <div className="border border-slate-200 px-2 py-0.5 rounded text-[8px] font-black text-slate-400 uppercase tracking-widest">
              {currentTimeStr}
            </div>
          </div>
        </div>

        <div className="relative pl-8 border-l-[1.5px] border-slate-100 space-y-10">
          {/* Past Items (Dimmed) */}
          {pastTasks.map((task) => (
            <div key={task.id} className="relative grayscale opacity-40">
                <div className="absolute -left-[41px] top-1.5 w-[25px] h-[1.5px] bg-slate-100" />
                <div className="absolute -left-[41px] top-0 w-3 h-3 rounded-full border-2 border-white bg-slate-200" />
                <div className="bg-white p-5 rounded-[2.2rem] border border-slate-50 flex items-center justify-between">
                  <div className="flex-1 space-y-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        {format(parseISO(task.dueDate), 'HH:mm')}
                    </span>
                    <h4 className="text-sm font-black text-slate-400 line-through tracking-tight">
                      {task.title}
                    </h4>
                  </div>
                </div>
            </div>
          ))}

          {/* Current Hour Indicator if we have tasks */}
          {todayTasks.length > 0 && (
            <div className="relative py-2">
               <div className="absolute -left-[44px] -top-1 w-6 h-6 bg-white border-4 border-teal-500 rounded-full z-20 shadow-xl shadow-teal-50 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-ping" />
               </div>
               <div className="bg-teal-50 rounded-2xl p-2 inline-flex items-center gap-2 px-4">
                  <span className="text-[10px] font-black text-teal-600 uppercase tracking-[0.2em]">Şimdi</span>
               </div>
            </div>
          )}

          {/* Future Items (Açık Mavi) */}
          {futureTasks.map((task, idx) => (
            <motion.div 
              key={task.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="relative"
            >
              {/* Timeline Connector */}
              <div className="absolute -left-[41px] top-1.5 w-[25px] h-[1.5px] bg-sky-100" />
              
              {/* Timeline Dot */}
              <div className="absolute -left-[41px] top-0 w-3 h-3 rounded-full border-2 border-white bg-sky-400 shadow-sm z-10" />
              
              <div className={cn(
                "bg-sky-50/50 p-6 rounded-[2.2rem] border border-sky-100/50 shadow-sm flex items-center justify-between group hover:shadow-xl hover:shadow-sky-100/50 transition-all active:scale-[0.99]",
                task.completed && "opacity-80"
              )}>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sky-600">
                      {format(parseISO(task.dueDate), 'HH:mm')}
                    </span>
                  </div>
                  <h4 className={cn(
                    "text-[15px] font-black text-slate-900 tracking-tight",
                    task.completed && "line-through text-slate-400"
                  )}>
                    {task.title}
                  </h4>
                </div>
                <button 
                  onClick={() => toggleTask(task.id)}
                  className={cn(
                    "w-11 h-11 rounded-[1.2rem] flex items-center justify-center transition-all",
                    task.completed ? "bg-teal-50 text-teal-600 shadow-inner" : "bg-white text-sky-200 hover:text-sky-400"
                  )}
                >
                  {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} strokeWidth={1.5} />}
                </button>
              </div>
            </motion.div>
          ))}

          {todayTasks.length === 0 && (
            <div className="py-4 opacity-40 text-[11px] font-medium text-slate-400 uppercase tracking-[0.2em]">Bugün için planlanan bir iş bulunmuyor.</div>
          )}
        </div>
      </section>

      {/* Quick Note Section */}
      <section className="space-y-5">
        <div className="flex items-center gap-2 px-1">
          <StickyNote size={14} className="text-slate-300" />
          <h3 className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400">Aklımdakiler</h3>
        </div>
        <form onSubmit={handleQuickNoteSubmit} className="relative group">
          <textarea
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
            placeholder="Bir not düş..."
            className="w-full bg-white border border-slate-100 rounded-[2.5rem] p-8 pr-16 text-sm font-medium shadow-sm outline-none focus:ring-[6px] focus:ring-teal-50/50 focus:border-teal-100 transition-all resize-none h-36 placeholder:text-slate-200"
          />
          <button 
            type="submit"
            disabled={!quickNote.trim()}
            className="absolute right-5 bottom-5 w-11 h-11 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-slate-200 active:scale-90 disabled:opacity-20 disabled:pointer-events-none transition-all hover:bg-slate-800"
          >
            <Send size={18} />
          </button>
        </form>
      </section>

      <section className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Akıllı Hatırlatıcılar</h3>
            <button 
              onClick={() => setIsAddingReminder(true)}
              className="text-[10px] font-black text-indigo-600 uppercase"
            >
              + Ekle
            </button>
          </div>
          <div className="space-y-2">
            {reminders.filter(r => !r.completed).slice(0, 2).map(rem => (
              <div key={rem.id} className="bg-slate-50 p-3 rounded-xl flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">{rem.title}</span>
                <button onClick={() => toggleReminder(rem.id)} className="text-slate-300">
                  <Circle size={16} />
                </button>
              </div>
            ))}
          </div>
      </section>

      <AnimatePresence>
        {isAddingReminder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full max-w-sm rounded-[32px] p-6 space-y-4"
            >
              <h3 className="text-lg font-bold">Yeni Akıllı Hatırlatıcı</h3>
              <form onSubmit={handleAddReminder} className="space-y-4">
                <input 
                  autoFocus
                  type="text" 
                  placeholder="Bana neyi hatırlat?" 
                  className="w-full bg-neutral-100 rounded-2xl p-4 text-sm font-bold border-none outline-none"
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                />
                
                <div className="flex bg-neutral-100 p-1 rounded-xl">
                  <button 
                    type="button"
                    onClick={() => setRemType('time')}
                    className={cn(
                      "flex-1 py-2 text-[10px] font-bold rounded-lg transition-all",
                      remType === 'time' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400"
                    )}
                  >
                    ZAMAN
                  </button>
                  <button 
                    type="button"
                    onClick={() => setRemType('location')}
                    className={cn(
                      "flex-1 py-2 text-[10px] font-bold rounded-lg transition-all",
                      remType === 'location' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400"
                    )}
                  >
                    KONUM
                  </button>
                </div>

                {remType === 'time' ? (
                  <input 
                    type="time"
                    className="w-full bg-neutral-100 rounded-xl p-4 text-sm font-bold border-none outline-none"
                    value={remTime}
                    onChange={(e) => setRemTime(e.target.value)}
                  />
                ) : (
                  <input 
                    type="text"
                    placeholder="Hangi konum? (örn: Eve varınca)"
                    className="w-full bg-neutral-100 rounded-xl p-4 text-sm font-bold border-none outline-none"
                    value={remAddress}
                    onChange={(e) => setRemAddress(e.target.value)}
                  />
                )}

                <div className="flex gap-2 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsAddingReminder(false)}
                    className="flex-1 py-3 font-bold text-neutral-500"
                  >
                    Vazgeç
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 text-white rounded-2xl font-bold"
                    style={{ backgroundColor: settings.themeColor }}
                  >
                    Hatırlat
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
