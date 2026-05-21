/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { format, isSameDay, parseISO } from 'date-fns';

export const useNotifications = () => {
  const { medications, tasks, importantDates, reminders, settings, updateSettings } = useApp();
  const lastCheckedRef = useRef<string>('');
  const sentNotificationsRef = useRef<Set<string>>(new Set());

  // Load sent notifications from session storage to avoid re-notifying on refresh
  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const saved = sessionStorage.getItem(`sent_notifications_${today}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        sentNotificationsRef.current = new Set(parsed);
      } catch (e) {
        console.error('Failed to parse sent notifications', e);
      }
    }
  }, []);

  // Save sent notifications to session storage
  const markAsSent = (id: string) => {
    sentNotificationsRef.current.add(id);
    const today = format(new Date(), 'yyyy-MM-dd');
    sessionStorage.setItem(
      `sent_notifications_${today}`, 
      JSON.stringify(Array.from(sentNotificationsRef.current))
    );
  };

  const sendNotification = (title: string, options?: NotificationOptions) => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/favicon.ico',
        ...options,
      });
    }
  };

  const requestPermission = async () => {
    if (!('Notification' in window)) return false;
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      return true;
    }
    return false;
  };

  // Sync notification setting with permission
  useEffect(() => {
    if (settings.notificationsEnabled) {
      if (Notification.permission === 'default') {
        requestPermission().then(granted => {
          if (!granted) {
            updateSettings({ notificationsEnabled: false });
          }
        });
      } else if (Notification.permission === 'denied') {
        updateSettings({ notificationsEnabled: false });
        alert('Lütfen tarayıcı ayarlarından bildirimlere izin verin.');
      }
    }
  }, [settings.notificationsEnabled, updateSettings]);

  // Main check loop
  useEffect(() => {
    if (!settings.notificationsEnabled || Notification.permission !== 'granted') return;

    const checkNotifications = () => {
      const now = new Date();
      const timeStr = format(now, 'HH:mm');
      const todayStr = format(now, 'yyyy-MM-dd');

      // Only check once per minute
      if (lastCheckedRef.current === timeStr) return;
      lastCheckedRef.current = timeStr;

      // 1. Check Medications
      medications.forEach(med => {
        med.times.forEach(time => {
          const notificationId = `med_${med.id}_${time}_${todayStr}`;
          if (time === timeStr && !sentNotificationsRef.current.has(notificationId)) {
            sendNotification(`İlaç Vakti: ${med.name}`, {
              body: `${med.dosage} almanın tam zamanı.`,
              tag: notificationId
            });
            markAsSent(notificationId);
          }
        });
      });

      // 2. Check Tasks (Due Today)
      tasks.forEach(task => {
        const notificationId = `task_${task.id}_${todayStr}`;
        if (!task.completed && isSameDay(parseISO(task.dueDate), now)) {
          // Notify at 09:00 for daily tasks if not already notified
          if (timeStr === '09:00' && !sentNotificationsRef.current.has(notificationId)) {
            sendNotification(`Günün Görevi: ${task.title}`, {
              body: 'Bugün tamamlanması gereken bir görevin var.',
              tag: notificationId
            });
            markAsSent(notificationId);
          }
        }
      });

      // 3. Check Important Dates
      importantDates.forEach(date => {
        const notificationId = `date_${date.id}_${todayStr}`;
        if (isSameDay(parseISO(date.date), now) && !sentNotificationsRef.current.has(notificationId)) {
          if (timeStr === '10:00') {
             const typeLabel = date.type === 'birthday' ? 'Bugün bir doğum günü!' : 'Bugün özel bir gün!';
             sendNotification(date.name, {
               body: typeLabel,
               tag: notificationId
             });
             markAsSent(notificationId);
          }
        }
      });

      // 4. Check Smart Reminders
      reminders.forEach(rem => {
        const notificationId = `rem_${rem.id}_${todayStr}`;
        if (!rem.completed && rem.triggerType === 'time' && rem.time === timeStr) {
          if (!sentNotificationsRef.current.has(notificationId)) {
            sendNotification('Hatırlatıcı', {
              body: rem.title,
              tag: notificationId
            });
            markAsSent(notificationId);
          }
        }
      });
    };

    const interval = setInterval(checkNotifications, 10000); // Check every 10 seconds
    checkNotifications(); // Initial check

    return () => clearInterval(interval);
  }, [settings.notificationsEnabled, medications, tasks, importantDates]);

  return { requestPermission };
};
