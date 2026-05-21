/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  sessionInfo?: string; // e.g., '3 x 2 saat'
  dueDate: string;
  priority: Priority;
  completed: boolean;
  subTasks: SubTask[];
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  duration?: string; // e.g., '3 ay'
  color: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  instructions?: string; // e.g., 'Aç karnına', 'Yemekten sonra'
  frequency: string;
  times: string[];
  takenToday: string[];
}

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  color?: string;
}

export interface ImportantDate {
  id: string;
  name: string;
  date: string;
  type: 'birthday' | 'anniversary' | 'other';
  remindMe: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  time?: string;
  location?: {
    lat: number;
    lng: number;
    address: string;
    radius: number; // meters
  };
  triggerType: 'time' | 'location';
  completed: boolean;
}

export interface UserSettings {
  themeColor: string;
  fontSize: 'small' | 'medium' | 'large';
  layout: 'list' | 'grid';
  showSections: {
    calendar: boolean;
    tasks: boolean;
    medications: boolean;
    notes: boolean;
    dates: boolean;
  };
  notificationsEnabled: boolean;
}

export interface AppState {
  projects: Project[];
  tasks: Task[];
  medications: Medication[];
  notes: Note[];
  importantDates: ImportantDate[];
  reminders: Reminder[];
  settings: UserSettings;
}
