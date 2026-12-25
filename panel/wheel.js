import { $, el, icon, button, dialog, close } from '../shared/ui.js';

export function mountWheel(subjects, change) {
  const wheel = $('#wheel');
  const dial = el('div', '', 'dial');
  const track = el('div', '', 'track');
  wheel.append(dial, track);
  let current = 0;
  // Keep an unwrapped position so going from Law to Mathematics turns one notch.
  let position = 0;
  const degrees = 32;
  const slots = new Map();
  const at = index => subjects[(index % subjects.length + subjects.length) % subjects.length];
  function picker() {
    dialog('切换学科', ...subjects.map((s, i) => {
      const option = button(s.name + ' · ' + s.label, () => { close(); change(s); }, s.id);
      if (i === current) {
        option.className = 'active';
        option.insertAdjacentHTML('beforeend', icon('check'));
      }
      return option;
    }));
  }
  $('#subject').onclick = picker;
  const step = direction => change(at(position + direction));
  let last = -Infinity;
  wheel.onwheel = event => {
    event.preventDefault();
    if (event.timeStamp - last < 200 || !event.deltaY) return;
    last = event.timeStamp;
    step(Math.sign(event.deltaY));
  };
  wheel.onkeydown = event => {
    if (['ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      step(event.key === 'ArrowDown' ? 1 : -1);
      wheel.focus();
    }
  };
  let touchY;
  wheel.ontouchstart = event => touchY = event.touches[0].clientY;
  wheel.ontouchend = event => {
    const delta = touchY - event.changedTouches[0].clientY;
    if (Math.abs(delta) > 24) {
      event.preventDefault();
      step(Math.sign(delta));
    }
  };
  return subject => {
    const next = subjects.indexOf(subject);
    if (slots.size && next === current) return;
    let delta = next - current;
    if (delta > subjects.length / 2) delta -= subjects.length;
    if (delta < -subjects.length / 2) delta += subjects.length;
    position += delta;
    current = next;
    dial.style.transform = 'translateY(-50%) rotate(' + (-position * degrees) + 'deg)';
    $('#subject').innerHTML = icon(subject.id) + subject.name + icon('down');
    // Keep the next labels just outside the arc so they rotate in from either side.
    for (const [index, option] of slots) {
      if (Math.abs(index - position) > 3) {
        option.remove();
        slots.delete(index);
      }
    }
    let previous;
    for (let d = -3; d <= 3; d++) {
      const index = position + d;
      let option = slots.get(index);
      if (!option) {
        const s = at(index);
        option = button(s.name, () => index === position ? picker() : change(s), s.id);
        option.insertAdjacentHTML('beforeend', icon('switch'));
        track.insertBefore(option, previous ? previous.nextSibling : track.firstChild);
        slots.set(index, option);
      }
      previous = option;
      option.style.setProperty('--angle', d * degrees + 'deg');
      option.inert = Math.abs(d) > 1;
      option.classList.toggle('active', d === 0);
      option.setAttribute('aria-current', String(!d));
    }
  };
}
