/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AppState, Project, Task, Medication, Note, ImportantDate, Reminder, UserSettings } from '../types';

interface AppContextType extends AppState {
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'completed' | 'subTasks'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  addMedication: (med: Omit<Medication, 'id' | 'takenToday'>) => void;
  updateMedication: (med: Medication) => void;
  deleteMedication: (id: string) => void;
  markMedTaken: (id: string, time: string) => void;
  addNote: (note: Omit<Note, 'id' | 'updatedAt'>) => void;
  updateNote: (note: Note) => void;
  deleteNote: (id: string) => void;
  addImportantDate: (date: Omit<ImportantDate, 'id'>) => void;
  updateImportantDate: (date: ImportantDate) => void;
  deleteImportantDate: (id: string) => void;
  addReminder: (reminder: Omit<Reminder, 'id' | 'completed'>) => void;
  deleteReminder: (id: string) => void;
  toggleReminder: (id: string) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
}

const STORAGE_KEY = 'personal_assistant_data';

const defaultSettings: UserSettings = {
  themeColor: '#4f46e5', // Indigo-600
  fontSize: 'medium',
  layout: 'list',
  showSections: {
    calendar: true,
    tasks: true,
    medications: true,
    notes: true,
    dates: true,
  },
  notificationsEnabled: false
};

const initialState: AppState = {
  projects: [],
  tasks: [],
  medications: [],
  notes: [],
  importantDates: [],
  reminders: [],
  settings: defaultSettings,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(initialState);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState(parsed);
      } catch (e) {
        console.error('Failed to parse saved data', e);
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addProject = (project: Omit<Project, 'id'>) => {
    const newProject = { ...project, id: crypto.randomUUID() };
    setState(prev => ({ ...prev, projects: [...prev.projects, newProject] }));
  };

  const updateProject = (project: Project) => {
    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === project.id ? project : p)
    }));
  };

  const deleteProject = (id: string) => {
    setState(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id),
      tasks: prev.tasks.filter(t => t.projectId !== id)
    }));
  };

  const addTask = (task: Omit<Task, 'id' | 'completed' | 'subTasks'>) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      completed: false,
      subTasks: []
    };
    setState(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
  };

  const updateTask = (task: Task) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === task.id ? task : t)
    }));
  };

  const toggleTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    }));
  };

  const deleteTask = (id: string) => {
    setState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }));
  };

  const addMedication = (med: Omit<Medication, 'id' | 'takenToday'>) => {
    const newMed = { ...med, id: crypto.randomUUID(), takenToday: [] };
    setState(prev => ({ ...prev, medications: [...prev.medications, newMed] }));
  };

  const updateMedication = (med: Medication) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.map(m => m.id === med.id ? med : m)
    }));
  };

  const deleteMedication = (id: string) => {
    setState(prev => ({ ...prev, medications: prev.medications.filter(m => m.id !== id) }));
  };

  const markMedTaken = (id: string, time: string) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.map(m => {
        if (m.id === id) {
          const takenToday = m.takenToday.includes(time) 
            ? m.takenToday.filter(t => t !== time)
            : [...m.takenToday, time];
          return { ...m, takenToday };
        }
        return m;
      })
    }));
  };

  const addNote = (note: Omit<Note, 'id' | 'updatedAt'>) => {
    const newNote = { ...note, id: crypto.randomUUID(), updatedAt: new Date().toISOString() };
    setState(prev => ({ ...prev, notes: [newNote, ...prev.notes] }));
  };

  const updateNote = (note: Note) => {
    setState(prev => ({
      ...prev,
      notes: prev.notes.map(n => n.id === note.id ? { ...note, updatedAt: new Date().toISOString() } : n)
    }));
  };

  const deleteNote = (id: string) => {
    setState(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== id) }));
  };

  const addImportantDate = (date: Omit<ImportantDate, 'id'>) => {
    const newDate = { ...date, id: crypto.randomUUID() };
    setState(prev => ({ ...prev, importantDates: [...prev.importantDates, newDate] }));
  };

  const updateImportantDate = (date: ImportantDate) => {
    setState(prev => ({
      ...prev,
      importantDates: prev.importantDates.map(d => d.id === date.id ? date : d)
    }));
  };

  const deleteImportantDate = (id: string) => {
    setState(prev => ({ ...prev, importantDates: prev.importantDates.filter(d => d.id !== id) }));
  };

  const addReminder = (reminder: Omit<Reminder, 'id' | 'completed'>) => {
    const newRem = { ...reminder, id: crypto.randomUUID(), completed: false };
    setState(prev => ({ ...prev, reminders: [...prev.reminders, newRem] }));
  };

  const toggleReminder = (id: string) => {
    setState(prev => ({
      ...prev,
      reminders: prev.reminders.map(r => r.id === id ? { ...r, completed: !r.completed } : r)
    }));
  };

  const deleteReminder = (id: string) => {
    setState(prev => ({ ...prev, reminders: prev.reminders.filter(r => r.id !== id) }));
  };

  const updateSettings = (settings: Partial<UserSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...settings } }));
  };

  return (
    <AppContext.Provider value={{
      ...state,
      addProject, updateProject, deleteProject,
      addTask, updateTask, toggleTask, deleteTask,
      addMedication, updateMedication, deleteMedication, markMedTaken,
      addNote, updateNote, deleteNote,
      addImportantDate, updateImportantDate, deleteImportantDate,
      addReminder, toggleReminder, deleteReminder,
      updateSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
