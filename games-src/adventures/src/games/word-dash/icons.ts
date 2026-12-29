/**
 * Small line icons for Word Dash's screens (inline SVG, no emoji). Each uses
 * `currentColor`, so it takes the text color around it.
 */

const svg = (body: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS: Record<string, string> = {
  jump: svg('<path d="M4 19c3-9 13-9 16 0"/><path d="M17 12l3 7-7-1"/>'),
  dive: svg('<path d="M4 16l9-4 7 1"/><circle cx="18" cy="8" r="2.2"/><path d="M4 20h16"/>'),
  speaker: svg('<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>'),
  star: svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  again: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>'),
  flag: svg('<path d="M6 21V4"/><path d="M6 4h11l-2.5 4L17 12H6"/>'),
  pause: svg('<path d="M9 6v12M15 6v12"/>'),
  play: svg('<path d="M8 5l11 7-11 7z"/>'),
  door: svg('<rect x="6" y="3.5" width="12" height="17" rx="1.5"/><circle cx="14.5" cy="12.5" r="1"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>'),
  home: svg('<path d="M4 11.5L12 4l8 7.5"/><path d="M6.5 10v9.5h11V10"/><path d="M10 19.5v-5h4v5"/>'),
  suit: svg('<path d="M8 4l4 3 4-3 4 3-2 4h-2v9H8v-9H6L4 7z"/>'),
  moon: svg('<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/><path d="M17 4v3M15.5 5.5h3"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'),
};

export function iconEl(name: string): Element {
  const wrap = document.createElement('span');
  wrap.innerHTML = ICONS[name] ?? '';
  return wrap.firstElementChild!;
}
