/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Trash2, 
  Cake, 
  Heart, 
  CalendarHeart,
  ChevronRight,
  Gift
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '../lib/utils';

const ImportantDatesModule: React.FC = () => {
  const { importantDates, addImportantDate, deleteImportantDate, settings } = useApp();
  const [isAdding, setIsAdding] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [type, setType] = useState<'birthday' | 'anniversary' | 'other'>('birthday');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addImportantDate({ name, date, type, remindMe: true });
    setName('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 p-8 space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Önemli Günler</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Unutulmaz Anlar</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-12 h-12 bg-rose-500 text-white rounded-2xl shadow-xl shadow-rose-100 flex items-center justify-center active:scale-95 transition-all"
        >
          <Plus size={24} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto space-y-5">
        {importantDates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 opacity-20">
            <Gift size={64} strokeWidth={1} />
            <p className="mt-4 font-black uppercase tracking-widest text-[10px]">Gün yok</p>
          </div>
        ) : (
          importantDates
            .sort((a,b) => parseISO(a.date).getTime() - parseISO(b.date).getTime())
            .map(item => (
              <div key={item.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
                <div className="flex items-center gap-5">
                  <div className={cn(
                    "p-4 rounded-2xl",
                    item.type === 'birthday' ? "bg-indigo-50 text-indigo-600" : "bg-rose-50 text-rose-500"
                  )}>
                    {item.type === 'birthday' ? <Cake size={24} /> : <Heart size={24} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 leading-tight">{item.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                      {format(parseISO(item.date), 'd MMMM EEEE', { locale: tr })}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => deleteImportantDate(item.id)}
                  className="p-2 text-slate-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full max-w-sm rounded-[32px] p-6 space-y-4"
            >
              <h3 className="text-lg font-bold">Önemli Gün Kaydet</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-3">
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="Kimin günü? (örn: Annemin)" 
                    className="w-full bg-neutral-100 rounded-2xl p-4 text-sm font-bold border-none outline-none"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      type="date" 
                      className="w-full bg-neutral-100 rounded-xl p-2.5 text-xs font-bold border-none outline-none"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                    <select 
                      className="w-full bg-neutral-100 rounded-xl p-2.5 text-xs font-bold border-none outline-none appearance-none"
                      value={type}
                      onChange={(e) => setType(e.target.value as any)}
                    >
                      <option value="birthday">Doğum Günü</option>
                      <option value="anniversary">Yıldönümü</option>
                      <option value="other">Diğer</option>
                    </select>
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
                    Ekle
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

export default ImportantDatesModule;
