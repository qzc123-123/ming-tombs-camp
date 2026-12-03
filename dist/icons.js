const icons = {
  cursor:'<path d="m5 3 14.8 10.2-7.2 1.2-3.4 6.4z"/>',
  smile:'<circle cx="12" cy="12" r="8.5"/><path d="M8.3 14.1q3.7 4.8 7.4 0m-7-5h.2m6.3 0h.2"/>',
  bag:'<path d="M5 9h14l1.2 10a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2zM8 9V7a4 4 0 0 1 8 0v2m-9 4q5 4 10 0"/>',
  guide:'<path d="M3 4q5-1 9 2 4-3 9-2v14q-5-1-9 2-4-3-9-2zm9 2v14"/>',
  map:'<path d="m2.5 5.8 6-3 7 3 6-3v15.4l-6 3-7-3-6 3zm6-3v15.4m7-12.4v15.4"/>',
  sound:'<path d="m3 9 4 0 6-5v16l-6-5H3zM16.5 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  mute:'<path d="m3 9 4 0 6-5v16l-6-5H3zm13.5.2 5 5m0-5-5 5"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2.5-3 5m0 2.5v.2"/>',
  stamp:'<path d="M5 16h14l1.5 4H3.5zM8 16c0-3 3-4 2-7-3-6 7-6 4 0-1 3 2 4 2 7"/>',
  pin:'<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  door:'<path d="M4 20h16M6 20V8l6-4 6 4v12M10 20v-8h4v8"/>',
  cup:'<path d="M4 9h13v5a6.5 6.5 0 0 1-13 0zm13 1h2a3 3 0 0 1-2 6M4 21h14M8 6V3m5 3V3"/>',
  leaf:'<path d="M20 3c1 10-3 17-12 15C2 13 8 5 20 3ZM4 21l11-12"/>',
  music:'<path d="M10 18V6l10-3v12M10 9l10-3"/><ellipse cx="7" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
  fish:'<path d="M3 12q7-10 14-1l5-3v8l-5-3Q9 22 3 12zm4-.6h.4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  item:'<path d="m12 2 8 6-3 10-5 4-5-4L4 8zm0 4v12m-5-8 5 3 5-3"/>',
  bell:'<path d="M6 15c2-2 0-10 6-10s4 8 6 10l2 2H4zm4 5q2 2 4 0M12 3V2"/>',
  chevron:'<path d="m7 14 5-5 5 5"/>', check:'<path d="m5 12 5 5L20 6"/>'
};
function icon(id,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(icons[id]||icons.pin)+'</svg>'}
