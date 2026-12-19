// Иконка кондиционера — собственная inline-SVG (без внешних источников,
// поэтому не зависит от сторонних сайтов и не может «отвалиться»)
function acUnitIconMarkup(accentColor, index) {
  return `
    <svg viewBox="0 0 320 180" style="color:${accentColor}" role="img" aria-label="Иконка кондиционера">
      <defs>
        <linearGradient id="bodyGradient-${index}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#e9edf0"/>
        </linearGradient>
      </defs>
      <rect x="20" y="40" width="280" height="70" rx="18" fill="url(#bodyGradient-${index})" stroke="#d4dadf" stroke-width="2"/>
      <circle cx="270" cy="60" r="5" fill="currentColor" opacity="0.85"/>
      <rect x="40" y="58" width="56" height="20" rx="4" fill="#1c1c1c"/>
      <text x="68" y="73" font-family="monospace" font-size="12" fill="currentColor" text-anchor="middle">22°C</text>
      <g stroke="#c7ced4" stroke-width="2" stroke-linecap="round">
        <line x1="120" y1="56" x2="280" y2="56"/>
        <line x1="120" y1="66" x2="280" y2="66"/>
        <line x1="120" y1="76" x2="280" y2="76"/>
        <line x1="120" y1="86" x2="280" y2="86"/>
        <line x1="120" y1="96" x2="280" y2="96"/>
      </g>
      <rect x="20" y="110" width="280" height="14" rx="6" fill="#dfe4e8"/>
      <g stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5">
        <line x1="90" y1="130" x2="80" y2="160"/>
        <line x1="160" y1="130" x2="160" y2="165"/>
        <line x1="230" y1="130" x2="240" y2="160"/>
      </g>
    </svg>
  `;
}

