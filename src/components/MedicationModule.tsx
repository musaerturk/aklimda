/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Pill, 
  Trash2, 
  Clock, 
  CheckCircle2, 
  Circle,
  AlertCircle,
  Stethoscope
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const MedicationModule: React.FC = () => {
  const { medications, addMedication, deleteMedication, markMedTaken, settings } = useApp();
  const [isAdding, setIsAdding] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [instructions, setInstructions] = useState('');
  const [times, setTimes] = useState<string[]>(['08:00']);

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMedication({
      name,
      dosage,
      instructions,
      frequency: 'custom',
      times
    });
    setName('');
    setDosage('');
    setInstructions('');
    setTimes(['08:00']);
    setIsAdding(false);
  };

  const addTimeSlot = () => setTimes([...times, '08:00']);
  const removeTimeSlot = (index: number) => setTimes(times.filter((_, i) => i !== index));
  const updateTimeSlot = (index: number, val: string) => {
    const next = [...times];
    next[index] = val;
    setTimes(next);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 p-8 space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">İlaç Takibi</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Sağlığın her şeyden önemli.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-12 h-12 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100 flex items-center justify-center active:scale-95 transition-all"
        >
          <Plus size={24} />
        </button>
      </header>

      {/* Medication List */}
      <div className="flex-1 overflow-y-auto space-y-5">
        {medications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 grayscale opacity-40">
            <Stethoscope size={64} strokeWidth={1} />
            <p className="mt-4 font-bold">Kayıtlı ilaç yok.</p>
          </div>
        ) : (
          medications.map(med => (
            <div key={med.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex flex-col gap-6">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-50 p-3 rounded-2xl">
                    <Pill size={24} className="text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{med.name}</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">
                      {med.dosage} {med.instructions && <span className="lowercase font-medium text-slate-300 ml-1 pb-1">• {med.instructions}</span>}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => deleteMedication(med.id)}
                  className="p-2 text-slate-200 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {med.times.map(time => {
                  const isTaken = med.takenToday.includes(time);
                  return (
                    <button
                      key={time}
                      onClick={() => markMedTaken(med.id, time)}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-2xl border-2 transition-all",
                        isTaken 
                          ? "bg-green-50 border-green-100 text-green-700" 
                          : "bg-slate-50 border-transparent text-slate-600 hover:border-slate-100"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Clock size={14} className={isTaken ? "text-green-500" : "text-slate-400"} />
                        <span className="text-xs font-extrabold">{time}</span>
                      </div>
                      {isTaken ? <CheckCircle2 size={18} className="text-green-500" /> : <Circle size={18} className="text-slate-200" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Adding Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full max-w-sm rounded-[32px] p-6 space-y-4"
            >
              <h3 className="text-lg font-bold">Yeni İlaç Ekle</h3>
              <form onSubmit={handleAddMed} className="space-y-4">
                <div className="space-y-3">
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="İlaç adı..." 
                    className="w-full bg-neutral-100 rounded-2xl p-4 text-sm font-bold border-none outline-none"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <input 
                    type="text" 
                    placeholder="Dozaj (örn: 1 tablet)" 
                    className="w-full bg-neutral-100 rounded-2xl p-4 text-sm font-bold border-none outline-none focus:ring-4 focus:ring-indigo-50/10 transition-all"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                  />
                  <input 
                    type="text" 
                    placeholder="Talimat (örn: Aç karnına)" 
                    className="w-full bg-neutral-100 rounded-2xl p-4 text-sm font-bold border-none outline-none focus:ring-4 focus:ring-indigo-50/10 transition-all"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase">Kullanım Saatleri</label>
                    <button type="button" onClick={addTimeSlot} className="text-blue-500 text-[10px] font-bold uppercase">+ Ekle</button>
                  </div>
                  <div className="max-h-[120px] overflow-y-auto space-y-2 pr-1">
                    {times.map((time, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input 
                          type="time" 
                          className="flex-1 bg-neutral-100 rounded-xl p-2.5 text-xs font-bold border-none outline-none"
                          value={time}
                          onChange={(e) => updateTimeSlot(idx, e.target.value)}
                        />
                        {times.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => removeTimeSlot(idx)}
                            className="bg-red-50 text-red-500 p-2 rounded-xl"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-3 font-bold text-neutral-500"
                  >
                    Vazgeç
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 text-white rounded-2xl font-bold"
                    style={{ backgroundColor: settings.themeColor }}
                  >
                    Kaydet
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

export default MedicationModule;
