/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  Trash2, 
  StickyNote,
  ChevronLeft,
  CalendarHeart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '../lib/utils';

const NotesModule: React.FC = () => {
  const { notes, addNote, updateNote, deleteNote, settings } = useApp();
  const [search, setSearch] = useState('');
  const [editingNote, setEditingNote] = useState<any | null>(null);

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = () => {
    if (!editingNote.title.trim()) return;
    if (editingNote.id) {
      updateNote(editingNote);
    } else {
      addNote(editingNote);
    }
    setEditingNote(null);
  };

  if (editingNote) {
    return (
      <div className="flex flex-col h-full bg-white">
        <header className="p-4 flex items-center border-b border-neutral-100">
          <button onClick={() => setEditingNote(null)} className="p-2 hover:bg-neutral-50 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <div className="flex-1 px-4">
            <input 
              type="text" 
              placeholder="Not Başlığı" 
              className="w-full text-lg font-bold border-none outline-none"
              value={editingNote.title}
              onChange={e => setEditingNote({...editingNote, title: e.target.value})}
            />
          </div>
          <button 
            onClick={handleSave} 
            className="px-5 py-2 rounded-full text-white font-bold text-sm shadow-lg"
            style={{ backgroundColor: settings.themeColor }}
          >
            Bitti
          </button>
        </header>
        <textarea 
          className="flex-1 p-6 text-sm leading-relaxed border-none outline-none resize-none bg-neutral-50/30"
          placeholder="Yazmaya başla..."
          value={editingNote.content}
          onChange={e => setEditingNote({...editingNote, content: e.target.value})}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 p-8 space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Notlarım</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{notes.length} toplam not.</p>
        </div>
        <button 
          onClick={() => setEditingNote({ title: '', content: '', color: '#fff' })}
          className="w-12 h-12 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100 flex items-center justify-center active:scale-95 transition-all"
        >
          <Plus size={24} />
        </button>
      </header>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text"
          placeholder="Notlarda ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white border-2 border-slate-50 rounded-2xl py-4 pl-12 pr-6 text-sm shadow-sm outline-none focus:border-indigo-100 transition-colors"
        />
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-5 pb-6">
        {filteredNotes.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center justify-center py-20 grayscale opacity-40">
            <StickyNote size={64} strokeWidth={1} />
            <p className="mt-4 font-bold">Not bulunamadı.</p>
          </div>
        ) : (
          filteredNotes.map(note => (
            <motion.div 
              key={note.id}
              layout
              onClick={() => setEditingNote(note)}
              className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-3 min-h-[160px] relative overflow-hidden group hover:border-indigo-200 transition-all cursor-pointer hover:shadow-md"
            >
              <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{note.title || 'Başlıksız Not'}</h3>
              <p className="text-xs text-slate-500 line-clamp-4 leading-relaxed font-medium">
                {note.content || 'İçerik yok.'}
              </p>
              <div className="mt-auto pt-3 flex justify-between items-center">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                  {format(parseISO(note.updatedAt), 'd MMM', { locale: tr })}
                </span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if(confirm('Notu silmek istediğinize emin misiniz?')) deleteNote(note.id);
                  }}
                  className="p-2 bg-slate-50 rounded-xl text-slate-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotesModule;
