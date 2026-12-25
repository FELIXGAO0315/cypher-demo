const paths = {
  panel: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 4v16"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  bookmark: '<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4Z"/>',
  chat: '<path d="M21 11.5a9 8.5 0 0 1-13 7.6L3 21l1.4-5a9 8.5 0 1 1 16.6-4.5Z"/>',
  mouse: '<rect x="5.5" y="2" width="13" height="20" rx="6.5"/><path d="M12 6v4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  switch: '<path d="m8 9 4-4 4 4m0 6-4 4-4-4"/>',
  settings: '<path d="m9 4 1-2h4l1 2 2 1 2.3-.2 2 3.4L20 10.5v3l1.3 2.3-2 3.4L17 19l-2 1-1 2h-4l-1-2-2-1-2.3.2-2-3.4L4 13.5v-3L2.7 8.2l2-3.4L7 5Z"/><circle cx="12" cy="12" r="3.5"/>',
  paperclip: '<path d="m20 11-8.5 8.5a6 6 0 1 1-8.4-8.6l8.4-8.2a4 4 0 0 1 5.7 5.6l-8.4 8.3a2 2 0 0 1-2.8-2.8L14 6"/>',
  arrow: '<path d="M12 20V4m-7 7 7-7 7 7" stroke-width="2.1"/>',
  book: '<path d="M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1Zm0 0v14"/>',
  bulb: '<path d="M9 17c0-3-4-3.8-4-8a7 7 0 1 1 14 0c0 4.2-4 5-4 8ZM10 21h4"/>',
  proof: '<path d="M12 3 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6"/>',
  paper: '<path d="M13 3H5v18h14V9Zm0 0v6h6M9 13h6m-6 4h4"/>',
  maths: '<path d="M19 7V4H5l8 8-8 8h14v-3" stroke-width="2"/>',
  finance: '<path d="M3 18 10 11l4 4 7-9m-6 0h6v6"/>',
  economics: '<path d="M4 20v-6h3v6Zm6.5 0V9h3v11Zm6.5 0V4h3v16Z"/>',
  law: '<path d="M12 3v17m-5 0h10M3 7l9-2 9 2M5 7l-3 8q3 3 6 0Zm14 0-3 8q3 3 6 0Z"/>',
  more: '<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="3"/>',
  x: '<path d="M6 6l12 12M6 18 18 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
};

export const $ = selector => document.querySelector(selector);
export function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}
export function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function button(label, action, glyph, cls) {
  const b = el('button', '', cls);
  b.type = 'button';
  if (glyph) b.innerHTML = icon(glyph);
  b.append(el('span', label));
  b.onclick = action;
  return b;
}
export function close() { $('#dialog').close(); }
export function dialog(title, ...items) {
  $('#dialog-title').textContent = title;
  $('#dialog-body').replaceChildren(...items);
  $('#dialog').showModal();
}
let timer;
export function notify(message) {
  $('#notice').textContent = message;
  $('#notice').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => $('#notice').hidden = true, 3500);
}
for (const item of document.querySelectorAll('[data-icon]')) item.innerHTML = icon(item.dataset.icon);
$('#close').onclick = close;
$('#dialog').onclick = e => {
  if (e.target !== $('#dialog')) return;
  const r = e.target.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
};
