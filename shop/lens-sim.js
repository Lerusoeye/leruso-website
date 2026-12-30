/* "See the difference" for the prescription steps: Transitions (step "light") and Crizal (step "coat").
   Own pictures and drawings, simulated on purpose. Facts: Crizal = essilor.com/ca-en/products/crizal (Dec 2026), 3x scratch = Essilor Crizal Product Guide 06/23;
   Transitions = same behaviour as shop/try-on (indoors / sun / behind a windshield). */
const LensSim = (() => {
  const ui = { place: 'out', feat: 'glare', trans: null, tint: null, coat: null, base: 'ar', x: 50 };
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const rng = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;   // same drawing on every visit
  const IMG = { in: '/assets/img/boutique.jpg', out: '/assets/img/storefront.jpg', car: '/assets/img/drive.jpg', night: '/assets/img/drive-night.jpg' };
  // drive.jpg: Nathalia Segato (unsplash.com/photos/B5ns1GMjvCI) · drive-night.jpg: Samuele Errico Piccarini (unsplash.com/photos/qAc3UNF8Hm4), darkened. Both Unsplash License.

  /* ---------- Transitions ---------- */
  const LINE = {   // in / out / car = how much tint the wearer sees (0 to 1)
    gens: { in: .03, out: .66, car: .03, t: { in: 'Clear indoors.', out: 'Dark in the sun, so you squint less.', car: 'Looks like a clear lens in the car: the windshield blocks the UV light it needs. For driving, look at XTRActive.' } },
    xtr: { in: .14, out: .74, car: .44, t: { in: 'A light tint stays indoors.', out: 'Extra dark in strong sun.', car: 'Darkens in the car too.' } },
    xpol: { in: .12, out: .76, car: .48, pol: 1, t: { in: 'A light tint stays indoors.', out: 'Extra dark, and polarized: cuts glare from roads, snow and water.', car: 'Darkens in the car too.' } },
    touch: { in: .24, out: .66, car: .24, t: { in: 'A soft colour stays indoors. That is the look.', out: 'Dark in the sun.', car: 'Keeps its soft colour in the car, but does not go dark.' } },
    mirror: { in: .14, out: .74, car: .44, t: { in: 'A light tint stays indoors.', out: 'Extra dark, with a mirror finish others see from outside.', car: 'Darkens in the car too.' } },
  };
  const lineOf = (id, ch) => id === 'transtouch' ? 'touch' : id === 'transxpol' ? 'xpol' : id === 'transmirror' ? 'mirror' : /^xtractive/i.test(ch) ? 'xtr' : 'gens';
  const NAME = { gens: 'GEN S', xtr: 'XTRActive', xpol: 'XTRActive Polarized', touch: 'Color Touch', mirror: 'Style Mirrors' };
  const pal = (light) => light.flatMap((o) => o.list.map((ch) => ({ id: o.id, ch, line: lineOf(o.id, ch), price: o.price })));
  function trans(light, pick, choice, fmt) {
    const all = pal(light); if (!all.length) return '';
    const key = pick + '|' + (choice || ''); if (ui.tkey !== key) { ui.tkey = key; ui.trans = ui.tint = null; }   // a pick in the list below takes over
    const picked = all.find((a) => a.id === pick && a.ch === choice) || all.find((a) => a.id === pick);
    const lines = [...new Set(all.map((a) => a.line))], line = lines.includes(ui.trans) ? ui.trans : picked ? picked.line : lines[0];
    const cols = all.filter((a) => a.line === line), cur = cols.find((a) => a.ch === ui.tint) || (picked && picked.line === line && picked) || cols[0];
    return { line, lines, cols, cur, chosen: cur.id === pick && cur.ch === choice, fmt };
  }
  const short = (ch) => ch.replace(/^(GEN S|XTRActive Polarized|XTRActive|Color Touch|Style Mirror)\s+/, '');
  function transHTML(m, tintCSS) {
    if (!m) return '';
    const d = LINE[m.line], k = d[ui.place], grad = / gradient$/i.test(m.cur.ch), hex = (tintCSS(m.cur.ch.replace(/ · Gradient$/, ' · Washed')) || '#212624');
    const veil = (a) => `color-mix(in srgb, ${hex} ${Math.round(a * 100)}%, white)`;
    const bg = grad ? `linear-gradient(180deg, ${veil(Math.min(.9, k * 1.35))}, ${veil(ui.place === 'out' ? k * .8 : k * .15)})` : veil(k);
    const sun = ui.place === 'in' ? '' : ' sim--sun', stays = ui.place === 'car' && k < .3;   // GEN S and Color Touch do not darken in the car: same glare as a clear lens
    return `<p class="eyebrow sim__t">See the difference</p>
      <div class="choice-row">${[['in', 'Indoors'], ['out', 'In the sun'], ['car', 'Driving']].map(([id, n]) => `<button class="tab" data-sim="place" data-v="${id}" aria-pressed="${ui.place === id}">${n}</button>`).join('')}</div>
      <div class="pd__stage sim__stage" style="--x:${ui.x}%" data-place="${ui.place}">
        <div class="pd__side${stays ? sun : d.pol && k > .3 ? ' sim--pol' : ''}"><img src="${IMG[ui.place]}" alt="">${stays ? '<i class="sim__bloom"></i>' : ''}<i class="sim__tint" style="background:${bg}"></i></div>
        <div class="pd__side pd__r${sun}"><img src="${IMG[ui.place]}" alt=""><i class="sim__bloom"></i></div>
        <span class="sim__tag">Transitions ${NAME[m.line]}</span><span class="sim__tag sim__tag--r">Clear lens</span>
        <span class="pd__handle" aria-hidden="true">⟷</span><input type="range" min="0" max="100" value="${ui.x}" aria-label="Drag to compare Transitions with a clear lens"></div>
      <p class="sim__say" role="status"><b>${NAME[m.line]}:</b> ${d.t[ui.place]}</p>
      ${m.lines.length > 1 ? `<div class="choice-row">${m.lines.map((l) => `<button class="tab" data-sim="trans" data-v="${l}" aria-pressed="${l === m.line}">${NAME[l]}</button>`).join('')}</div>` : ''}
      <div class="choice-row sim__cols">${m.cols.map((c) => `<button class="sim__col" data-sim="tint" data-v="${esc(c.ch)}" aria-pressed="${c === m.cur}" aria-label="${esc(short(c.ch))}" title="${esc(short(c.ch))}" style="background:${tintCSS(c.ch) || '#8b8b8b'}"></button>`).join('')}<span class="fine">${esc(short(m.cur.ch))}</span></div>
      <button class="tab sim__pick" data-sim="pick" data-step="light" data-id="${m.cur.id}" data-ch="${esc(m.cur.ch)}"${m.chosen ? ' disabled' : ''}>${m.chosen ? 'This is your choice ✓' : `Choose ${esc(m.cur.ch)} · +${m.fmt(m.cur.price)}`}</button>
      <p class="fine">Simulated to show the idea. Real lenses darken over several seconds, and the tint varies with light, temperature and lens material.</p>`;
  }

  /* ---------- Crizal ---------- */
  /* Wording follows Essilor Canada. id "sapphire" stays (prices use it); Essilor replaced Sapphire HR with Natural Look.
     g = colour and strength of the reflection that is left; warm = slight tone of the lens itself. */
  const DROP = ['Repels', 'Water beads up and slides off.'], DUST = ['Repels', 'Repels dust, so your lens stays clear for longer.'];
  const EVERYDAY = ['Everyday', 'Handles everyday scratches, like wiping with the wrong cloth.'], NOBLUE = ['No filter', 'This coating has no blue-violet filter. In the Crizal range, that is Prevencia.'];
  const CZ = {
    sapphire: { best: 'the most natural look', g: ['grey', .025], scratch: 5, night: [.07, '225,232,240'], f: { night: ['', 'Headlights leave the faintest reflections in your lens, with almost no colour.'], glare: ['Least visible', 'The reflection is faint and has almost no colour, from every angle. People see your eyes, not your lenses.', 1], blue: NOBLUE,
      scratch: ['High', 'Four protective oxides chosen to resist scratches, dust and heat.', 1], smudge: ['Resists', 'Resists smudges, dirt and water.'], water: DROP, dust: DUST } },
    rock: { best: 'busy days and rough handling', g: ['green', .075], scratch: 5, night: [.15, '150,255,190'], f: { night: ['', 'Far fewer second lights in your lens from headlights and street lamps.'], glare: ['Reduced', 'Cuts distracting reflections. A light touch of colour can still show.'], blue: NOBLUE,
      scratch: ['High', 'Made for scratches: 3× more resistant than earlier Crizal coatings.', 1], smudge: ['High', 'Essilor’s best mix of scratch and smudge resistance.', 1], water: DROP, dust: DUST } },
    prevencia: { best: 'filtering blue-violet light', g: ['purple', .13], warm: 1, scratch: 16, night: [.17, '170,120,255'], f: { night: ['', 'Far fewer second lights in your lens. The faint ones that stay look purple.'], glare: ['Reduced, purple', 'Cuts distracting reflections. What is left looks purple, because blue-violet light is reflected away.'],
      blue: ['Filters 20%', 'Filters 20% of blue-violet light. That gives it a purple reflection and a slight warm tone.', 1], scratch: EVERYDAY, smudge: ['Resists', 'Resists smudges, so it is easier to clean.'], water: DROP, dust: DUST } },
    easy: { best: 'easy cleaning', g: ['green', .075], scratch: 16, clean: 1, night: [.15, '150,255,190'], f: { night: ['', 'Cuts distracting reflections from lights, so there are far fewer second lights in your lens.'], glare: ['Reduced', 'Cuts distracting reflections from lights. A light touch of colour can still show.'], blue: NOBLUE,
      scratch: EVERYDAY, smudge: ['Easiest to clean', 'The easiest Crizal to clean.', 1], water: DROP, dust: DUST } },
  };
  const FEAT = { glare: 'Reflections', night: 'Night driving', blue: 'Blue light', scratch: 'Scratches', smudge: 'Smudges', water: 'Water', dust: 'Dust' };
  /* Each side is painted on a canvas from the photo itself, so grease blurs the real view and drops bend it.
     Strength is illustrative. */
  const W = 960, H = 720, photos = {};
  const photo = (src) => photos[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function cover(g, im, dx = 0, dy = 0) { const k = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * k) / 2 + dx, (H - im.height * k) * .45 + dy, im.width * k, im.height * k); }
  const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  function blurred(g, im) {   // shrink and stretch: iPhone Safari has no canvas blur filter
    const c = document.createElement('canvas'); c.width = 80; c.height = 60; const t = c.getContext('2d'); t.imageSmoothingQuality = 'high'; t.scale(80 / W, 60 / H); cover(t, im);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); }
  function grease(g, im, r, n, crizal) {   // smears and fingerprints: a soft blurred copy of the view, seen through the print
    const soft = layer(), sg = soft.getContext('2d'), m = layer(), mg = m.getContext('2d');
    blurred(sg, im); sg.fillStyle = 'rgba(255,255,255,.16)'; sg.fillRect(0, 0, W, H);
    const spots = [[640, 250], [830, 480], [560, 520], [250, 230], [760, 120], [330, 560]];
    for (let i = 0; i < n; i++) { const [x, y] = crizal ? [300, 250] : spots[i], R = (crizal ? 46 : 92) + r() * 26;
      mg.save(); mg.translate(x, y); mg.rotate((r() - .5) * 1.6); mg.scale(.74, 1); mg.globalAlpha = crizal ? .3 : .95;
      const f = mg.createRadialGradient(0, 0, R * .2, 0, 0, R * 1.15); f.addColorStop(0, '#000'); f.addColorStop(.7, 'rgba(0,0,0,.8)'); f.addColorStop(1, 'transparent'); mg.fillStyle = f; mg.fillRect(-R * 1.3, -R * 1.3, R * 2.6, R * 2.6);
      mg.globalCompositeOperation = 'destination-out'; mg.lineWidth = R * .035;   // the ridges
      for (let k = 1; k < 15; k++) { mg.globalAlpha = .45; mg.beginPath(); mg.ellipse((r() - .5) * 3, R * .22, k * R * .07, k * R * .088, 0, Math.PI * .95, Math.PI * 2.05); mg.stroke(); }
      mg.restore(); }
    if (!crizal) { mg.save(); mg.globalAlpha = .12; mg.lineCap = 'round'; for (let k = 0; k < 9; k++) { mg.lineWidth = 92 - k * 9; mg.beginPath(); mg.moveTo(470, 380); mg.quadraticCurveTo(690, 330, 930, 330); mg.stroke(); } mg.restore(); }   // a wipe that only spread it
    sg.globalCompositeOperation = 'destination-in'; sg.drawImage(m, 0, 0); g.drawImage(soft, 0, 0);
  }
  function drop(g, im, soft, x, y, a, b) {   // a drop is a tiny lens: the view inside is upside down
    g.save(); g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = b * .4; g.shadowOffsetY = b * .18; g.fillStyle = 'rgba(120,126,132,.55)'; g.fill(); g.shadowColor = 'transparent'; g.clip(); g.globalAlpha = .7; g.drawImage(soft, 0, 0); g.globalAlpha = .34;
    g.translate(x, y); g.scale(1, -1); const k = Math.max(im.width, im.height), s = Math.max(a, b) * 2.6; g.drawImage(im, 0, im.height * .12, im.width, im.height * .7, -s * .6, -s / 2, s * 1.2, s); g.scale(1, -1); g.globalAlpha = 1;
    const v = g.createRadialGradient(0, -b * .1, b * .3, 0, 0, Math.max(a, b)); v.addColorStop(0, 'rgba(255,255,255,.08)'); v.addColorStop(.75, 'rgba(10,14,18,.08)'); v.addColorStop(1, 'rgba(10,14,18,.42)'); g.fillStyle = v; g.fillRect(-a, -b, a * 2, b * 2);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-a * .34, -b * .42, a * .17, b * .11, -.5, 0, 7); g.fill(); g.restore(); }
  /* Night: the same headlights on both sides. Light that bounces between the two faces of a lens makes a second, faint light
     on the opposite side of the lens centre: that ghost, a haze and a wider glow are what the coating reduces. */
  const LIGHTS = [[.309, .592, 15, 38, '255,250,232', 1], [.47, .594, 10, 25, '255,250,232', 1], [.6, .594, 8, 18, '255,250,232', 1], [.698, .583, 5, 11, '255,250,232', 1], [.845, .612, 5, 14, '255,58,40', .35]];   // x, y, size, half gap, colour, glow
  function night(g, [amt, tone], layerOnly) {
    const glow = (x, y, R, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.25, `rgba(${col},${a * .45})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [fx, fy, s, gap, col, k] of LIGHTS) for (const d of [-gap, gap]) { const x = fx * W + d, y = fy * H, gx = W - x, gy = .92 * H - y;   // ghost mirrored through the lens centre (.5, .46)
      if (layerOnly) { glow(gx, gy, s * 5, tone, amt * .55); glow(gx, gy, s * 1.7, tone, amt); glow(W * .5 + (gx - W * .5) * .55, gy - H * .07, s * 3.4, tone, amt * .4); }
      else { glow(x, y, s * 3.2, col, .95); glow(x, y, s * 1.3, '255,255,255', 1); glow(x, y, s * (5 + 9 * amt), col, (.14 + .2 * amt) * k);
        if (amt > .3) for (const t of [.35, 1.92, 3.49, 5.06]) { const q = g.createLinearGradient(x, y, x + Math.cos(t) * s * 15 * amt, y + Math.sin(t) * s * 15 * amt); q.addColorStop(0, `rgba(${col},${.4 * amt * k})`); q.addColorStop(1, `rgba(${col},0)`); g.strokeStyle = q; g.lineWidth = s * .22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * s * 15 * amt, y + Math.sin(t) * s * 15 * amt); g.stroke(); } } }
    if (layerOnly) { glow(W * .62, H * .4, W * .6, tone, amt * .22); glow(W * .2, H * .42, W * .5, tone, amt * .16); }
    g.restore(); }
  async function paint(cv) {
    const f = cv.dataset.f, id = cv.dataset.c, lv = id ? 1 : 0, bead = cv.dataset.bead, im = await photo(f === 'night' ? IMG.night : IMG.in), g = cv.getContext('2d'), r = rng(f.length * 977 + 7 + (bead ? 31 * bead : 0)), n = { scratch: id ? CZ[id].scratch : 70, smudge: id ? (CZ[id].clean ? 0 : 1) : 6, water: 70, dust: id ? 14 : 240 }[f] || 0;
    if (f === 'night') { const n2 = id ? CZ[id].night : ui.base === 'none' ? [.95, '255,255,255'] : [.42, '150,255,190']; if (!bead) cover(g, im); night(g, n2, !!bead); cv.classList.add('is-on'); return; }
    if (!bead) cover(g, im);
    if (f === 'smudge' && n) grease(g, im, r, n, lv > 0);
    const soft = layer(); if (f === 'water') blurred(soft.getContext('2d'), im);
    if (f === 'water') for (let i = 0; i < (bead ? 6 : lv ? 0 : n); i++) { const b = bead ? 5 + r() * 6 : 7 + r() * r() * 34; drop(g, im, soft, r() * W, bead ? r() * H * .8 : r() * H, b * (bead ? 1 : 1 + r() * .45), b); }
    if (f === 'scratch') { g.lineCap = 'round';
      for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, t = r() * 6.3, l = 30 + r() * 170, k = (r() - .5) * 26, o = (lv ? .3 : .5) * (.3 + r() * .7);
        const x2 = x + Math.cos(t) * l, y2 = y + Math.sin(t) * l, q = g.createLinearGradient(x, y, x2, y2); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, `rgba(255,255,255,${o})`); q.addColorStop(1, 'rgba(255,255,255,0)');
        g.strokeStyle = q; g.lineWidth = .6 + r() * 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + k, (y + y2) / 2 - k, x2, y2); g.stroke(); }
      if (!lv) { const h = g.createRadialGradient(560, 90, 10, 560, 90, 420); h.addColorStop(0, 'rgba(255,255,255,.3)'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(0, 0, W, H); } }   // scratches scatter the ceiling light
    if (f === 'dust') for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, R = .7 + r() * r() * 4.2, o = .25 + r() * .5; g.save(); g.fillStyle = g.strokeStyle = `rgba(250,247,240,${o})`; if (R > 2.6) { const d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, `rgba(250,247,240,${o})`); d.addColorStop(1, 'rgba(250,247,240,0)'); g.fillStyle = d; } g.beginPath();
      if (i % 19 === 0) { g.lineWidth = 1.2; g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 12 * r(), x + 26 + r() * 14, y + 10 * r()); g.stroke(); } else { g.ellipse(x, y, R, R * (.6 + r() * .4), r() * 3, 0, 7); g.fill(); } g.restore(); }
    cv.classList.add('is-on');
  }
  // Five blue-violet rays meet the lens. Prevencia turns one in five back (20%); the others let all five through.
  const rays = (on) => `<svg class="sim__rays" viewBox="0 0 400 96" role="img" aria-label="${on ? 'One in five blue-violet rays is reflected away' : 'All five blue-violet rays pass through'}">
    <path d="M196 4Q218 48 196 92L204 92Q228 48 204 4Z" fill="${on ? '#fbf0c9' : '#eef3f4'}" stroke="#8a8274"/>${[0, 1, 2, 3, 4].map((i) => { const y = 14 + i * 17, back = on && i === 1, d = back ? `M0 ${y + 14}L207 ${y}L60 4` : `M0 ${y}H400`;
      return `<path d="${d}" fill="none" stroke="#6d3fd1" stroke-opacity=".28" stroke-width="2"/><circle r="4.5" fill="#6d3fd1"><animateMotion dur="2.6s" begin="${-i * .42}s" repeatCount="indefinite" path="${d}"/></circle>`; }).join('')}</svg>`;
  function crizalHTML(opts, pick, fmt) {
    const ORDER = Object.keys(CZ), list = opts.filter((o) => CZ[o.id]).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)); if (!list.length) return '';
    if (ui.ckey !== pick) { ui.ckey = pick; ui.coat = null; }
    const cur = list.find((o) => o.id === (ui.coat || pick)) || list[0], c = CZ[cur.id], f = ui.feat;
    const cv = (id, bead) => `<canvas width="${W}" height="${H}" data-f="${f}" data-c="${id}"${bead ? ` data-bead="${bead}" class="${f === 'night' ? 'sim__drift' : 'sim__bead'}"` : ''} aria-hidden="true"></canvas>`;
    const ghost = ([tone, o]) => `<img class="sim__ghost sim__ghost--${tone}" src="${IMG.out}" alt="" style="--o:${o}"><i class="sim__flare sim__flare--${tone}" style="--o:${Math.min(1, o * 3.2)}"></i>`;
    const left = cv(cur.id) + (c.warm ? `<i class="sim__warm"${f === 'night' ? ' style="opacity:.45"' : ''}></i>` : '') + (f === 'glare' ? ghost(c.g) : f === 'blue' && c.warm ? ghost([c.g[0], .08]) : f === 'water' ? cv(cur.id, 1) + cv(cur.id, 2) : f === 'night' ? cv(cur.id, 1) : '') + (c.warm && (f === 'glare' || f === 'blue') ? '<i class="sim__violet"></i>' : '');
    // No anti-reflective: white reflections are always there, whatever tab is open. 8% = 4% per surface of a 1.5 lens, ((1.5 - 1) / (1.5 + 1))² twice.
    const bare = ui.base === 'none', right = cv('') + (f === 'night' ? cv('', 1) : bare ? ghost(['white', f === 'glare' ? .42 : .2]) : f === 'glare' ? ghost(['green', .2]) : '');
    return `<p class="eyebrow sim__t">See the difference</p>
      <div class="choice-row">${list.map((o) => `<button class="tab" data-sim="coat" data-v="${o.id}" aria-pressed="${o === cur}">${esc(o.name.replace('Crizal ', ''))}</button>`).join('')}</div>
      <div class="pd__stage sim__stage" style="--x:${ui.x}%"><div class="pd__side">${left}</div><div class="pd__side pd__r">${right}</div>
        <span class="sim__tag">${esc(cur.name)}</span><span class="sim__tag sim__tag--r">${bare ? 'No anti-reflective' : 'Regular anti-reflective'}</span>
        <span class="pd__handle" aria-hidden="true">⟷</span><input type="range" min="0" max="100" value="${ui.x}" aria-label="Drag to compare ${esc(cur.name)} with a lens with ${bare ? 'no' : 'regular'} anti-reflective"></div>
      <div class="choice-row sim__base"><span>Compare with</span>${[['ar', 'Regular anti-reflective'], ['none', 'No anti-reflective']].map(([v, n]) => `<button class="tab" data-sim="base" data-v="${v}" aria-pressed="${ui.base === v}">${n}</button>`).join('')}</div>
      <div class="choice-row">${Object.entries(FEAT).map(([id, n]) => `<button class="tab" data-sim="feat" data-v="${id}" aria-pressed="${f === id}">${n}</button>`).join('')}</div>
      <p class="sim__say" role="status"><b>${FEAT[f]}:</b> ${c.f[f][1]}${bare && f === 'glare' ? ' With no anti-reflective, a standard 1.5 lens bounces back about 8% of the light.' : bare && f === 'night' ? ' With no anti-reflective, headlights bounce inside the lens and show up as second lights.' : ''}</p>
      ${f === 'blue' ? rays(!!c.warm) : ''}
      <p class="sim__best">${esc(cur.name)} is best for <b>${c.best}</b>.</p>
      <dl class="sim__facts">${Object.entries(FEAT).filter(([id]) => c.f[id][0]).map(([id, n]) => `<div${c.f[id][2] ? ' class="top"' : ''}><dt>${n}</dt><dd>${c.f[id][0]}</dd></div>`).join('')}<div><dt>UV from behind</dt><dd>Protects</dd></div></dl>
      <button class="tab sim__pick" data-sim="pick" data-step="coat" data-id="${cur.id}"${cur.id === pick ? ' disabled' : ''}>${cur.id === pick ? 'This is your choice ✓' : `Choose ${esc(cur.name)} · +${fmt(cur.price)}`}</button>
      <p class="fine">Pictures are simulated and made stronger so you can see it; the lens on the right is an example, not a lab test. Facts from Essilor. ${f === 'night' ? 'A coating cuts reflections in your lenses, but it cannot remove all glare from headlights.' : 'Blue-violet light means 400 to 455 nm.'}</p>`;
  }

  // One listener per rendered box. redraw = draw only this box again; onPick(step, option id, colour) = a real choice.
  function wire(box, redraw, onPick) {
    const st = box.querySelector('.sim__stage'); if (!st) return;
    st.querySelectorAll('canvas').forEach((c) => paint(c).catch(() => {}));
    st.querySelector('input').addEventListener('input', (e) => { st.classList.remove('sim--sweep'); ui.x = +e.target.value; st.style.setProperty('--x', ui.x + '%'); });
    box.querySelectorAll('[data-sim]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.sim;
      if (k === 'pick') return onPick(b.dataset.step, b.dataset.id, b.dataset.ch);
      ui[k] = b.dataset.v; if (k === 'trans') ui.tint = null;
      redraw(); const now = box.querySelector('.sim__stage'); if (k !== 'tint') now.classList.add('sim--sweep');
      const again = box.querySelector(`[data-sim="${k}"][aria-pressed="true"]`); if (again) again.focus({ preventScroll: true });
    }));
  }
  return { trans, transHTML, crizalHTML, wire };
})();
