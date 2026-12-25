// Project a ruled ribbon around a figure eight. One section supplies an entire
// column of the mesh, so all the gold strands share the same moving frame.
const canvas = document.querySelector('#art');
const ctx = canvas.getContext('2d');
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const width = 720;
const height = 260;
const columns = 300;
const sections = Array.from({length:columns}, () => ({}));

function section(out, t, time) {
  const c = cos(t);
  const s = sin(t);
  const twist = 2*t + .65 + .38*sin(.33*time)*cos(t - .23*time);
  const radius = 55*cos(twist);
  const tilt = .055*sin(.27*time);
  out.x = 150*c + 15*sin(2*t);
  out.y = 51*sin(2*t) - 22*c + 150*s*tilt;
  out.dx = radius*c + 19*s;
  out.dy = 49*sin(twist) + radius*s*tilt;
  out.bend = 14*c;
}

let seed = 521;
function random() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}

// Paint the stationary dust once. A separate layer keeps the moving strands crisp.
const backdrop = document.createElement('canvas');
backdrop.width = canvas.width = width * 2;
backdrop.height = canvas.height = height * 2;
const sky = backdrop.getContext('2d');
for (const layer of [sky, ctx]) layer.setTransform(2, 0, 0, 2, width, height);
const glow = sky.createRadialGradient(0,0,0,0,0,270);
glow.addColorStop(0,'#b57a221c');
glow.addColorStop(1,'#b57a2200');
sky.fillStyle = glow;
sky.fillRect(-width/2,-height/2,width,height);
const sample = {};
for (let i = 0; i < 2150; i++) {
  section(sample, random()*tau, 0);
  const u = (random()-.5)*2.7;
  const spread = random()**2;
  const x = sample.x + u*sample.dx + (random()-.5)*360*spread;
  const y = sample.y + u*sample.dy + u*u*sample.bend + (random()-.5)*175*spread;
  const r = .15 + random()**4*1.05;
  sky.fillStyle = 'rgba(238,193,105,' + (.08+random()*.68) + ')';
  sky.beginPath();
  sky.arc(x, y, r, 0, tau);
  sky.fill();
}

const sparks = Array.from({length:24}, () => ({
  phase:random()*tau, u:random()*2-1, radius:.6+random()*.9, speed:.16+random()*.19
}));

function draw(time) {
  ctx.globalCompositeOperation = 'copy';
  ctx.drawImage(backdrop, -width/2, -height/2, width, height);
  ctx.globalCompositeOperation = 'lighter';

  // Advance by whole grid spacings at the wrap, avoiding a jump at the seam.
  const offset = (time * 4) % 2;
  for (let i = 0; i < columns; i++) {
    section(sections[i], tau*(i + offset)/columns, time);
  }
  for (let j = 0; j <= 64; j++) {
    const u = j/32-1;
    ctx.beginPath();
    for (const p of sections) {
      ctx.lineTo(p.x + u*p.dx, p.y + u*p.dy + u*u*p.bend);
    }
    ctx.closePath();
    ctx.strokeStyle = j%8 === 0 ? '#d5a74fb0' : '#ba8c444c';
    ctx.lineWidth = j%8 === 0 ? .85 : .67;
    ctx.stroke();
  }

  // The transverse section is quadratic in u, so one Bezier spans both edges.
  ctx.lineWidth = .48;
  ctx.strokeStyle = '#f4c27155';
  ctx.beginPath();
  for (let i = 0; i < columns; i += 2) {
    const {x,y,dx,dy,bend} = sections[i];
    ctx.moveTo(x-dx, y-dy+bend);
    ctx.quadraticCurveTo(x, y-bend, x+dx, y+dy+bend);
  }
  ctx.stroke();

  for (const {phase,u,radius,speed} of sparks) {
    const t = phase + time*speed;
    section(sample, t, time);
    const x = sample.x + u*sample.dx;
    const y = sample.y + u*sample.dy + u*u*sample.bend;
    ctx.globalAlpha = .7 + .3*sin(phase + time*1.4);
    const halo = ctx.createRadialGradient(x,y,0,x,y,radius*8);
    halo.addColorStop(0,'#ffca5db0');
    halo.addColorStop(1,'#ffb53300');
    ctx.fillStyle = halo;
    ctx.fillRect(x-13, y-13, 26, 26);
    ctx.fillStyle = '#ffde8a';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const frameInterval = 1000 / 30;
let visible = false;
let frameId;
let lastTime;
let elapsed = 0;

function tick(now) {
  const dt = now - lastTime;
  if (dt >= frameInterval - 1) {
    elapsed += Math.min(dt, 100) / 1000;
    lastTime = now;
    draw(elapsed);
  }
  frameId = requestAnimationFrame(tick);
}

function syncMotion() {
  cancelAnimationFrame(frameId);
  if (visible && !document.hidden && !reduced.matches) {
    lastTime = performance.now();
    frameId = requestAnimationFrame(tick);
  }
}

draw(0);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting && entry.intersectionRatio > 0;
  syncMotion();
}).observe(canvas);
document.addEventListener('visibilitychange', syncMotion);
reduced.addEventListener('change', syncMotion);
