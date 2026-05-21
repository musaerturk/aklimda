/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Palette, 
  Type, 
  Layout, 
  Eye, 
  Trash2, 
  ChevronRight,
  ShieldAlert,
  Bell
} from 'lucide-react';
import { cn } from '../lib/utils';

const SettingsModule: React.FC = () => {
  const { settings, updateSettings } = useApp();

  const themes = [
    { name: 'Gök Mavisi', color: '#3b82f6' },
    { name: 'Okyanus', color: '#0ea5e9' },
    { name: 'Orman', color: '#10b981' },
    { name: 'Violet', color: '#8b5cf6' },
    { name: 'Gül', color: '#f43f5e' },
    { name: 'Gece', color: '#171717' },
  ];

  const fontSizes = [
    { label: 'Küçük', value: 'small' },
    { label: 'Normal', value: 'medium' },
    { label: 'Büyük', value: 'large' },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-slate-50 p-8 space-y-8 overflow-y-auto pb-32">
      <header>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Ayarlar</h2>
        <p className="text-sm font-medium text-slate-400">Uygulamayı kendine göre uyarla.</p>
      </header>

      {/* Theme Picker */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <Palette size={20} className="text-slate-400" />
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Tema Rengi</h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {themes.map(theme => (
            <button
              key={theme.color}
              onClick={() => updateSettings({ themeColor: theme.color })}
              className={cn(
                "p-4 rounded-[1.5rem] flex flex-col items-center gap-3 border-2 transition-all",
                settings.themeColor === theme.color 
                  ? "border-indigo-600 bg-white" 
                  : "border-transparent bg-white shadow-sm hover:border-slate-100"
              )}
            >
              <div 
                className="w-10 h-10 rounded-full shadow-lg" 
                style={{ backgroundColor: theme.color }}
              />
              <span className="text-[10px] font-black uppercase tracking-tighter">{theme.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Font Size */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <Type size={20} className="text-slate-400" />
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Yazı Boyutu</h3>
        </div>
        <div className="flex bg-white p-2 rounded-[1.5rem] shadow-sm border border-slate-100">
          {fontSizes.map(size => (
            <button
              key={size.value}
              onClick={() => updateSettings({ fontSize: size.value })}
              className={cn(
                "flex-1 py-4 text-xs font-black rounded-xl transition-all uppercase tracking-widest",
                settings.fontSize === size.value 
                  ? "bg-indigo-600 text-white shadow-lg" 
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              {size.label}
            </button>
          ))}
        </div>
      </section>

      {/* Sections Visibility */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <Eye size={20} className="text-slate-400" />
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Görünürlük</h3>
        </div>
        <div className="bg-white rounded-[2rem] border border-slate-100 divide-y divide-slate-50 overflow-hidden shadow-sm">
          {Object.entries(settings.showSections).map(([key, value]) => {
            const labels: any = {
              calendar: 'Takvim Görüntüsü',
              tasks: 'Görevler Listesi',
              medications: 'İlaç Hatırlatıcı',
              notes: 'Notlar Bölümü',
              dates: 'Özel Günler',
            };
            return (
              <div key={key} className="flex items-center justify-between p-6">
                <span className="text-sm font-bold text-slate-700">{labels[key]}</span>
                <button 
                  onClick={() => {
                    updateSettings({ 
                      showSections: { ...settings.showSections, [key]: !value } 
                    });
                  }}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    value ? "bg-indigo-600" : "bg-slate-200"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                    value ? "left-7" : "left-1"
                  )} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Notifications */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <Bell size={20} className="text-slate-400" />
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Bildirimler</h3>
        </div>
        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-sm font-bold text-slate-700">Anlık Bildirimler</span>
            <p className="text-[10px] text-slate-400 font-medium whitespace-nowrap">İlaç vakitleri ve görevler için.</p>
          </div>
          <button 
            onClick={() => {
              updateSettings({ notificationsEnabled: !settings.notificationsEnabled });
            }}
            className={cn(
              "w-12 h-6 rounded-full transition-colors relative",
              settings.notificationsEnabled ? "bg-indigo-600" : "bg-slate-200"
            )}
          >
            <div className={cn(
              "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
              settings.notificationsEnabled ? "left-7" : "left-1"
            )} />
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="pt-8 border-t border-slate-200 space-y-4">
          <div className="flex items-center gap-3 text-red-500">
            <ShieldAlert size={20} />
            <h3 className="text-xs font-black uppercase tracking-widest">Tehlikeli Bölge</h3>
          </div>
          <button 
            onClick={() => {
                if(confirm('Tüm verileri silmek istediğinize emin misiniz? Bu işlem geri alınamaz.')) {
                    localStorage.clear();
                    window.location.reload();
                }
            }}
            className="w-full flex items-center justify-between p-6 bg-red-50 text-red-600 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-red-100 transition-colors"
          >
            <span>Verileri Sıfırla</span>
            <Trash2 size={24} />
          </button>
      </section>

      <div className="pb-10 text-center opacity-30">
          <p className="text-[10px] font-black uppercase tracking-widest">aklımda v1.0.0</p>
      </div>
    </div>
  );
};

export default SettingsModule;
