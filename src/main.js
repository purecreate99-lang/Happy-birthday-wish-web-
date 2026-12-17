import './style.css';
const E = import.meta.env;
const $ = (s) => document.querySelector(s);
const app = $('#app');
const name = E.VITE_FRIEND_NAME || 'Dost';
const split = (s, n) => (s || '').split('|').map((x) => x.trim());
const nl = (s) => (s || '').replace(/\\n/g, '\n');

/* ---------- confetti ---------- */
const cv = $('#fx'), cx = cv.getContext('2d');
let parts = [];
const fit = () => { cv.width = innerWidth; cv.height = innerHeight; };
fit(); addEventListener('resize', fit);
function confetti(n = 120, x = innerWidth / 2, y = innerHeight / 3) {
  const cols = ['#ff4f9a', '#ffd166', '#7bdff2', '#b388ff', '#ff9e7a', '#8be28b'];
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 12, vy: Math.random() * -10 - 2, s: 4 + Math.random() * 6, c: cols[i % cols.length], r: Math.random() * 6, l: 140 + Math.random() * 60 });
  if (parts.length === n) tick();
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter((p) => p.l-- > 0);
  parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .28; p.vx *= .99; p.r += .15; cx.fillStyle = p.c; cx.globalAlpha = Math.min(1, p.l / 40); cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); cx.restore(); });
  if (parts.length) requestAnimationFrame(tick); else cx.clearRect(0, 0, cv.width, cv.height);
}

/* ---------- music ---------- */
const snd = $('#sound');
let audio = null;
if (E.VITE_MUSIC) {
  audio = new Audio(E.VITE_MUSIC); audio.loop = true; audio.volume = .6;
  audio.addEventListener('error', () => (snd.hidden = true));
  snd.hidden = false;
  snd.onclick = () => { if (audio.paused) { audio.play(); snd.textContent = '🔊'; } else { audio.pause(); snd.textContent = '🔇'; } };
  snd.textContent = '🔇';
}
const startMusic = () => { if (audio && audio.paused) { audio.play().then(() => (snd.textContent = '🔊')).catch(() => {}); } };

/* ---------- screen helper ---------- */
const back = $('#back');
let step = 0;
const screens = [intro, balloons, wish, reasons, letter, gift, finale];
function go(i) {
  step = Math.max(0, Math.min(i, screens.length - 1));
  app.innerHTML = ''; const el = document.createElement('section'); el.className = 'screen'; app.append(el);
  back.hidden = step === 0; screens[step](el);
}
back.onclick = () => go(step - 1);
const next = () => go(step + 1);
const html = (el, h) => (el.innerHTML = h);

/* ---------- 1 intro ---------- */
function intro(el) {
  html(el, `<h1>Happy Birthday,<br>${name} 💛</h1>
  <div class="hero">${photoOr('🎂')}</div>
  <p class="sub">${E.VITE_INTRO_MESSAGE || ''}</p>
  <div class="row"><button class="btn" id="yes">Yes</button><button class="btn ghost" id="no">No</button></div>`);
  const no = $('#no');
  const dodge = (e) => { e.preventDefault(); const r = el.getBoundingClientRect(); no.style.position = 'fixed'; no.style.left = Math.random() * (r.width - 110) + 'px'; no.style.top = 380 + Math.random() * (r.height - 460) + 'px'; no.style.zIndex = 5; };
  no.addEventListener('pointerenter', dodge); no.addEventListener('touchstart', dodge, { passive: false }); no.addEventListener('click', dodge);
  $('#yes').onclick = () => { startMusic(); confetti(); next(); };
  confetti(60);
}
function photoOr(emo) {
  return E.VITE_PHOTO ? `<img src="${E.VITE_PHOTO}" alt="">` : `<span class="emo">${emo}</span>`;
}

/* ---------- 2 balloons ---------- */
function balloons(el) {
  const words = split(E.VITE_BALLOON_WORDS).slice(0, 4);
  const cols = ['#8fd3ff', '#ff9ec7', '#9be8a8', '#c3a6ff'];
  const pos = [[8, 20], [60, 10], [14, 55], [62, 50]];
  html(el, `<small class="sub" style="color:#c06;font-style:italic">${name} &#39;s gentle reminder</small>
  <h2>${E.VITE_BALLOON_TITLE || 'Pop the Balloons'}</h2><p class="sub">${E.VITE_BALLOON_SUB || ''}</p>
  <div class="sky"></div><button class="btn" id="c" hidden>Continue</button>`);
  const sky = $('.sky'); let left = words.length; const out = [];
  words.forEach((w, i) => {
    const b = document.createElement('div'); b.className = 'balloon';
    b.style.cssText = `background:radial-gradient(circle at 30% 30%,#fff9,${cols[i]});left:${pos[i][0]}%;top:${pos[i][1]}%;animation-delay:${i * .4}s`;
    b.onclick = () => { const r = b.getBoundingClientRect(), s = sky.getBoundingClientRect(); confetti(25, r.left + 37, r.top + 40); b.remove(); out.push(w); left--; showWords(); if (!left) $('#c').hidden = false; };
    sky.append(b);
  });
  function showWords() {
    sky.querySelectorAll('.pop').forEach((x) => x.remove());
    const slots = [[8, 10], [55, 22], [12, 52], [52, 66]];
    out.forEach((w, i) => { const p = document.createElement('span'); p.className = 'pop'; p.textContent = w; p.style.left = slots[i][0] + '%'; p.style.top = slots[i][1] + '%'; sky.append(p); });
  }
  $('#c').onclick = next;
}

