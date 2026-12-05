// Map in 40 Seconds – shared deterministic map renderer (canvas 1080x1920).
// Each video sets window.VIDEO = {duration, camera(t), scene(ctx,t,E), clips:[...], endCard}.
(function () {
  const W = 1080, H = 1920, CY = 820;
  const C = {
    space: '#060a14', land: '#2B2F36', landTop: '#3a4049', ocean: '#1F6FB2', oceanDeep: '#164f82',
    border: 'rgba(210,216,226,0.55)', yellow: '#F5C518', yellowSoft: '#ffe27a', white: '#f4f6fb', red: '#ff3b3b',
  };
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const topo = window.TOPO;
  const countries = topojson.feature(topo, topo.objects.countries).features;
  const byName = {};
  for (const f of countries) byName[f.properties.name] = f;
  const borders = topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b);
  const land = topojson.merge(topo, topo.objects.countries.geometries);

  // ---------- helpers ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const env = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(prog(t, a, a + fi), 1 - prog(t, b - fo, b));
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  // camera keyframes: [{t, lon, lat, R}] -> interpolated with easing; R interpolated in log space
  function camPath(keys) {
    return (t) => {
      if (t <= keys[0].t) return keys[0];
      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i], b = keys[i + 1];
        if (t <= b.t) {
          const k = ease((t - a.t) / (b.t - a.t));
          return { lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), R: Math.exp(lerp(Math.log(a.R), Math.log(b.R), k)) };
        }
      }
      return keys[keys.length - 1];
    };
  }
  const stars = (() => { const r = rng(7); return Array.from({ length: 160 }, () => [r() * W, r() * H, r() * 1.6 + 0.3, r()]); })();

  function makeProj(cam) {
    return d3.geoOrthographic().rotate([-cam.lon, -cam.lat]).scale(cam.R).translate([W / 2, CY]).clipAngle(90).precision(0.3);
  }

  function background(t) {
    ctx.fillStyle = C.space; ctx.fillRect(0, 0, W, H);
    for (const [x, y, s, p] of stars) {
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.8 + p * 6));
      ctx.fillStyle = '#cfd8ff'; ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(W / 2, CY, 200, W / 2, CY, 1300);
    g.addColorStop(0, 'rgba(20,40,80,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  // Draw the base map. opts.highlight: [{name, amount(0..1), lift(px), color}]
  function drawMap(proj, t, opts = {}) {
    const path = d3.geoPath(proj, ctx);
    const R = proj.scale();
    // ocean sphere
    ctx.save();
    ctx.beginPath(); path({ type: 'Sphere' });
    const og = ctx.createRadialGradient(W / 2 - R * 0.35, CY - R * 0.4, R * 0.1, W / 2, CY, R * 1.05);
    og.addColorStop(0, '#2a85cf'); og.addColorStop(0.7, C.ocean); og.addColorStop(1, C.oceanDeep);
    ctx.fillStyle = og; ctx.fill();
    ctx.clip();
    // faint animated ripples (screen-space bands)
    ctx.globalAlpha = 0.06; ctx.strokeStyle = '#bfe3ff'; ctx.lineWidth = 2;
    for (let y = -40; y < H + 40; y += 46) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.012 + t * 1.3 + y * 0.05) * 6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // land with top light
    ctx.beginPath(); path(land);
    const lg = ctx.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, C.landTop); lg.addColorStop(0.6, C.land); lg.addColorStop(1, '#23272d');
    ctx.fillStyle = lg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; ctx.stroke();
    // extra polygons (e.g. custom regions) drawn before borders
    if (opts.under) opts.under(path);
    // borders
    ctx.beginPath(); path(borders);
    ctx.strokeStyle = C.border; ctx.lineWidth = Math.max(0.8, Math.min(2.2, R / 1400)); ctx.stroke();
    ctx.restore();
    // highlights (raised, glowing) – drawn outside clip so lift can poke out slightly
    for (const h of opts.highlight || []) {
      const f = typeof h.name === 'string' ? byName[h.name] : h.feature;
      if (!f || h.amount <= 0) continue;
      const lift = (h.lift ?? 10) * h.amount;
      ctx.save();
      ctx.beginPath(); path({ type: 'Sphere' }); ctx.clip();
      // shadow
      ctx.globalAlpha = 0.55 * h.amount;
      ctx.beginPath(); path(f); ctx.fillStyle = '#000'; ctx.filter = 'blur(8px)'; ctx.fill(); ctx.filter = 'none';
      ctx.translate(0, -lift);
      // glow + fill
      ctx.globalAlpha = h.amount;
      ctx.shadowColor = h.glow || 'rgba(245,197,24,0.85)'; ctx.shadowBlur = 40;
      ctx.beginPath(); path(f);
      const yg = ctx.createLinearGradient(0, CY - R * 0.3, 0, CY + R * 0.3);
      yg.addColorStop(0, h.colorTop || '#ffe066'); yg.addColorStop(1, h.color || C.yellow);
      ctx.fillStyle = yg; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
    // atmosphere rim
    if (R < 1400) {
      ctx.save();
      const rg = ctx.createRadialGradient(W / 2, CY, R * 0.98, W / 2, CY, R * 1.12);
      rg.addColorStop(0, 'rgba(90,170,255,0.45)'); rg.addColorStop(1, 'rgba(90,170,255,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(W / 2, CY, R * 1.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    return path;
  }

  function polyline(proj, coords, color, width, frac = 1, glow = 14) {
    const n = Math.max(2, Math.floor(coords.length * frac));
    const pts = coords.slice(0, n).map((c) => proj(c)).filter(Boolean);
    if (pts.length < 2) return;
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = glow;
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.restore();
  }

  function label(text, x, y, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `${o.weight || 800} ${o.size || 40}px Inter`;
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = o.stroke ?? 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineJoin = 'round';
    if (o.letter) ctx.letterSpacing = o.letter + 'px';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = o.color || C.white; ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Headline "chip" at the top (on-screen text from the script). Segments: [{t:'SUDAN ~255', c:'#F5C518'}, ...]
  function headline(segs, t0, t, y = 250) {
    const k = easeOut(prog(t, t0, t0 + 0.35));
    if (k <= 0) return;
    ctx.save();
    ctx.font = '900 66px Inter';
    const parts = segs.map((s) => ({ ...s, w: ctx.measureText(s.t).width }));
    const gap = 26, total = parts.reduce((a, p) => a + p.w, 0) + gap * (parts.length - 1);
    const padX = 44, boxW = Math.min(W - 60, total + padX * 2), boxH = 116;
    const sc = Math.min(1, (W - 60 - padX * 2) / total);
    ctx.translate(W / 2, y + (1 - k) * 30); ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(8,12,24,0.82)'; ctx.strokeStyle = 'rgba(245,197,24,0.9)'; ctx.lineWidth = 4;
    roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 28); ctx.fill(); ctx.stroke();
    ctx.scale(sc, sc);
    let x = -total / 2; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    for (const p of parts) { ctx.fillStyle = p.c || C.white; ctx.fillText(p.t, x, 4); x += p.w + gap; }
    ctx.restore();
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // Captions: lines of <=26 chars, 2 lines per card, timed by character share across the spoken span.
  function buildCaptions(clips) {
    const cards = [];
    for (const c of clips) {
      const words = c.text.split(/\s+/); const lines = []; let cur = '';
      for (const w of words) { if ((cur + ' ' + w).trim().length > 26) { lines.push(cur.trim()); cur = w; } else cur = (cur + ' ' + w).trim(); }
      if (cur) lines.push(cur);
      const groups = []; for (let i = 0; i < lines.length; i += 2) groups.push(lines.slice(i, i + 2));
      const total = groups.reduce((a, g) => a + g.join(' ').length, 0);
      let s = c.start;
      for (const g of groups) { const d = c.dur * g.join(' ').length / total; cards.push({ a: s, b: s + d, lines: g }); s += d; }
    }
    return cards;
  }
  function drawCaptions(cards, t) {
    const card = cards.find((c) => t >= c.a && t < c.b + 0.15);
    if (!card) return;
    const k = easeOut(prog(t, card.a, card.a + 0.15));
    ctx.save(); ctx.globalAlpha = k;
    ctx.font = '800 58px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    card.lines.forEach((ln, i) => {
      const y = 1560 + i * 78 + (1 - k) * 12;
      const w = ctx.measureText(ln).width + 40;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(W / 2 - w / 2, y - 38, w, 76, 16); ctx.fill();
      ctx.fillStyle = C.white; ctx.fillText(ln, W / 2, y + 2);
    });
    ctx.restore();
  }

  function endCard(t, t0) {
    const k = ease(prog(t, t0, t0 + 0.4));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k * 0.92; ctx.fillStyle = C.space; ctx.fillRect(0, 0, W, H); ctx.restore();
    label('Which country', W / 2, 860, { size: 92, alpha: k, weight: 900 });
    label('should I map next?', W / 2, 970, { size: 92, alpha: k, weight: 900, color: C.yellow });
    label('Comment below 👇', W / 2, 1120, { size: 50, alpha: k * prog(t, t0 + 0.3, t0 + 0.7), weight: 700 });
  }

  window.E = { W, H, CY, C, ctx, byName, countries, clamp, lerp, ease, easeOut, prog, env, rng, camPath, makeProj, background, drawMap, polyline, label, headline, roundRect, buildCaptions, drawCaptions, endCard };

  window.renderFrame = function (t) {
    const V = window.VIDEO;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    V.scene(ctx, t, E);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!V._cards) V._cards = buildCaptions(V.clips);
    if (t < V.endCardAt) drawCaptions(V._cards, t);
    endCard(t, V.endCardAt);
  };
})();
