(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const byId = (id) => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const TONES = { cyan: 'var(--cyan)', amber: 'var(--amber)', green: 'var(--green)', red: 'var(--red)', blue: 'var(--blue)' };

  // ------------------------------------------------------------------------------------------------
  // Shared markup
  // ------------------------------------------------------------------------------------------------
  const ICONS =
    '<svg class="ico ico-vol" viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>' +
    '<svg class="ico ico-bright" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
    '<svg class="ico ico-batt" viewBox="0 0 24 24"><rect x="2" y="7" width="17" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="20" y="10" width="2" height="4" rx="1"/><path d="M11.5 8.5L8.5 13h2.5l-.5 3 3-4.5H11z"/></svg>' +
    '<svg class="ico ico-low" viewBox="0 0 24 24"><rect x="2" y="7" width="17" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="20" y="10" width="2" height="4" rx="1"/><rect x="4.5" y="9.5" width="3.5" height="5" rx="1"/></svg>' +
    '<svg class="ico ico-dl" viewBox="0 0 24 24"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '<svg class="ico ico-done" viewBox="0 0 24 24"><path d="M5 12.5l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '<svg class="ico ico-alert" viewBox="0 0 24 24"><path d="M12 4v10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="19" r="1.8"/></svg>' +
    '<span class="cover"></span>';

  const BARS = '<i></i><i></i><i></i><i></i><i></i>';
  const CONTROLS =
    '<button class="ctl dim c-heart" type="button" aria-label="Favorite" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></button>' +
    '<button class="ctl c-prev" type="button" aria-label="Previous track"><svg viewBox="0 0 24 24"><path d="M11 6v12L2.5 12zM21.5 6v12L13 12z"/></svg></button>' +
    '<button class="ctl play playing c-play" type="button" aria-label="Pause"><svg class="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg></button>' +
    '<button class="ctl c-next" type="button" aria-label="Next track"><svg viewBox="0 0 24 24"><path d="M13 6v12l8.5-6zM2.5 6v12L11 12z"/></svg></button>' +
    '<button class="ctl dim c-out" type="button" aria-label="Choose where sound plays"><svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 0 0-5.2 15.2l1.2-1.4A6.7 6.7 0 1 1 16 17.3l1.2 1.4A8.5 8.5 0 0 0 12 3.5z"/><path d="M12 7.5a4.5 4.5 0 0 0-2.7 8.1l1.1-1.3a2.8 2.8 0 1 1 3.2 0l1.1 1.3A4.5 4.5 0 0 0 12 7.5z"/><path d="M12 14.5l5 6.5H7z"/></svg></button>';

  const TRACKS = [['Afterglow', 'The Lanterns', 214], ['Paper Satellites', 'Marlow', 187], ['Night Shift', 'Vela', 243]];
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function notchMarkup() {
    return (
      '<svg class="trace sn-trace hidden" aria-hidden="true"><path class="track"></path><path class="glow"></path><path class="line"></path><path class="comet"></path><circle class="tip" r="4.5"></circle></svg>' +
      '<div class="pill sn-pill">' +
        `<span class="wing wing-l sn-wl">${ICONS}</span>` +
        `<span class="wing wing-r sn-wr"><span class="wr-text sn-wrt"></span><span class="bars">${BARS}</span></span>` +
        '<div class="sn-card">' +
          `<div class="now"><span class="art"></span><span class="meta"><b class="sn-title">Afterglow</b><span class="sn-artist">The Lanterns</span></span><span class="bars">${BARS}</span></div>` +
          '<div class="scrub"><span class="time sn-t0">1:02</span><span class="bar"><i class="sn-fill"></i></span><span class="time sn-t1">-2:32</span></div>' +
          `<div class="ctls">${CONTROLS}</div>` +
        '</div>' +
      '</div>'
    );
  }

  // The notch outline: left flare, down the left edge, along the bottom, up the right edge, right flare.
  // Left open so a dash runs from the left corner to the right corner, exactly as in the app.
  function outline(w, h) {
    const t = 6, b = 12;
    return `M0 0 Q${t} 0 ${t} ${t} L${t} ${h - b} Q${t} ${h} ${t + b} ${h} L${w - t - b} ${h} ` +
           `Q${w - t} ${h} ${w - t} ${h - b} L${w - t} ${t} Q${w - t} 0 ${w} 0`;
  }

  // ------------------------------------------------------------------------------------------------
  // The scroll-driven notch. All sizes are in base pixels; the anchor around it scales the whole thing.
  // ------------------------------------------------------------------------------------------------
  class Notch {
    constructor(root) {
      root.innerHTML = notchMarkup();
      this.root = root;
      this.pill = $('.sn-pill', root); this.trace = $('.sn-trace', root);
      this.track = $('.track', root); this.glow = $('.glow', root); this.line = $('.line', root);
      this.comet = $('.comet', root); this.tip = $('.tip', root);
      this.wl = $('.sn-wl', root); this.wr = $('.sn-wr', root); this.wrt = $('.sn-wrt', root); this.card = $('.sn-card', root);
      this.title = $('.sn-title', root); this.artist = $('.sn-artist', root);
      this.fill = $('.sn-fill', root); this.t0 = $('.sn-t0', root); this.t1 = $('.sn-t1', root);
      this.heart = $('.c-heart', root); this.play = $('.c-play', root); this.prev = $('.c-prev', root);
      this.next = $('.c-next', root); this.out = $('.c-out', root);
      this.cardBars = $('.now .bars', root);
      this.o = 0; this.w = 0; this.tw = 0; this.total = 1; this.tone = ''; this.icon = null; this.kind = null; this.text = null;
      this.comet.setAttribute('stroke-dasharray', '12 300');
    }

    setTrack(index, elapsed) {
      const [title, artist, dur] = TRACKS[index];
      if (this.title.textContent !== title) { this.title.textContent = title; this.artist.textContent = artist; }
      this.fill.style.width = `${(elapsed / dur) * 100}%`;
      this.t0.textContent = fmt(elapsed); this.t1.textContent = `-${fmt(Math.max(0, dur - elapsed))}`;
    }

    render(s, now) {
      const step = reduce ? 1 : 0.2;
      this.o += (s.open - this.o) * step; this.w += ((s.wings || 0) - this.w) * step;
      if (Math.abs(s.open - this.o) < 0.003) this.o = s.open;
      if (Math.abs((s.wings || 0) - this.w) < 0.003) this.w = s.wings || 0;
      const o = ease(clamp(this.o)), w = clamp(this.w);
      const width = lerp(220 + w * 88, 380, o), height = lerp(38, 198, o), radius = lerp(14, 34, o);
      this.pill.style.width = `${width.toFixed(1)}px`; this.pill.style.height = `${height.toFixed(1)}px`;
      this.pill.style.borderRadius = `0 0 ${radius.toFixed(1)}px ${radius.toFixed(1)}px`;
      this.pill.classList.toggle('is-open', o > 0.04);

      const wingOpacity = (w * (1 - clamp(o * 3))).toFixed(3);
      this.wl.style.opacity = wingOpacity; this.wr.style.opacity = wingOpacity;
      if ((s.icon || '') !== this.icon) { this.icon = s.icon || ''; this.wl.dataset.icon = this.icon; }
      if ((s.kind || '') !== this.kind) { this.kind = s.kind || ''; this.wr.dataset.kind = this.kind; }
      if (s.wingColor !== this.wingColor) { this.wingColor = s.wingColor; this.wl.style.color = this.wr.style.color = s.wingColor || ''; }
      if ((s.text || '') !== this.text) { this.text = s.text || ''; this.wrt.textContent = this.text; }
      this.card.style.opacity = clamp((o - 0.5) / 0.4).toFixed(3);
      this.card.style.pointerEvents = o > 0.9 ? 'auto' : 'none';
      this.cardBars.classList.toggle('frozen', s.paused === true);

      const show = o < 0.04 && s.trace !== false && (s.level > 0.001 || s.comet);
      this.trace.classList.toggle('hidden', !show);
      if (show) this.drawTrace(width, s, now);
    }

    drawTrace(width, s, now) {
      const W = Math.round(width + 18), H = 41;
      if (W !== this.tw) {
        this.tw = W;
        this.trace.setAttribute('width', W); this.trace.setAttribute('height', H);
        this.trace.setAttribute('viewBox', `0 0 ${W} ${H}`);
        this.trace.style.marginLeft = `${-W / 2}px`;
        const d = outline(W, H);
        [this.track, this.glow, this.line, this.comet].forEach((p) => { p.setAttribute('d', d); p.setAttribute('pathLength', '100'); });
        this.total = this.line.getTotalLength();
      }
      if (s.tone !== this.tone) { this.tone = s.tone; this.trace.style.setProperty('--tone', TONES[s.tone] || TONES.cyan); }
      this.trace.classList.toggle('charging', !!s.glint);
      this.trace.classList.toggle('pulse', !!s.pulse);
      const level = s.comet ? 0 : clamp(s.level);
      const dash = `${Math.max(0.0001, level * 100)} 100`;
      this.line.setAttribute('stroke-dasharray', dash); this.glow.setAttribute('stroke-dasharray', dash);
      const pt = this.line.getPointAtLength(this.total * level);
      this.tip.setAttribute('cx', pt.x); this.tip.setAttribute('cy', pt.y);
      this.tip.style.opacity = !s.comet && level > 0.02 && level < 0.995 ? 1 : 0;
      if (s.glint || s.comet) {
        const span = s.comet ? 100 : level * 100;
        const pos = (((now || 0) / (s.comet ? 1300 : 1100)) % 1) * span;
        this.comet.setAttribute('stroke-dashoffset', -(pos - 12));
        this.comet.style.opacity = 1;
      } else this.comet.style.opacity = 0;
    }
  }

  // ------------------------------------------------------------------------------------------------
  // Chapters
  // ------------------------------------------------------------------------------------------------
  const place = (anchor, y, s) => { anchor.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`; };
  const UPDATE = {};
  const FINAL = { dive: 0.97, trace: 0.62, music: 0.5, lock: 0.9, act: 0.97 };

  // ---- 1. Dive into the notch ----
  function setupDive() {
    const anchor = byId('danchor'), copy = byId('dcopy'), cue = byId('dcue'), wall = byId('dwall');
    const label = byId('dlabel'), name = byId('dlname'), val = byId('dlval'), end = byId('dend');
    const n = new Notch($('.sn', anchor));
    UPDATE.dive = (p, now) => {
      const vw = innerWidth, vh = innerHeight;
      const S = clamp(Math.min(vw * 0.62, vh * 0.78 * 380 / 198 * 0.62) / 380, 0.9, 2.4), S1 = clamp(S * 0.8, 0.9, 2.1);
      const z1 = ease(seg(p, 0.10, 0.50)), z2 = ease(seg(p, 0.58, 0.82));
      place(anchor, lerp(0, vh * 0.30, z1) + vh * 0.025 * z2, lerp(1, S1, z1) + (S - S1) * z2);

      const away = seg(p, 0.03, 0.17);
      copy.style.opacity = (1 - away).toFixed(3);
      copy.style.transform = `translateY(calc(-46% - ${(away * 60).toFixed(1)}px)) scale(${(1 + away * 0.07).toFixed(3)})`;
      copy.style.pointerEvents = away > 0.5 ? 'none' : 'auto';
      cue.style.opacity = (1 - seg(p, 0, 0.06)).toFixed(3);
      wall.style.transform = `scale(${lerp(1, 1.4, z1).toFixed(3)})`;
      wall.style.opacity = (1 - 0.6 * z1).toFixed(3);

      const level = ease(seg(p, 0.30, 0.56)) * 0.78;
      const open = seg(p, 0.58, 0.74);
      n.setTrack(0, 62 + seg(p, 0.8, 1) * 90);
      n.render({ open, wings: 0, level, tone: 'cyan' }, now);
      label.style.opacity = (seg(p, 0.27, 0.34) * (1 - seg(p, 0.54, 0.6))).toFixed(3);
      name.textContent = 'Volume'; val.textContent = `${Math.round(level * 100)}%`;
      end.style.opacity = seg(p, 0.86, 0.95).toFixed(3);
    };
  }

  // ---- 2. The line ----
  function setupTrace() {
    const anchor = byId('tanchor'), label = byId('tlabel'), name = byId('tlname'), val = byId('tlval');
    const steps = $$('#tsteps li');
    const n = new Notch($('.sn', anchor));
    const SCENES = [
      { name: 'Volume', tone: 'cyan', max: 0.85, wings: 0, icon: '' },
      { name: 'Brightness', tone: 'amber', max: 0.62, wings: 0, icon: '' },
      { name: 'Charging', tone: 'green', max: 0.82, wings: 1, icon: 'batt', glint: true, wingColor: 'var(--green)', kind: 'text' },
      { name: 'Low battery', tone: 'red', max: 0.2, wings: 1, icon: 'low', pulse: true, wingColor: 'var(--red)', kind: 'text' },
    ];
    UPDATE.trace = (p, now) => {
      const vw = innerWidth, vh = innerHeight, narrow = vw < 900;
      const s = clamp(vw * (narrow ? 0.62 : 0.30) / 220, 1.1, 2.6);
      place(anchor, vh * (narrow ? 0.34 : 0.30), s);
      const idx = Math.min(3, Math.floor(p / 0.25)), local = clamp((p - idx * 0.25) / 0.25);
      const sc = SCENES[idx];
      const level = sc.max * ease(clamp(local / 0.78));
      n.render({ open: 0, wings: sc.wings, level, tone: sc.tone, glint: sc.glint, pulse: sc.pulse, icon: sc.icon, kind: sc.kind,
        wingColor: sc.wingColor, text: `${Math.round(level * 100)}%` }, now);
      name.textContent = sc.name; val.textContent = `${Math.round(level * 100)}%`;
      label.style.opacity = (seg(p, 0.02, 0.08) * (1 - seg(p, 0.96, 1))).toFixed(3);
      steps.forEach((li, i) => li.classList.toggle('on', i === idx));
    };
  }

  // ---- 3. Now playing ----
  function setupMusic() {
    const stage = byId('manchor').closest('.stage'), anchor = byId('manchor'), cursor = byId('mcursor');
    const blobs = $$('.blob', stage), bullets = $$('#mbullets li');
    const n = new Notch($('.sn', anchor));
    const EVENTS = [
      { at: 0.30, el: () => n.heart }, { at: 0.48, el: () => n.next },
      { at: 0.64, el: () => n.play }, { at: 0.74, el: () => n.play }, { at: 0.86, el: () => n.out },
    ];
    let prev = 0, cx = 0, cy = 0, haveCursor = false;
    const tap = (el) => { if (!el) return; el.classList.add('press'); setTimeout(() => el.classList.remove('press'), 240); };

    UPDATE.music = (p, now) => {
      const vw = innerWidth, vh = innerHeight, narrow = vw < 900;
      const s = clamp(vw * (narrow ? 0.9 : 0.40) / 380, 0.85, 2.2);
      place(anchor, vh * (narrow ? 0.34 : 0.26), s);
      blobs.forEach((b, i) => {
        const a = p * 6.28 + i * 2.1;
        b.style.transform = `translate3d(${(Math.cos(a) * 18).toFixed(1)}vw, ${(Math.sin(a * 0.8) * 14).toFixed(1)}vh, 0) scale(${(1 + 0.2 * Math.sin(a)).toFixed(3)})`;
      });

      const track = p > 0.48 ? 1 : 0, playing = !(p > 0.64 && p < 0.74);
      const open = seg(p, 0.04, 0.2), elapsed = TRACKS[track][2] * clamp(0.1 + p * 0.5);
      n.setTrack(track, track === 1 ? TRACKS[1][2] * seg(p, 0.48, 1) * 0.5 : elapsed);
      n.heart.classList.toggle('liked', p > 0.30); n.heart.setAttribute('aria-pressed', String(p > 0.30));
      n.play.classList.toggle('playing', playing);
      n.render({ open, wings: p < 0.04 ? 1 : 0, icon: 'music', kind: 'bars', paused: !playing }, now);

      // The pointer glides to each button and presses it.
      let target = null;
      for (const ev of EVENTS) if (p > ev.at - 0.07 && p < ev.at + 0.035) target = ev;
      EVENTS.forEach((ev) => { if ((prev < ev.at) !== (p < ev.at) && open > 0.9) tap(ev.el()); });
      prev = p;
      const sr = stage.getBoundingClientRect();
      let tx, ty;
      if (target) { const r = target.el().getBoundingClientRect(); tx = r.left - sr.left + r.width * 0.55; ty = r.top - sr.top + r.height * 0.6; }
      else { const r = n.card.getBoundingClientRect(); tx = r.right - sr.left - r.width * 0.12; ty = r.bottom - sr.top + 40; }
      if (!haveCursor) { cx = tx; cy = ty + 80; haveCursor = true; }
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      cursor.style.opacity = (seg(p, 0.2, 0.26) * (1 - seg(p, 0.9, 0.97))).toFixed(3);
      bullets.forEach((li, i) => li.classList.toggle('on', i === (p < 0.4 ? 0 : p < 0.7 ? 1 : 2)));
    };
  }

  // ---- 4. Lock screen ----
  function setupLock() {
    const stage = byId('lrec').closest('.stage');
    const anchor = byId('lanchor'), rec = byId('lrec'), vinyl = byId('lvinyl'), arm = byId('larm'), glow = byId('lglow');
    const ring = byId('lring'), title = byId('ltitle'), dim = byId('ldim'), clock = byId('lclock'), sparks = byId('lsparks');
    const n = new Notch($('.sn', anchor));
    const copy = $('.lockcopy', stage);
    for (let i = 0; i < 22; i++) {
      const s = document.createElement('i');
      s.style.left = `${(8 + ((i * 37) % 84))}%`; s.style.top = `${(30 + ((i * 53) % 55))}%`;
      s.style.animationDelay = `${(-(i * 0.9) % 7).toFixed(2)}s`; s.style.animationDuration = `${(5 + (i % 5)).toFixed(1)}s`;
      sparks.appendChild(s);
    }
    const spin = { angle: 0, speed: 0 };
    UPDATE.lock = (p, now, dt) => {
      const vw = innerWidth, vh = innerHeight;
      place(anchor, 0, clamp(vw / 1100, 0.8, 1.2));
      dim.style.opacity = (1 - seg(p, 0.04, 0.15)).toFixed(3);
      dim.style.pointerEvents = 'none';
      clock.style.opacity = seg(p, 0.1, 0.2).toFixed(3);
      if (copy) copy.style.opacity = vw < 900 ? (1 - seg(p, 0.08, 0.18)).toFixed(3) : '';

      const recIn = ease(seg(p, 0.14, 0.28)), armDown = ease(seg(p, 0.22, 0.36)), prog = seg(p, 0.36, 1);
      rec.style.opacity = recIn.toFixed(3);
      rec.style.transform = `scale(${lerp(0.72, 1, recIn).toFixed(3)})`;
      // Needle lands first, then the record spins up; it coasts down if you scroll back.
      arm.style.setProperty('--arm', `${(lerp(-2, 17, armDown) + prog * 22).toFixed(2)}deg`);
      const target = armDown > 0.85 ? 200 : 0;
      spin.speed += (target - spin.speed) * (1 - Math.exp(-dt / (target ? 0.7 : 1.4)));
      spin.angle = (spin.angle + spin.speed * dt) % 360;
      vinyl.style.transform = `rotate(${spin.angle.toFixed(2)}deg)`;
      ring.style.strokeDashoffset = (100 - prog * 100).toFixed(2);
      glow.style.opacity = (ease(seg(p, 0.3, 0.6)) * (0.8 + 0.2 * Math.sin(now / 420))).toFixed(3);
      sparks.style.opacity = seg(p, 0.42, 0.6).toFixed(3);
      title.style.opacity = seg(p, 0.5, 0.62).toFixed(3);
      n.render({ open: 0, wings: seg(p, 0.3, 0.38) > 0.5 ? 1 : 0, icon: 'music', kind: 'bars' }, now);
    };
  }

  // ---- 5. Activities ----
  function setupAct() {
    const anchor = byId('aanchor'), term = byId('term');
    const n = new Notch($('.sn', anchor));
    const LINES = [
      'n0tch running --id build --title Build',
      'n0tch progress 60 --title Export',
      'n0tch done --id build',
      'n0tch notify "Needs you" --attention',
    ];
    const total = LINES.reduce((a, l) => a + l.length, 0);
    let shown = '', level = 0;
    UPDATE.act = (p, now) => {
      const vw = innerWidth, vh = innerHeight, narrow = vw < 900;
      place(anchor, vh * (narrow ? 0.12 : 0.30), clamp(vw * (narrow ? 0.62 : 0.26) / 220, 1.1, 2.4));
      const typed = seg(p, 0.04, 0.88) * total;
      let used = 0, done = 0, html = '';
      LINES.forEach((line, i) => {
        const n0 = clamp(typed - used, 0, line.length);
        if (n0 >= line.length) done = i + 1;
        if (n0 > 0 || i === done) html += `<span class="p">$</span> ${line.slice(0, Math.floor(n0))}${i === done ? '<span class="caret"></span>' : ''}\n`;
        used += line.length;
      });
      if (html !== shown) { shown = html; term.innerHTML = html; }
      const k = done;
      const ST = [
        { level: 0 },
        { comet: true, tone: 'blue', level: 1 },
        { level: 0.6, tone: 'blue', wings: 1, icon: 'dl', text: '60%', kind: 'text', wingColor: 'var(--blue)' },
        { level: 1, tone: 'green', wings: 1, icon: 'done', text: 'Done', kind: 'text', wingColor: 'var(--green)', glint: false },
        { level: 1, tone: 'amber', wings: 1, icon: 'alert', text: 'Needs you', kind: 'text', wingColor: 'var(--amber)', pulse: true },
      ];
      const st = ST[Math.min(k, 4)];
      level += (st.level - level) * (reduce ? 1 : 0.14);
      n.render({ open: 0, wings: st.wings || 0, level: st.comet ? 1 : level, tone: st.tone, comet: st.comet, pulse: st.pulse, glint: st.glint,
        icon: st.icon, kind: st.kind, text: st.text, wingColor: st.wingColor }, now);
    };
  }

  // ------------------------------------------------------------------------------------------------
  // Play section: the real clickable demo
  // ------------------------------------------------------------------------------------------------
  function setupPlay() {
    const zone = byId('zone'), pill = byId('pill'), trace = byId('trace-demo');
    if (!zone || !pill || !trace) return;
    $('[data-slot="icons"]', pill).innerHTML = ICONS;
    $('[data-slot="controls"]', pill).innerHTML = CONTROLS;
    const track = $('.track', trace), glow = $('.glow', trace), line = $('.line', trace), comet = $('.comet', trace),
          tip = $('.tip', trace), wrt = byId('wrt'), caption = byId('caption');
    const chips = $$('.chip');
    const SCENES = {
      idle: { caption: 'Move your cursor over the notch. It opens into a now-playing card. Or pick a scene below.' },
      volume: { tone: 'cyan', level: 0.72, hold: 2800, caption: 'Volume: press a volume key and a line draws around the notch, with no system pop-up.' },
      brightness: { tone: 'amber', level: 0.55, hold: 2800, caption: 'Brightness works the same way, in its own colour.' },
      charging: { tone: 'green', level: 0.82, wings: true, text: '82%', glint: true, hold: 3600, caption: 'Plug in: the line fills to your charge while a light runs along it.' },
      low: { tone: 'red', level: 0.2, wings: true, text: '20%', pulse: true, hold: 4200, caption: 'Low battery warnings at 30, 20, 10 and 5 percent, glowing amber then red.' },
      download: { tone: 'blue', wings: true, progress: true, hold: 0, caption: 'Downloads trace their own progress, with no window to watch.' },
      music: { wings: true, hold: 0, caption: 'While music plays, the cover and a level meter sit either side of the notch.' },
    };
    let scene = 'idle', isOpen = false, timers = [], raf = 0, level = 0, total = 1;
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
    function layoutTrace() {
      const w = pill.offsetWidth + 18, h = 41;
      trace.setAttribute('width', w); trace.setAttribute('height', h); trace.setAttribute('viewBox', `0 0 ${w} ${h}`);
      trace.style.marginLeft = `${-w / 2}px`;
      const d = outline(w, h);
      [track, glow, line, comet].forEach((p) => { p.setAttribute('d', d); p.setAttribute('pathLength', '100'); });
      total = line.getTotalLength();
    }
    function setLevel(v) {
      level = v;
      const dash = `${Math.max(0.0001, v * 100)} 100`;
      line.setAttribute('stroke-dasharray', dash); glow.setAttribute('stroke-dasharray', dash);
      const pt = line.getPointAtLength(total * v);
      tip.setAttribute('cx', pt.x); tip.setAttribute('cy', pt.y);
      tip.style.opacity = v > 0.02 && v < 0.995 ? 1 : 0;
    }
    function tween(to, ms, onStep) {
      cancelAnimationFrame(raf);
      if (reduce || ms === 0) { setLevel(to); if (onStep) onStep(to); return; }
      const from = level, start = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - start) / ms), e = 1 - Math.pow(1 - k, 3);
        setLevel(from + (to - from) * e); if (onStep) onStep(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    function runComet() {
      comet.setAttribute('stroke-dasharray', '12 300');
      const loop = (now) => { comet.setAttribute('stroke-dashoffset', -(((now / 1100) % 1) * level * 100 - 12)); raf = requestAnimationFrame(loop); };
      if (!reduce) raf = requestAnimationFrame(loop);
    }
    function startTrace(s) {
      layoutTrace();
      Object.keys(TONES).forEach((c) => trace.classList.remove(`tone-${c}`));
      trace.classList.add(`tone-${s.tone}`);
      trace.classList.toggle('charging', !!s.glint); trace.classList.toggle('pulse', !!s.pulse);
      comet.removeAttribute('stroke-dashoffset');
      setLevel(0); trace.classList.remove('hidden');
      if (s.progress) {
        wrt.textContent = '0%';
        tween(1, 5200, (v) => { wrt.textContent = `${Math.round(v * 100)}%`; });
        later(() => {
          trace.classList.remove('tone-blue'); trace.classList.add('tone-green'); wrt.textContent = 'Done';
          later(() => applyScene('idle'), 1800);
        }, reduce ? 300 : 5400);
        return;
      }
      if (s.text) wrt.textContent = s.text;
      tween(s.level, 900);
      if (s.glint) later(runComet, 950);
    }
    function applyScene(name) {
      clearTimers(); scene = name;
      const s = SCENES[name];
      Object.keys(SCENES).forEach((n) => zone.classList.toggle(`scene-${n}`, n === name));
      zone.classList.toggle('is-wings', !!s.wings);
      chips.forEach((c) => c.classList.toggle('on', c.dataset.scene === name));
      caption.textContent = s.caption;
      trace.classList.add('hidden');
      if (!s.tone) return;
      later(() => { if (!isOpen) startTrace(s); else layoutTrace(); }, s.wings && !reduce ? 480 : 80);
      if (s.hold) later(() => applyScene('idle'), s.hold + (s.wings ? 480 : 80));
    }
    let closeTimer = 0;
    function setOpen(v) {
      clearTimeout(closeTimer); isOpen = v;
      zone.classList.toggle('is-open', v);
      if (v) trace.classList.add('hidden');
      else if (SCENES[scene].tone) later(() => startTrace(SCENES[scene]), 460);
    }
    zone.addEventListener('mouseenter', () => setOpen(true));
    zone.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => setOpen(false), 180); });
    pill.addEventListener('focus', () => setOpen(true));
    pill.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!isOpen); } });
    pill.addEventListener('click', (e) => { if (e.target === pill) setOpen(!isOpen); });
    document.addEventListener('click', (e) => { if (isOpen && !zone.contains(e.target)) setOpen(false); });
    chips.forEach((c) => c.addEventListener('click', () => applyScene(c.dataset.scene)));

    // The card's controls really work.
    let ti = 0, elapsed = 62, playing = true;
    const title = byId('ctitle'), artist = byId('cartist'), fill = byId('cfill'), t0 = byId('ct0'), t1 = byId('ct1');
    const playBtn = $('.c-play', pill), heart = $('.c-heart', pill);
    function paintTrack() {
      const dur = TRACKS[ti][2];
      title.textContent = TRACKS[ti][0]; artist.textContent = TRACKS[ti][1];
      fill.style.width = `${(elapsed / dur) * 100}%`; t0.textContent = fmt(elapsed); t1.textContent = `-${fmt(Math.max(0, dur - elapsed))}`;
    }
    const go = (step) => { ti = (ti + step + TRACKS.length) % TRACKS.length; elapsed = 0; paintTrack(); };
    playBtn.addEventListener('click', () => { playing = !playing; playBtn.classList.toggle('playing', playing); playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play'); });
    $('.c-prev', pill).addEventListener('click', () => go(-1));
    $('.c-next', pill).addEventListener('click', () => go(1));
    heart.addEventListener('click', () => { heart.classList.toggle('liked'); heart.setAttribute('aria-pressed', String(heart.classList.contains('liked'))); });
    setInterval(() => { if (!playing || !isOpen) return; elapsed += 0.25; if (elapsed >= TRACKS[ti][2]) go(1); else paintTrack(); }, 250);
    paintTrack();
    const clockEl = byId('mbclock');
    if (clockEl) clockEl.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    applyScene('idle');
  }

  // ------------------------------------------------------------------------------------------------
  // Small effects: reveals, tilt, magnets, cursor glow
  // ------------------------------------------------------------------------------------------------
  function setupEffects() {
    if ('IntersectionObserver' in window && !reduce) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
      $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 90}ms`; io.observe(el); });
    } else $$('.reveal').forEach((el) => el.classList.add('in'));

    $$('.tile').forEach((t) => {
      t.addEventListener('pointermove', (e) => {
        const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`); t.style.setProperty('--ry', `${((x - 0.5) * 11).toFixed(2)}deg`);
        t.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); t.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
      t.addEventListener('pointerleave', () => { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
    });

    $$('.magnet').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    const glowEl = byId('cursorglow');
    if (glowEl && !reduce && window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', (e) => { glowEl.classList.add('on'); glowEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`; }, { passive: true });
      document.addEventListener('pointerleave', () => glowEl.classList.remove('on'));
    }
  }

  // ------------------------------------------------------------------------------------------------
  // The engine: one animation loop turns scroll position into chapter progress
  // ------------------------------------------------------------------------------------------------
  function start() {
    setupDive(); setupTrace(); setupMusic(); setupLock(); setupAct(); setupPlay(); setupEffects();
    const chapters = $$('.chapter').map((el) => ({ el, name: el.dataset.chapter, p: 0, inited: false }));
    const nav = byId('nav'), bar = byId('progress');
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const vh = innerHeight;
      for (const c of chapters) {
        const r = c.el.getBoundingClientRect();
        const visible = r.bottom > -vh * 0.5 && r.top < vh * 1.5;
        if (!visible && c.inited) continue;
        const total = Math.max(1, c.el.offsetHeight - vh);
        const target = reduce ? FINAL[c.name] : clamp(-r.top / total);
        c.p = reduce ? target : c.p + (target - c.p) * (1 - Math.exp(-dt * 10));
        UPDATE[c.name](c.p, now, dt, c);
        c.inited = true;
      }
      nav.classList.toggle('top', scrollY < vh * 0.25);
      const lk = byId('lock').getBoundingClientRect();
      nav.classList.toggle('away', lk.top < 40 && lk.bottom > vh * 0.6);
      const doc = document.documentElement.scrollHeight - vh;
      bar.style.transform = `scaleX(${doc > 0 ? clamp(scrollY / doc).toFixed(4) : 0})`;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
