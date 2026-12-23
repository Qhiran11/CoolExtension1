// High-Efficiency Clock, Indonesian Date & Contextual Greeting (Zero redundant DOM writes)

import { formatLocalDateISO } from './storage.js';

export function createClockController(getSettings, onDateChange) {
  const clockEl = document.getElementById('clockTime');
  const dateEl = document.getElementById('clockDate');
  const heroHeader = document.getElementById('heroHeader');
  const greetingEl = document.getElementById('greetingText');

  let lastDateIso = formatLocalDateISO();
  let lastClockStr = '';
  let lastDateStr = '';
  let lastGreetingStr = '';

  function getGreetingPrefix(hour) {
    if (hour >= 4 && hour < 11) return 'Selamat Pagi';
    if (hour >= 11 && hour < 15) return 'Selamat Siang';
    if (hour >= 15 && hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  }

  function render() {
    const now = new Date();
    const settings = getSettings();

    let h = now.getHours();
    let suffix = '';
    if (!settings.use24Hour) {
      suffix = h >= 12 ? ' PM' : ' AM';
      h = h % 12 || 12;
    }

    const hh = String(h).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const clockStr = settings.showSeconds ? `${hh}:${mm}:${ss}${suffix}` : `${hh}:${mm}${suffix}`;

    if (clockStr !== lastClockStr) {
      clockEl.textContent = clockStr;
      lastClockStr = clockStr;
    }

    const currentDateIso = formatLocalDateISO(now);
    const dateStr = now.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    if (dateStr !== lastDateStr) {
      dateEl.textContent = dateStr;
      lastDateStr = dateStr;
    }

    const baseGreeting = getGreetingPrefix(now.getHours());
    const userName = (settings.userName || '').trim();
    const greetingStr = userName ? `${baseGreeting}, ${userName}` : baseGreeting;
    if (greetingStr !== lastGreetingStr) {
      greetingEl.textContent = greetingStr;
      lastGreetingStr = greetingStr;
    }

    heroHeader.hidden = settings.showGreeting === false;

    if (currentDateIso !== lastDateIso) {
      lastDateIso = currentDateIso;
      onDateChange?.(currentDateIso);
    }
  }

  render();
  const timerId = window.setInterval(render, 1000);

  return {
    applySettings: render,
    destroy: () => clearInterval(timerId)
  };
}