// Значок режима на табло — inline-SVG вместо иконки из внешнего шрифта.
// У символов Font Awesome «плывущая» вертикальная метрика (у разных
// иконок разный визуальный центр внутри своего квадрата), из-за чего
// рядом с текстом температуры они садятся то выше, то ниже базовой
// линии. SVG с собственным viewBox центрируется предсказуемо через CSS
// (width/height: 1em, display: block) независимо от символа.
function modeIconSvg(kind) {
  if (kind === 'warm') {
    return `
      <svg class="status-display__icon-svg" viewBox="0 0 24 24" role="img" aria-label="Обогрев">
        <path fill="currentColor" d="M12.5 2.3c.6 2.4-1.6 3.6-1.6 6.1a2.6 2.6 0 0 0 5.2 0c0-.9-.3-1.5-.7-2 .7 2.3-.8 3.1-1.6 3.1a1.6 1.6 0 0 1-1.6-1.7c0-1.5.9-1.9.9-3.3-1.7.9-3.4 3.3-3.4 5.9a5.3 5.3 0 1 0 10.6 0c0-4.3-3.4-5.1-3.4-8.1-1.4.3-2.8 1.3-3.4 0z"/>
      </svg>
    `;
  }
  if (kind === 'off') {
    return `
      <svg class="status-display__icon-svg" viewBox="0 0 24 24" role="img" aria-label="Выключено">
        <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 3v7"/>
        <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6.8 5.6a8 8 0 1 0 10.4 0"/>
      </svg>
    `;
  }
  return `
    <svg class="status-display__icon-svg" viewBox="0 0 24 24" role="img" aria-label="Охлаждение">
      <g stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <line x1="12" y1="2.5" x2="12" y2="21.5"/>
        <line x1="4.4" y1="6.75" x2="19.6" y2="17.25"/>
        <line x1="4.4" y1="17.25" x2="19.6" y2="6.75"/>
      </g>
    </svg>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const grid = document.getElementById('productsGrid');

  // Модели каталога — иконка рисуется локальным inline-SVG, без хотлинков на сторонние сайты
  const products = [
    { name: "Daikin Emura Premium", accent: "#00bcd4", price: "от 124 900 ₽" },
    { name: "Mitsubishi Electric LN", accent: "#2196f3", price: "от 149 900 ₽" },
    { name: "LG ARTCOOL Mirror", accent: "#9c27b0", price: "от 83 000 ₽" },
    { name: "Panasonic Etherea", accent: "#4caf50", price: "от 96 500 ₽" },
    { name: "Samsung WindFree Elite", accent: "#3f51b5", price: "от 72 000 ₽" },
    { name: "Toshiba Haori (Fabric)", accent: "#ff7043", price: "от 110 000 ₽" }
  ];

  products.forEach((p, index) => {
    const card = document.createElement('div');
    card.className = 'product';
    card.innerHTML = `
      <div class="product-icon">${acUnitIconMarkup(p.accent, index)}</div>
      <div class="info">
        <h3>${p.name}</h3>
        <p class="price">${p.price}</p>
        <p style="font-size:0.9rem; color: #666; margin-bottom: 15px;">Премиальная инверторная система</p>
        <a href="#contacts" class="btn">Контакты (демо)</a>
      </div>
    `;
    grid.appendChild(card);
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // =========================================================
  // ТЕРМОСТАТ: питание и температура — отдельные друг от друга.
  // Режим (холод/тепло) — следствие заданной температуры
  // относительно «комнатной», а не отдельный переключатель.
  // =========================================================
  const ROOM_TEMP = 22;
  const MIN_TEMP = 16;
  const MAX_TEMP = 30;
  const MAX_DIFF = Math.max(ROOM_TEMP - MIN_TEMP, MAX_TEMP - ROOM_TEMP); // 8
  const TEMP_STORAGE_KEY = 'frostair-target-temp';
  const POWER_STORAGE_KEY = 'frostair-power';

  const state = { isOn: true, target: 18 };

  // Восстанавливаем сохранённые значения между визитами
  try {
    const savedTemp = parseInt(localStorage.getItem(TEMP_STORAGE_KEY), 10);
    if (!Number.isNaN(savedTemp) && savedTemp >= MIN_TEMP && savedTemp <= MAX_TEMP) {
      state.target = savedTemp;
    }
    const savedPower = localStorage.getItem(POWER_STORAGE_KEY);
    if (savedPower === 'on' || savedPower === 'off') {
      state.isOn = savedPower === 'on';
    }
  } catch (e) { /* localStorage недоступен — не критично для демо */ }

  function persist() {
    try {
      localStorage.setItem(TEMP_STORAGE_KEY, String(state.target));
      localStorage.setItem(POWER_STORAGE_KEY, state.isOn ? 'on' : 'off');
    } catch (e) { /* localStorage недоступен — не критично для демо */ }
  }

  function clampTemp(value) { return Math.min(MAX_TEMP, Math.max(MIN_TEMP, value)); }
  function modeFromTemp(temp) { return temp < ROOM_TEMP ? 'cold' : 'warm'; }
  function intensityFromTemp(temp) {
    const diff = Math.abs(temp - ROOM_TEMP);
    return Math.min(1, Math.max(0.25, diff / MAX_DIFF));
  }

  const ledEls = document.querySelectorAll('[data-led]');
  const displayEls = document.querySelectorAll('[data-display]');
  const modeIconEls = document.querySelectorAll('[data-mode-icon]');
  const tempDisplayEls = document.querySelectorAll('[data-temp-display]');
  const powerBtns = document.querySelectorAll('[data-power-toggle]');
  const tempUpBtns = document.querySelectorAll('[data-temp-up]');
  const tempDownBtns = document.querySelectorAll('[data-temp-down]');

  function updateUI() {
    const mode = modeFromTemp(state.target);
    const isWarm = mode === 'warm';

    body.classList.toggle('theme-cold', !isWarm);
    body.classList.toggle('theme-warm', isWarm);
    body.classList.toggle('is-off', !state.isOn);

    tempDisplayEls.forEach(el => {
      el.textContent = state.isOn ? `${state.target}°C` : '— —';
    });

    modeIconEls.forEach(el => {
      const kind = !state.isOn ? 'off' : (isWarm ? 'warm' : 'cold');
      el.innerHTML = modeIconSvg(kind);
    });

    powerBtns.forEach(btn => btn.setAttribute('aria-pressed', String(state.isOn)));
  }

  function setPower(isOn) {
    state.isOn = isOn;
    persist();
    updateUI();
    syncEffects();
  }

  function adjustTemp(delta) {
    state.target = clampTemp(state.target + delta);
    persist();
    updateUI();
    syncEffects();
  }

  powerBtns.forEach(btn => btn.addEventListener('click', () => setPower(!state.isOn)));
  tempUpBtns.forEach(btn => btn.addEventListener('click', () => adjustTemp(1)));
  tempDownBtns.forEach(btn => btn.addEventListener('click', () => adjustTemp(-1)));

  // =========================================================
  // ПОЛНОЭКРАННЫЙ ПУЛЬТ (мобильная версия) — открывается кнопкой
  // «Пульт» в шапке, дублирует те же элементы управления.
  // =========================================================
  const remoteTrigger = document.getElementById('remoteTrigger');
  const remoteOverlay = document.getElementById('remoteOverlay');

  function openRemote() {
    if (!remoteOverlay) return;
    remoteOverlay.hidden = false;
    body.classList.add('remote-open');
    if (remoteTrigger) remoteTrigger.setAttribute('aria-expanded', 'true');
    remoteOverlay.querySelector("button").focus();
  }

  function closeRemote(restoreFocus = true) {
    if (!remoteOverlay) return;
    remoteOverlay.hidden = true;
    body.classList.remove('remote-open');
    if (remoteTrigger) {
      remoteTrigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus && remoteTrigger.getClientRects().length) remoteTrigger.focus();
    }
  }

  if (remoteTrigger) remoteTrigger.addEventListener('click', openRemote);
  if (remoteOverlay) {
    remoteOverlay.querySelectorAll('[data-remote-close]').forEach(el => {
      el.addEventListener('click', () => {
        if (el.matches('a[href^="#"]')) {
          const section = document.querySelector(el.hash);
          closeRemote(false);
          if (section) {
            section.setAttribute('tabindex', '-1');
            section.focus({preventScroll: true});
          }
        } else closeRemote();
      });
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!remoteOverlay || remoteOverlay.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeRemote(); }
    if (e.key === 'Tab') {
      const items = Array.from(remoteOverlay.querySelectorAll('button, a[href]'));
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !remoteOverlay.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !remoteOverlay.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
  });

  matchMedia('(max-width: 860px)').addEventListener('change', event => {
    if (!event.matches && remoteOverlay && !remoteOverlay.hidden) closeRemote(false);
  });

  // Узкие фиксированные боковые полотна. Все координаты — CSS px.
  // Ограничиваем DPR и частоту кадров, а в выключенном состоянии,
  // скрытой вкладке и reduced-motion не запускаем цикл отрисовки.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fx = [document.getElementById('fxLeft'), document.getElementById('fxRight')]
    .map((el, index) => ({
      el, ctx: el.getContext('2d'),
      right: index === 1,
      width: 0, height: 0, dpr: 1,
      frost: document.createElement('canvas'), particles: [], mode: null
    })).filter(entry => entry.ctx);
  const rand = (min, max) => min + Math.random() * (max - min);
  let frameId = 0;
  let lastFrame = 0;
  let lastTick = 0;

  function resizeEffects() {
    const header = document.getElementById('acHeader');
    document.documentElement.style.setProperty('--header-height', Math.ceil(header.getBoundingClientRect().height) + 'px');
    fx.forEach(entry => {
      const rect = entry.el.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (width === entry.width && height === entry.height && dpr === entry.dpr) return;
      Object.assign(entry, { width, height, dpr, mode: null, particles: [] });
      entry.el.width = Math.max(1, Math.round(width * dpr));
      entry.el.height = Math.max(1, Math.round(height * dpr));
      entry.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  // Кристаллическая изморозь: несколько разветвлённых ледяных жилок
  // растут с внешней кромки, градиент плавно исчезает к контенту.
  // Рисунок кэшируется, а не пересоздаётся в каждом кадре.
  function buildFrost(entry) {
    const { width: w, height: h, dpr } = entry;
    entry.frost.width = Math.max(1, Math.round(w * dpr));
    entry.frost.height = Math.max(1, Math.round(h * dpr));
    const c = entry.frost.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (entry.right) { c.translate(w, 0); c.scale(-1, 1); }
    const ice = c.createLinearGradient(0, 0, w, 0);
    ice.addColorStop(0, 'rgba(107, 191, 226, .42)');
    ice.addColorStop(.28, 'rgba(161, 219, 240, .17)');
    ice.addColorStop(.85, 'rgba(201, 238, 249, 0)');
    c.fillStyle = ice;
    c.fillRect(0, 0, w, h);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let y = -20; y < h + 25; y += rand(23, 48)) {
      const length = rand(.33, .85) * Math.min(w, 65);
      const angle = rand(-.9, .9);
      const tipX = Math.cos(angle) * length;
      const tipY = y + Math.sin(angle) * length;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(tipX, tipY);
      for (const t of [.3, .53, .74]) {
        const x = t * tipX;
        const yy = y + t * (tipY - y);
        for (const sign of [-1, 1]) {
          const branch = length * (.30 - t * .16);
          const direction = angle + sign * .95;
          const bx = x + Math.cos(direction) * branch;
          const by = yy + Math.sin(direction) * branch;
          c.moveTo(x, yy); c.lineTo(bx, by);
          c.moveTo((x + bx) / 2, (yy + by) / 2);
          c.lineTo(bx + sign * branch * .18, by - branch * .20);
        }
      }
      c.lineWidth = Math.min(1.7, Math.max(.85, w * .045));
      c.strokeStyle = 'rgba(36, 132, 180, .45)';
      c.stroke();
      c.lineWidth *= .5;
      c.strokeStyle = 'rgba(245, 253, 255, .95)';
      c.stroke();
    }
  }

  function snow(w, h, initial) {
    return {
      x: rand(w * .24, w * .94), y: initial ? rand(0, h) : rand(-35, -5),
      radius: rand(1.2, Math.min(3.2, w * .14)),
      speed: rand(18, 45), phase: rand(0, Math.PI * 2)
    };
  }

  function shimmer(w, h, initial) {
    return {
      x: rand(w * .2, w * .8), y: initial ? rand(-40, h) : h + rand(0, 50),
      length: rand(75, 170), speed: rand(26, 54),
      amplitude: Math.min(w * .17, rand(4, 12)), phase: rand(0, Math.PI * 2),
      breadth: Math.max(4, Math.min(w * .45, rand(10, 28)))
    };
  }

  function resetParticles(entry, mode) {
    const { width: w, height: h } = entry;
    const count = mode === 'cold'
      ? Math.min(30, Math.max(7, Math.round(h / 55 + w / 6)))
      : Math.min(18, Math.max(5, Math.round(h / 100 + w / 9)));
    const create = mode === 'cold' ? snow : shimmer;
    entry.particles = Array.from({ length: count }, () => create(w, h, true));
    entry.mode = mode;
    if (mode === 'cold') buildFrost(entry);
  }

  function drawAir(entry, mode, intensity, now) {
    const { ctx: c, width: w, height: h, right } = entry;
    const interval = 160 + 80 * (1 - intensity);
    const offset = (now * (.042 + .035 * intensity)) % interval;
    const x = right ? w * .36 : w * .64;
    c.lineCap = 'round';
    for (let y = offset - interval; y < h + interval; y += interval) {
      const len = Math.min(118, interval * .68);
      const g = c.createLinearGradient(0, y, 0, y + len);
      const color = mode === 'cold' ? 'rgba(24,166,221,' : 'rgba(238,139,47,';
      g.addColorStop(0, color + '0)');
      g.addColorStop(.5, color + (0.18 + intensity * .23) + ')');
      g.addColorStop(1, color + '0)');
      c.strokeStyle = g;
      c.lineWidth = Math.min(2.6, Math.max(1, w * .045));
      c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.sin(y / 70 + now / 900) * Math.min(5, w * .12), y + len * .5, x, y + len);
      c.stroke();
    }
  }

  function drawSnow(entry, intensity, dt) {
    const { ctx: c, width: w, height: h } = entry;
    c.globalAlpha = .65 + intensity * .35;
    c.drawImage(entry.frost, 0, 0, w, h);
    c.globalAlpha = 1;
    entry.particles.forEach(p => {
      p.phase += dt * 1.1;
      p.y += p.speed * dt * (.7 + intensity * .8);
      const x = p.x + Math.sin(p.phase) * Math.min(6, w * .13);
      if (p.y > h + 7) Object.assign(p, snow(w, h, false));
      c.beginPath();
      c.arc(x, p.y, p.radius, 0, Math.PI * 2);
      c.fillStyle = 'rgba(246, 254, 255, .95)';
      c.strokeStyle = 'rgba(35, 155, 204, .58)';
      c.lineWidth = .85;
      c.fill(); c.stroke();
      if (p.radius > 2.4) {
        c.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI / 3 + p.phase * .25;
          const r = p.radius + 1.1;
          c.moveTo(x - Math.cos(a) * r, p.y - Math.sin(a) * r);
          c.lineTo(x + Math.cos(a) * r, p.y + Math.sin(a) * r);
        }
        c.strokeStyle = 'rgba(230, 250, 255, .95)';
        c.stroke();
      }
    });
  }

  // Тёплое марево — полупрозрачные ленты света с изменяемой кривизной.
  // SVG feDisplacementMap дополнительно преломляет сам рисунок лент,
  // не захватывая и не деформируя текст или другие элементы страницы.
  function drawHeat(entry, intensity, dt, now) {
    const { ctx: c, width: w, height: h } = entry;
    entry.particles.forEach(p => {
      p.y -= p.speed * dt * (.7 + intensity);
      if (p.y + p.length < 0) Object.assign(p, shimmer(w, h, false));
      c.beginPath();
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const y = p.y + p.length * t;
        const x = p.x + p.amplitude * Math.sin(y * .031 + p.phase + now * .002)
                      + p.amplitude * .35 * Math.sin(y * .061 - now * .0014);
        if (!i) c.moveTo(x, y); else c.lineTo(x, y);
      }
      const g = c.createLinearGradient(0, p.y, 0, p.y + p.length);
      g.addColorStop(0, 'rgba(223, 125, 48, 0)');
      g.addColorStop(.42, 'rgba(223, 125, 48, ' + (.14 + intensity * .15) + ')');
      g.addColorStop(1, 'rgba(223, 125, 48, 0)');
      c.strokeStyle = g;
      c.lineWidth = p.breadth; c.lineCap = 'round'; c.stroke();
      const glow = c.createLinearGradient(0, p.y, 0, p.y + p.length);
      glow.addColorStop(0, 'rgba(255,244,218,0)');
      glow.addColorStop(.45, 'rgba(255,249,230,.7)');
      glow.addColorStop(1, 'rgba(255,244,218,0)');
      c.strokeStyle = glow;
      c.lineWidth = Math.max(1.5, p.breadth * .24); c.stroke();
    });
  }

  function clearEffects() {
    fx.forEach(entry => {
      entry.ctx.clearRect(0, 0, entry.width, entry.height);
      entry.mode = null;
    });
  }

  function effectsEnabled() {
    return state.isOn && !motion.matches && !document.hidden;
  }

  function frame(now) {
    frameId = 0;
    if (!effectsEnabled()) { clearEffects(); return; }
    // Ограничение до ~30 FPS без накопления отложенных кадров.
    if (!lastFrame || now - lastFrame >= 31) {
      const dt = lastTick ? Math.min(.09, (now - lastTick) / 1000) : 0;
      lastFrame = now; lastTick = now;
      const mode = modeFromTemp(state.target);
      const intensity = intensityFromTemp(state.target);
      fx.forEach(entry => {
        if (!entry.width || !entry.height) return;
        if (entry.mode !== mode) resetParticles(entry, mode);
        entry.ctx.clearRect(0, 0, entry.width, entry.height);
        if (mode === 'cold') drawSnow(entry, intensity, dt);
        else drawHeat(entry, intensity, dt, now);
        drawAir(entry, mode, intensity, now);
      });
    }
    frameId = requestAnimationFrame(frame);
  }

  function syncEffects() {
    resizeEffects();
    if (!effectsEnabled()) {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0; lastFrame = 0; lastTick = 0;
      clearEffects();
    } else if (!frameId) {
      lastFrame = 0; lastTick = 0;
      frameId = requestAnimationFrame(frame);
    }
  }

  motion.addEventListener('change', syncEffects);
  document.addEventListener('visibilitychange', syncEffects);
  window.addEventListener('resize', syncEffects);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(syncEffects);
    observer.observe(document.getElementById('acHeader'));
    fx.forEach(entry => observer.observe(entry.el.parentElement));
  }
  updateUI();
  syncEffects();
});
