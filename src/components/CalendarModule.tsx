/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  parseISO, 
  isToday 
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, MapPin, Clock, Pill } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const CalendarModule: React.FC = () => {
  const { tasks, medications, importantDates, settings } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between px-8 py-6 bg-white border-b border-slate-100">
        <h2 className="text-2xl font-extrabold tracking-tight capitalize">
          {format(currentMonth, 'MMMM yyyy', { locale: tr })}
        </h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-3 hover:bg-slate-50 rounded-2xl transition-colors text-slate-400">
            <ChevronLeft size={24} />
          </button>
          <button onClick={nextMonth} className="p-3 hover:bg-slate-50 rounded-2xl transition-colors text-slate-400">
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    return (
      <div className="grid grid-cols-7 bg-slate-50/50">
        {days.map((day, i) => (
          <div key={i} className="py-4 text-center text-[10px] font-black uppercase text-slate-400 tracking-widest">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, "d");
        const cloneDay = day;
        
        // Find events for this day
        const dayTasks = tasks.filter(t => isSameDay(parseISO(t.dueDate), cloneDay));
        const dayDates = importantDates.filter(d => isSameDay(parseISO(d.date), cloneDay));
        const dayMeds = medications.length > 0; // Meds are "daily" for now as per logic
        const hasEvent = dayTasks.length > 0 || dayDates.length > 0 || dayMeds;

        days.push(
          <div
            key={day.toString()}
            className={cn(
              "relative h-20 border-r border-b border-slate-50 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-slate-50/80",
              !isSameMonth(day, monthStart) && "text-slate-200",
              isSameDay(day, selectedDate) && "bg-indigo-50/30",
              isToday(day) && "bg-indigo-600 !text-white font-black rounded-xl m-1"
            )}
            onClick={() => setSelectedDate(cloneDay)}
          >
            <span className="text-sm">{formattedDate}</span>
            {hasEvent && !isToday(day) && (
              <div 
                className="mt-1 h-1.5 w-1.5 rounded-full" 
                style={{ backgroundColor: settings.themeColor }}
              />
            )}
            {isSameDay(day, selectedDate) && !isToday(day) && (
              <motion.div 
                layoutId="calendar-ring"
                className="absolute inset-2 border-2 rounded-2xl pointer-events-none"
                style={{ borderColor: settings.themeColor }}
              />
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="bg-white">{rows}</div>;
  };

  const selectedTasks = tasks.filter(t => isSameDay(parseISO(t.dueDate), selectedDate));
  const selectedDates = importantDates.filter(d => isSameDay(parseISO(d.date), selectedDate));
  const selectedMeds = medications; // Showing all meds as daily tasks for simplicity in this assistant app

  return (
    <div className="flex flex-col h-full bg-slate-50 pb-8 overflow-hidden">
      {renderHeader()}
      {renderDays()}
      {renderCells()}

      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        <div className="flex justify-between items-center">
            <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
                {format(selectedDate, 'd MMMM yyyy', { locale: tr })}
            </h3>
        </div>

        <AnimatePresence mode="wait">
            {(selectedTasks.length === 0 && selectedDates.length === 0 && selectedMeds.length === 0) ? (
                <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="py-12 text-center opacity-40 italic text-sm font-medium"
                >
                    Bu güne planlanmış bir etkinlik yok.
                </motion.div>
            ) : (
                <div className="space-y-4">
                    {selectedDates.map(date => (
                        <div key={date.id} className="bg-rose-50 border border-rose-100 p-6 rounded-[2rem] flex items-center gap-5 shadow-sm">
                            <div className="bg-white p-3 rounded-2xl text-rose-500 shadow-sm shadow-rose-100">
                                <Plus size={20} />
                            </div>
                            <div>
                                <h4 className="text-sm font-black text-rose-900">{date.name}</h4>
                                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mt-1">
                                    {date.type === 'birthday' ? 'Doğum Günü' : 'Özel Gün'}
                                </p>
                            </div>
                        </div>
                    ))}
                    {selectedMeds.map(med => (
                        <div key={med.id} className="bg-indigo-50/50 border border-indigo-100/50 p-6 rounded-[2rem] flex items-center gap-5 shadow-sm">
                            <div className="bg-white p-3 rounded-2xl text-indigo-600 shadow-sm shadow-indigo-100">
                                <Pill size={20} />
                            </div>
                            <div>
                                <h4 className="text-sm font-black text-indigo-900">{med.name}</h4>
                                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-1">
                                    {med.dosage} • {med.instructions || 'Talimat yok'}
                                </p>
                            </div>
                        </div>
                    ))}
                    {selectedTasks.map(task => (
                        <div key={task.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5">
                            <div 
                                className="w-1.5 h-12 rounded-full" 
                                style={{ backgroundColor: task.priority === 'high' ? '#ef4444' : settings.themeColor }}
                            />
                            <div className="flex-1 text-left">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-black text-slate-900">{task.title}</h4>
                                  {task.sessionInfo && (
                                    <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                                      {task.sessionInfo}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">İş / Proje</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CalendarModule;
