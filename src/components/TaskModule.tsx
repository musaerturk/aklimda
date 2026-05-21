/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  MoreVertical, 
  Trash2, 
  CheckCircle2, 
  Circle,
  Flag,
  ListTodo,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { tr } from 'date-fns/locale';
import { format, parseISO } from 'date-fns';
import { cn } from '../lib/utils';
import type { Priority, Project, Task } from '../types';

const TaskModule: React.FC = () => {
  const { 
    projects, 
    tasks, 
    addProject, 
    deleteProject, 
    addTask, 
    deleteTask, 
    toggleTask,
    settings 
  } = useApp();

  const [search, setSearch] = useState('');
  const [activeProject, setActiveProject] = useState<string | 'all'>('all');
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());

  // Form states
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDuration, setNewProjectDuration] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSessionInfo, setNewTaskSessionInfo] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchesProject = activeProject === 'all' || t.projectId === activeProject;
    return matchesSearch && matchesProject;
  });

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    addProject({ 
      name: newProjectName, 
      duration: newProjectDuration,
      color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
      description: ''
    });
    setNewProjectName('');
    setNewProjectDuration('');
    setIsAddingProject(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle,
      sessionInfo: newTaskSessionInfo,
      projectId: activeProject === 'all' ? (projects[0]?.id || '') : activeProject,
      dueDate: newTaskDeadline,
      priority: newTaskPriority,
      description: '',
      notes: ''
    });
    setNewTaskTitle('');
    setNewTaskSessionInfo('');
    setIsAddingTask(false);
  };

  const toggleExpand = (id: string) => {
    setExpandedTasks(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const groupedTasks = projects.map(project => ({
    project,
    tasks: filteredTasks.filter(t => t.projectId === project.id)
  })).filter(group => activeProject !== 'all' ? group.project.id === activeProject : group.tasks.length > 0);

  return (
    <div className="flex flex-col h-full bg-[#fbfcfd]">
      {/* Header */}
      <header className="p-8 pb-10 bg-white border-b border-slate-50 space-y-8">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-3xl font-black tracking-tight text-slate-900">İşlerim</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600">Planla ve Başar</p>
          </div>
          <button 
            onClick={() => setIsAddingProject(true)}
            className="w-12 h-12 bg-slate-900 text-white rounded-[1.2rem] flex items-center justify-center shadow-lg shadow-slate-200 active:scale-95 transition-all"
          >
            <Plus size={24} />
          </button>
        </div>

        {/* Search & Filter */}
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-teal-500 transition-colors" size={18} />
          <input 
            type="text"
            placeholder="Görevlerde ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50/50 border border-slate-100 rounded-[1.5rem] py-4 pl-14 pr-6 text-sm font-bold focus:ring-[6px] focus:ring-teal-50/50 focus:bg-white focus:border-teal-100 transition-all outline-none"
          />
        </div>

        {/* Project Horizontal List */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-2 px-2">
          <button
            onClick={() => setActiveProject('all')}
            className={cn(
              "px-6 py-3.5 rounded-[1.2rem] text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap active:scale-95",
              activeProject === 'all' 
                ? "bg-slate-900 text-white shadow-xl shadow-slate-200" 
                : "bg-slate-50 text-slate-400 hover:text-slate-600"
            )}
          >
            Hepsi
          </button>
          {projects.map(p => (
            <button
              key={p.id}
              onClick={() => setActiveProject(p.id)}
              className={cn(
                "px-6 py-3.5 rounded-[1.2rem] text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap active:scale-95",
                activeProject === p.id 
                  ? "bg-teal-500 text-white shadow-xl shadow-teal-100" 
                  : "bg-white border border-slate-100 text-slate-400 hover:border-slate-200"
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      </header>

      {/* Main Task List Grouped by Project */}
      <div className="flex-1 overflow-y-auto p-8 pt-10 space-y-12">
        {groupedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 opacity-30">
            <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-300 mb-6">
              <ListTodo size={32} />
            </div>
            <p className="font-black uppercase tracking-[0.2em] text-[11px] text-slate-400">Henüz bir iş planlamadın</p>
          </div>
        ) : (
          groupedTasks.map(({ project, tasks: projectTasks }) => (
            <div key={project.id} className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 bg-teal-500 rounded-full" />
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">{project.name}</h3>
                </div>
                <div className="text-[10px] font-black text-teal-600 bg-teal-50 px-3 py-1.5 rounded-full uppercase tracking-widest">
                  {projectTasks.filter(t => t.completed).length}/{projectTasks.length}
                </div>
              </div>
              
              <div className="space-y-4">
                {projectTasks.map(task => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "bg-white rounded-[2.5rem] border border-slate-50 p-7 shadow-sm group hover:shadow-xl hover:shadow-slate-100/50 transition-all cursor-pointer relative overflow-hidden",
                      task.completed && "bg-slate-50/50 border-transparent shadow-none"
                    )}
                  >
                    <div className="flex items-start gap-6 relative z-10">
                      <button 
                        onClick={() => toggleTask(task.id)}
                        className="active:scale-90 transition-all"
                      >
                        <div 
                          className={cn(
                            "w-8 h-8 rounded-2xl flex items-center justify-center transition-all duration-300 border-2",
                            task.completed ? "bg-teal-500 border-teal-500 shadow-lg shadow-teal-100" : "border-slate-100 bg-slate-50"
                          )}
                        >
                          {task.completed && <CheckCircle2 size={16} className="text-white" />}
                        </div>
                      </button>
                      <div className="flex-1 min-w-0" onClick={() => toggleExpand(task.id)}>
                        <h4 className={cn(
                          "text-[15px] font-black text-slate-900 transition-all tracking-tight leading-snug",
                          task.completed && "line-through text-slate-400"
                        )}>
                          {task.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-3 mt-3">
                          {task.sessionInfo && (
                            <span className="text-[9px] text-teal-600 font-bold uppercase tracking-widest bg-teal-50 px-2.5 py-0.5 rounded-md">
                              {task.sessionInfo}
                            </span>
                          )}
                          <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-black uppercase tracking-widest">
                            <Clock size={10} className="opacity-50" /> 
                            {format(parseISO(task.dueDate), 'd MMMM', { locale: tr })}
                          </div>
                          <span className={cn(
                            "text-[9px] font-black uppercase tracking-[0.2em] ml-auto",
                            task.priority === 'high' ? 'text-rose-500' : task.priority === 'medium' ? 'text-amber-500' : 'text-teal-600'
                          )}>
                            {task.priority === 'high' ? '● İvedi' : task.priority === 'medium' ? '● Normal' : '● Düşük'}
                          </span>
                        </div>
                      </div>
                      <button onClick={() => deleteTask(task.id)} className="text-slate-100 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100 p-1">
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <AnimatePresence>
                      {expandedTasks.has(task.id) && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-6 pt-6 border-t border-slate-100 text-[13px] text-slate-500 font-medium leading-relaxed">
                            {task.description || 'Not eklenmemiş.'}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* FAB Add Button */}
      <button 
        onClick={() => setIsAddingTask(true)}
        className="fixed bottom-32 right-8 w-16 h-16 rounded-[2rem] shadow-2xl shadow-teal-500/20 bg-teal-500 text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-40"
      >
        <Plus size={32} />
      </button>

      {/* Modals */}
      <AnimatePresence>
        {isAddingProject && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full max-w-sm rounded-[32px] p-6 space-y-4"
            >
              <h3 className="text-lg font-black tracking-tight">Yeni Proje</h3>
              <form onSubmit={handleAddProject} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase px-1">Proje Adı</label>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="Örn: Sesle" 
                    className="w-full bg-slate-50 rounded-2xl p-4 text-sm font-bold border-none outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase px-1">Proje Süresi</label>
                  <input 
                    type="text" 
                    placeholder="Örn: 3 Ay" 
                    className="w-full bg-slate-50 rounded-2xl p-4 text-sm font-bold border-none outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                    value={newProjectDuration}
                    onChange={(e) => setNewProjectDuration(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsAddingProject(false)}
                    className="flex-1 py-3 font-bold text-slate-400"
                  >
                    Vazgeç
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-100"
                  >
                    Oluştur
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {isAddingTask && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white w-full max-w-sm rounded-[32px] p-6 space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black tracking-tight">İş Ekle</h3>
                <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase">
                  {projects.find(p => p.id === (activeProject === 'all' ? (projects[0]?.id || '') : activeProject))?.name}
                </span>
              </div>
              <form onSubmit={handleAddTask} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase px-1">İş / Etkinlik Adı</label>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="Ne yapacaksın?" 
                    className="w-full bg-slate-50 rounded-2xl p-4 text-sm font-bold border-none outline-none"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase px-1">Seans / Süre Bilgisi</label>
                  <input 
                    type="text" 
                    placeholder="Örn: 3 x 2 saat" 
                    className="w-full bg-slate-50 rounded-2xl p-4 text-sm font-bold border-none outline-none"
                    value={newTaskSessionInfo}
                    onChange={(e) => setNewTaskSessionInfo(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase px-1">Tarih</label>
                    <input 
                      type="date" 
                      className="w-full bg-slate-50 rounded-xl p-2.5 text-xs font-bold border-none outline-none"
                      value={newTaskDeadline}
                      onChange={(e) => setNewTaskDeadline(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase px-1">Öncelik</label>
                    <select 
                      className="w-full bg-slate-50 rounded-xl p-2.5 text-xs font-bold border-none outline-none appearance-none"
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                    >
                      <option value="low">Düşük</option>
                      <option value="medium">Normal</option>
                      <option value="high">Yüksek</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsAddingTask(false)}
                    className="flex-1 py-3 font-bold text-slate-400"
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

export default TaskModule;