/* ---------- 3 wish ---------- */
function wish(el) {
  html(el, `<h2>Make a wish, ${name}... 💖</h2><p class="sub">${E.VITE_WISH_TEXT || ''}</p>
  <svg class="cake" id="cake" viewBox="0 0 220 230">
    <ellipse cx="110" cy="214" rx="90" ry="10" fill="#0002"/>
    <rect x="30" y="150" width="160" height="60" rx="14" fill="#f48fb1"/><rect x="30" y="150" width="160" height="14" rx="7" fill="#fff"/>
    <rect x="55" y="100" width="110" height="54" rx="12" fill="#ce93d8"/><rect x="55" y="100" width="110" height="12" rx="6" fill="#fff"/>
    <rect x="78" y="62" width="64" height="42" rx="10" fill="#ffab91"/><rect x="78" y="62" width="64" height="10" rx="5" fill="#fff"/>
    <rect x="106" y="36" width="8" height="28" rx="3" fill="#7bdff2"/>
    <g class="flame"><path d="M110 14c9 10 10 18 0 24-10-6-9-14 0-24z" fill="#ffb300"/><path d="M110 22c4 5 5 9 0 12-5-3-4-7 0-12z" fill="#fff59d"/></g>
    <g class="smoke" opacity=".6"><path d="M110 34c-6-8 6-12 0-22" stroke="#999" fill="none" stroke-width="3"/></g>
  </svg>
  <button class="btn" id="blow">Blow out the candle 🎂</button><button class="btn" id="c" hidden>Continue</button>`);
  $('#blow').onclick = () => { $('#cake').classList.add('out'); confetti(160); $('#blow').hidden = true; $('#c').hidden = false; };
  $('#c').onclick = next;
}

/* ---------- 4 reasons ---------- */
function reasons(el) {
  const list = [1, 2, 3, 4].map((i) => split(E['VITE_REASON_' + i])).filter((x) => x[0]);
  const icons = ['🤍', '✨', '😊', '⭐'];
  html(el, `<h2>${name}, who brings color to my world 🌷</h2><p class="sub">Each button is a reason why ${name} is so special to me</p>
  <div class="icons">${list.map((_, i) => `<button class="ic" data-i="${i}">${icons[i]}</button>`).join('')}</div>
  <div id="box"><p class="hint">✨ Tap the icons above to reveal why you matter ✨</p></div><div class="bouquet">💐</div><button class="btn" id="c" hidden style="margin-top:14px">Continue</button>`);
  const seen = new Set();
  el.querySelectorAll('.ic').forEach((b) => (b.onclick = () => {
    el.querySelectorAll('.ic').forEach((x) => x.classList.remove('on')); b.classList.add('on');
    const [t, m] = list[+b.dataset.i]; $('#box').innerHTML = `<div class="card"><b>${t}</b><p>${m}</p></div>`;
    confetti(18, b.getBoundingClientRect().left + 27, b.getBoundingClientRect().top);
    seen.add(b.dataset.i); if (seen.size === list.length) $('#c').hidden = false;
  }));
  $('#c').onclick = next;
}

/* ---------- 5 letter ---------- */
function letter(el) {
  html(el, `<h2>${E.VITE_LETTER_TITLE || 'A letter for you...'}</h2><div class="env" id="env"><i>💌</i></div><p class="hint" id="h">Tap to open</p>`);
  $('#env').onclick = () => {
    const text = nl(E.VITE_LETTER);
    html(el, `<h2>${E.VITE_LETTER_TITLE || 'A letter for you...'}</h2><div class="letter" id="l"></div><button class="btn" id="c" hidden>Continue</button>`);
    confetti(70);
    const l = $('#l'); let i = 0;
    const t = setInterval(() => { l.textContent = text.slice(0, ++i); l.scrollIntoView({ block: 'end' }); if (i >= text.length) { clearInterval(t); $('#c').hidden = false; } }, 28);
    l.onclick = () => { clearInterval(t); l.textContent = text; $('#c').hidden = false; };
    $('#c').onclick = () => { clearInterval(t); next(); };
  };
}

/* ---------- 6 gift ---------- */
function gift(el) {
  html(el, `<h2>One Last Thing... 🎁</h2><p class="sub">${E.VITE_GIFT_TEXT || ''}</p><div class="gift" id="g">🎁</div>`);
  $('#g').onclick = () => { confetti(200); setTimeout(next, 900); };
}

/* ---------- 7 finale ---------- */
function finale(el) {
  html(el, `<div class="hero" style="margin-top:6px">${photoOr('🧸💛🐻')}</div>
  <h2>${E.VITE_FINAL_TITLE || 'Lots of love for ' + name}</h2><div style="font-size:1.6rem;margin:6px">💛</div>
  <p class="final-msg">${E.VITE_FINAL_MESSAGE || ''}</p>
  <p class="sub" style="font-family:'Dancing Script';font-size:1.3rem;color:var(--pink)">— ${E.VITE_SENDER_NAME || ''}</p>
  <button class="btn ghost" id="r" style="margin-top:18px">↻ Replay</button>`);
  confetti(220); setTimeout(() => confetti(120), 900);
  $('#r').onclick = () => go(0);
}

go(0);
