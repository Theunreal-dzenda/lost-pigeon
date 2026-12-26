// Lost Pigeon – web studia. Hry jsou v games.js, každá má složku v games/.
const SHOWREEL = 'video/showreel.mp4';   // ukázka z her nad názvem studia
// Google Formulář, do kterého chodí feedback (viz README). Prázdné url = feedback se na webu nezobrazí.
const FEEDBACK_FORM = { url: '', field: '' };
const FEEDBACK_KEY = 'lp_feedback';

const app = document.getElementById('app');
const PIGEON = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 24c4-1 7-4 9-8 2-5 6-8 11-8 3 0 5 2 6 4l4 1-4 2c0 6-4 11-10 13l-6 2 2-4c-5 1-9 0-12-2z" fill="#16141d"/></svg>';
let GAMES = [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// video v úvodu: když soubor chybí, zůstane tmavé pozadí
(function () {
  const v = document.getElementById('reel');
  v.addEventListener('loadeddata', () => { document.getElementById('heroFallback').style.display = 'none'; });
  v.addEventListener('error', () => { v.style.display = 'none'; });
  v.src = SHOWREEL;
})();

// neodeslaný feedback čeká v prohlížeči hráče a odešle se při další návštěvě
function waiting() { try { return JSON.parse(localStorage.getItem(FEEDBACK_KEY)) || []; } catch (e) { return []; } }
function setWaiting(list) { try { localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

async function sendFeedback(item) {
  if (!FEEDBACK_FORM.url) throw new Error('formulář není nastavený');
  const title = GAMES.find(g => g.id === item.game)?.title || item.game;
  const message = [`Hra: ${title}`, item.stars && `Hvězdy: ${item.stars}/5`, item.name && `Jméno: ${item.name}`, item.text].filter(Boolean).join('\n');
  const data = new URLSearchParams({ [FEEDBACK_FORM.field]: message });
  // Google neposílá čitelnou odpověď (no-cors), chybu poznáme jen při výpadku spojení
  await fetch(FEEDBACK_FORM.url, { method: 'POST', mode: 'no-cors', body: data });
}

async function flushFeedback() {
  if (!FEEDBACK_FORM.url) return;
  let list = waiting();
  while (list.length) {
    try { await sendFeedback(list[0]); } catch (e) { return; }
    list = waiting().slice(1); setWaiting(list);
  }
}

async function load() {
  GAMES = window.GAMES || [];
  if (!GAMES.length) { app.innerHTML = '<p class="empty">Nepodařilo se načíst hry (chybí games.js).</p>'; return; }
  route();
  flushFeedback();
}

function home() {
  document.title = 'Lost Pigeon';
  app.innerHTML = `<div id="hry"></div><h2>Hry</h2><p class="sub">Kliknutím na hru otevřete její stránku.</p><div class="grid">` +
    GAMES.map(g => `
      <a class="card" href="#hra-${encodeURIComponent(g.id)}">
        <div class="thumb" ${g.cover ? `style="background-image:url('${esc(g.cover)}')"` : ''}>${g.cover ? '' : PIGEON}</div>
        <div class="body"><h3>${esc(g.title)}</h3><p>${esc(g.short)}</p>
        <div class="chips">${(g.tags || []).map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div></div>
      </a>`).join('') + '</div>';
}

function game(id) {
  const g = GAMES.find(x => x.id === id);
  if (!g) { app.innerHTML = '<p class="empty">Hra nenalezena.</p><a class="back" href="#">← Zpět</a>'; return; }
  document.title = g.title + ' – Lost Pigeon';
  const ready = !!g.path;
  app.innerHTML = `
    <a class="back" href="#">← Všechny hry</a>
    <h2>${esc(g.title)}</h2>
    <p class="sub">${esc(g.short)}</p>
    <div class="detail">
    <div class="stage" id="stage">
      ${g.cover ? `<img class="cover" src="${esc(g.cover)}" alt="${esc(g.title)}">` : '<div class="cover"></div>'}
      <div class="over"><button class="play" id="play" ${ready ? '' : 'disabled'}>${ready ? 'Hrát' : 'Brzy'}</button></div>
    </div>
    <div class="bar" id="bar" style="display:none">
      <button class="sec" id="fs">⛶ Celá obrazovka</button>
      <button class="sec" id="rl">Restartovat</button>
    </div>
    <div class="info">
      ${ready && matchMedia('(pointer:coarse)').matches ? '<p><b>Na telefonu:</b> hra se ovládá klávesnicí a myší, zahraj si ji radši na počítači.</p>' : ''}
      ${g.controls ? `<p><b>Ovládání:</b> ${esc(g.controls)}</p>` : ''}
      ${g.description ? `<p>${esc(g.description)}</p>` : ''}
    </div>
    ${FEEDBACK_FORM.url ? `<section class="feedback">
      <h2>Feedback</h2>
      <p class="sub">Co se vám líbilo a co ne? Pomůže to další verzi.</p>
      <div class="stars" id="stars">${[1,2,3,4,5].map(n => `<button data-n="${n}" aria-label="${n}">★</button>`).join('')}</div>
      <input id="fbName" placeholder="Jméno (nepovinné)">
      <textarea id="fbText" placeholder="Váš názor…"></textarea>
      <button class="send" id="fbSend">Odeslat</button>
      <p class="note" id="fbNote"></p>
    </section>` : ''}
    </div>`;

  const stage = document.getElementById('stage');
  document.getElementById('play').onclick = () => {
    stage.innerHTML = `<iframe id="frame" src="${esc(g.path)}" allow="fullscreen; autoplay; gamepad" allowfullscreen></iframe>
      <button class="exit" id="exit" aria-label="Zavřít celou obrazovku">✕</button>
      <div class="over resume"><button class="play" id="resume">Pokračovat</button></div>`;
    document.getElementById('bar').style.display = 'flex';
    const f = document.getElementById('frame');
    f.onload = () => f.focus();
    // iPhone neumí celou obrazovku pro hru, proto se tam okno hry roztáhne přes stránku
    const full = on => { stage.classList.toggle('full', on); document.body.classList.toggle('noscroll', on); };
    const phone = matchMedia('(pointer:coarse)').matches;
    document.getElementById('exit').onclick = () => { full(false); stage.classList.toggle('left', phone); };
    document.getElementById('resume').onclick = () => { stage.classList.remove('left'); full(true); f.focus(); };
    const open = () => {
      stage.classList.remove('left');
      f.focus();
      const request = stage.requestFullscreen || stage.webkitRequestFullscreen;
      if (!request) return full(true);
      Promise.resolve(request.call(stage)).catch(() => full(true));
    };
    document.getElementById('fs').onclick = open;
    // požádá prohlížeč, aby uložený postup sám nemazal
    navigator.storage?.persist?.().catch(() => {});
    document.getElementById('rl').onclick = () => { f.src = f.src; };
    open(); // hra se rovnou spustí přes celou obrazovku (Esc ji vrátí zpět)
  };

  if (!FEEDBACK_FORM.url) return; // bez formuláře se feedback nezobrazuje
  let stars = 0;
  document.getElementById('stars').onclick = e => {
    const n = +e.target.dataset.n; if (!n) return; stars = n;
    [...document.querySelectorAll('#stars button')].forEach((b, i) => b.classList.toggle('on', i < n));
  };
  document.getElementById('fbSend').onclick = async () => {
    const text = document.getElementById('fbText').value.trim();
    const note = document.getElementById('fbNote');
    if (!text && !stars) { note.textContent = 'Napište alespoň pár slov nebo dejte hvězdičky.'; return; }
    const item = { game: g.id, stars, name: document.getElementById('fbName').value.trim(), text, date: new Date().toISOString() };
    const button = document.getElementById('fbSend');
    button.disabled = true;
    try {
      await sendFeedback(item);
      note.innerHTML = '<span class="ok">Děkujeme, feedback byl odeslán.</span>';
    } catch (e) {
      const saved = setWaiting([...waiting(), item]);
      note.textContent = saved
        ? 'Teď se to nepodařilo odeslat. Zpráva zůstala v tomto prohlížeči a odešle se při další návštěvě.'
        : 'Odeslání se nepodařilo, zkuste to prosím později.';
      if (!saved) return;
    } finally { button.disabled = false; }
    document.getElementById('fbText').value = '';
  };
}

function route() {
  document.body.classList.remove('noscroll');
  const m = location.hash.match(/^#hra-(.+)$/);
  m ? game(decodeURIComponent(m[1])) : home();
  if (m) window.scrollTo({ top: document.getElementById('app').offsetTop - 70 });
}
window.addEventListener('hashchange', route);
load();
