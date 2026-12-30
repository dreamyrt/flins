// 🎄 Festive mode — ізольований святковий перемикач (Фаза 10, v0.3.2).
// Активує клас html.festive → CSS-змінні палітри + стилі прикрас (index.css).
// Видалення цього модуля не зачіпає основний код.

import { useSyncExternalStore } from 'react';
import { dbService } from '../dbService';

export type FestivePref = 'auto' | 'on' | 'off';

let pref: FestivePref = 'auto';
let active = false;
let starClicks = 0;
const listeners = new Set<() => void>();

// Святковий сезон: 1 грудня – 14 січня
function inSeason(d = new Date()): boolean {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 14);
}

function notify() {
  listeners.forEach((l) => l());
}

function recompute() {
  active = pref === 'on' || (pref === 'auto' && inSeason());
  document.documentElement.classList.toggle('festive', active);
}

// Викликається один раз при старті App (разом із завантаженням setting-ів)
export function initFestive() {
  dbService
    .loadSetting<FestivePref>('festive', 'auto')
    .then((p) => {
      pref = p;
    })
    .catch(() => {})
    .finally(() => {
      recompute();
      notify();
    });
}

export function setFestivePref(next: FestivePref) {
  pref = next;
  recompute();
  notify();
  dbService.saveSetting('festive', next);
}

export function cycleFestivePref() {
  setFestivePref(pref === 'auto' ? 'on' : pref === 'on' ? 'off' : 'auto');
}

export function getFestivePref(): FestivePref {
  return pref;
}

export function isFestiveActive(): boolean {
  return active;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useFestivePref(): FestivePref {
  return useSyncExternalStore(
    subscribe,
    () => pref,
    () => pref
  );
}

export function useFestiveActive(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => active,
    () => active
  );
}

// Пасхалка: на кожну 12-ту клік по зірці/сніжинці — привітання + конфетті
export function registerStarClick(): boolean {
  starClicks += 1;
  if (starClicks >= 12) {
    starClicks = 0;
    return true;
  }
  return false;
}
