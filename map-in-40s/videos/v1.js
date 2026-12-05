// Video 1: Sudan Has More Pyramids Than Egypt
(function () {
  const { W, H, CY, C, clamp, lerp, ease, easeOut, prog, env, rng, camPath, makeProj, background, drawMap, polyline, label, headline, roundRect } = E;
  const clips = [
    { start: 0.3, dur: 4.05, text: 'Everyone thinks Egypt has the most pyramids in the world. Wrong.' },
    { start: 10.3, dur: 7.98, text: 'Sudan has almost twice as many. Around two hundred and fifty-five, compared to about one hundred and thirty-eight in Egypt.' },
    { start: 20.3, dur: 4.35, text: 'They were built by the Kingdom of Kush, not by Egypt. But here is the twist.' },
    { start: 30.3, dur: 8.73, text: "Most of Sudan's are only six to thirty metres tall. Sudan wins on number. Egypt wins on size. Which would you visit first?" },
  ];
  const cam = camPath([
    { t: 0, lon: -10, lat: 12, R: 410 },
    { t: 2.6, lon: 18, lat: 18, R: 430 },
    { t: 4.3, lon: 30.2, lat: 26.6, R: 2700 },
    { t: 10.2, lon: 30.6, lat: 26.2, R: 2800 },
    { t: 11.8, lon: 31.0, lat: 21.0, R: 2350 },
    { t: 20.2, lon: 31.4, lat: 20.6, R: 2400 },
    { t: 22.0, lon: 32.6, lat: 18.0, R: 5200 },
    { t: 30.0, lon: 33.0, lat: 17.6, R: 5600 },
  ]);
  // Approximate Nile course (Lake Victoria outlet → Mediterranean), lon/lat
  const nile = [[33.2, 0.4], [32.9, 1.6], [32.3, 2.3], [31.6, 3.6], [31.6, 4.85], [31.4, 6.2], [30.8, 7.6], [30.6, 9.4], [31.65, 9.6], [32.2, 11.0], [32.5, 13.2], [32.53, 15.6], [33.2, 16.6], [33.98, 17.7], [33.7, 18.6], [33.3, 19.5], [32.2, 19.0], [31.0, 18.6], [30.48, 19.17], [30.4, 20.4], [31.35, 21.8], [32.4, 22.9], [32.9, 24.09], [32.6, 25.3], [32.64, 25.69], [32.72, 26.16], [31.9, 26.6], [31.18, 27.18], [30.8, 28.1], [31.2, 29.5], [31.23, 30.04], [31.0, 30.6], [30.9, 31.4]];
  const blueNile = [[37.3, 11.6], [36.0, 11.3], [35.0, 11.8], [34.4, 12.6], [33.6, 13.6], [32.9, 14.8], [32.53, 15.6]];
  function cluster(sites, seed) {
    const r = rng(seed), out = [];
    for (const [lon, lat, n, sp] of sites) for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * sp;
      out.push([lon + Math.cos(a) * d * 2.2, lat + Math.sin(a) * d * 1.8, 0.75 + r() * 0.5]);
    }
    return out;
  }
  // Sudan: 51 icons (~255 / 5); Egypt: 28 icons (~138 / 5). Sites: Meroë, Nuri, El-Kurru, Jebel Barkal, Sedeinga | Giza, Saqqara, Abusir, Dahshur, Meidum, Lahun/Hawara
  const sudanPyr = cluster([[33.75, 16.94, 20, 0.55], [31.92, 18.56, 10, 0.32], [31.6, 18.25, 6, 0.25], [31.83, 18.85, 6, 0.25], [30.29, 20.55, 9, 0.4]], 11);
  const egyptPyr = cluster([[31.13, 29.98, 6, 0.18], [31.22, 29.87, 9, 0.2], [31.2, 29.92, 4, 0.12], [31.21, 29.79, 3, 0.12], [31.16, 29.39, 3, 0.15], [30.9, 29.27, 3, 0.15]], 23);

  function pyrIcon(ctx, x, y, s, k) {
    if (k <= 0) return;
    const sc = s * (k < 1 ? easeOut(k) * (1 + 0.25 * Math.sin(k * Math.PI)) : 1);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(12, 6); ctx.lineTo(-12, 6); ctx.closePath(); ctx.fillStyle = '#fff3c4'; ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(12, 6); ctx.lineTo(2, 6); ctx.closePath(); ctx.fillStyle = '#7a4e12'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(12, 6); ctx.lineTo(-12, 6); ctx.closePath(); ctx.strokeStyle = '#3d2604'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  function meroeScene(ctx, x, y, w, h, t) {
    ctx.save(); roundRect(x, y, w, h, 30); ctx.clip();
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#3a2b5c'); sky.addColorStop(0.45, '#e07a4a'); sky.addColorStop(0.7, '#f6b65c'); sky.addColorStop(1, '#f6c27a');
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
    const sunX = x + w * 0.78, sunY = y + h * 0.56;
    const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 160); sg.addColorStop(0, 'rgba(255,240,200,1)'); sg.addColorStop(0.15, 'rgba(255,220,150,0.9)'); sg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
    const pan = (t - 21.5) * 10;
    const ground = y + h * 0.74;
    // far dunes
    ctx.fillStyle = '#d99a55'; ctx.beginPath(); ctx.moveTo(x, ground);
    for (let i = 0; i <= w; i += 20) ctx.lineTo(x + i, ground - 18 - Math.sin((i + pan * 0.5) * 0.012) * 14);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.fill();
    // steep Nubian pyramids (slope ~70°)
    const pyrs = [[0.1, 120], [0.2, 170], [0.31, 140], [0.42, 210], [0.53, 160], [0.62, 190], [0.72, 120], [0.84, 150], [0.94, 105]];
    for (const [fx, ph] of pyrs) {
      const px = x + fx * w - pan, base = ground - 10, hw = ph / 2.75;
      ctx.beginPath(); ctx.moveTo(px, base - ph); ctx.lineTo(px + hw, base); ctx.lineTo(px - hw, base); ctx.closePath();
      ctx.fillStyle = '#8a5a34'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(px, base - ph); ctx.lineTo(px - hw, base); ctx.lineTo(px - hw * 0.15, base); ctx.closePath();
      ctx.fillStyle = '#d79a5a'; ctx.fill();
    }
    // near dunes
    ctx.fillStyle = '#c9843f'; ctx.beginPath(); ctx.moveTo(x, y + h);
    for (let i = 0; i <= w; i += 20) ctx.lineTo(x + i, ground + 30 - Math.sin((i + pan) * 0.009 + 1) * 22);
    ctx.lineTo(x + w, y + h); ctx.fill();
    ctx.restore();
    ctx.save(); roundRect(x, y, w, h, 30); ctx.strokeStyle = 'rgba(245,197,24,0.95)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    label('MEROË, SUDAN', x + 34, y + 52, { size: 34, align: 'left', stroke: 6 });
  }

  function scaleScene(ctx, t, alpha) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = '#070c18'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(80,120,200,0.12)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const gy = 1290;
    const z = ease(prog(t, 34.9, 36.6));
    const s = lerp(8.6, 2.45, z), fx = lerp(52, 207, z);
    const X = (m) => W / 2 + (m - fx) * s, Y = (m) => gy - m * s;
    // Nubian cluster (steep, 6–30 m)
    const nub = [[4, 6], [14, 14], [27, 30], [42, 9], [55, 22], [70, 12], [84, 26], [98, 18], [108, 8]];
    for (const [mx, mh] of nub) {
      const hw = mh / 2.75;
      ctx.beginPath(); ctx.moveTo(X(mx), Y(mh)); ctx.lineTo(X(mx + hw), Y(0)); ctx.lineTo(X(mx - hw), Y(0)); ctx.closePath(); ctx.fillStyle = '#b07a3e'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(X(mx), Y(mh)); ctx.lineTo(X(mx - hw), Y(0)); ctx.lineTo(X(mx - hw * 0.1), Y(0)); ctx.closePath(); ctx.fillStyle = '#e0a964'; ctx.fill();
    }
    // Great Pyramid of Giza (~139 m today, base ~230 m, slope ~52°)
    const gx = 300, gh = 139, ghw = 115;
    ctx.beginPath(); ctx.moveTo(X(gx), Y(gh)); ctx.lineTo(X(gx + ghw), Y(0)); ctx.lineTo(X(gx - ghw), Y(0)); ctx.closePath(); ctx.fillStyle = '#a8763f'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(gx), Y(gh)); ctx.lineTo(X(gx - ghw), Y(0)); ctx.lineTo(X(gx - ghw * 0.05), Y(0)); ctx.closePath(); ctx.fillStyle = '#e6b673'; ctx.fill();
    // yellow ground line
    ctx.shadowColor = C.yellow; ctx.shadowBlur = 18; ctx.fillStyle = C.yellow; ctx.fillRect(0, gy, W, 6); ctx.shadowBlur = 0;
    // height markers for Nubian (before zoom-out)
    const mk = env(t, 30.9, 35.2, 0.4, 0.4);
    if (mk > 0) {
      for (const [mx, mh, txt] of [[4, 6, '6 m'], [27, 30, '30 m']]) {
        ctx.globalAlpha = alpha * mk; ctx.strokeStyle = C.yellow; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(X(mx) - 40, Y(mh)); ctx.lineTo(X(mx) + 80, Y(mh)); ctx.stroke(); ctx.setLineDash([]);
        label(txt, X(mx) + 80, Y(mh) - 34, { size: 40, alpha: alpha * mk, color: C.yellow });
      }
    }
    const gk = prog(t, 36.2, 36.8);
    if (gk > 0) {
      label('GIZA ~139 m', X(gx), Y(gh) - 50, { size: 46, alpha: alpha * gk, color: C.yellow });
      label('NUBIAN PYRAMIDS', X(52), Y(30) - 60, { size: 34, alpha: alpha * gk });
    }
    // number vs size badges
    const b1 = prog(t, 33.6, 34.0), b2 = prog(t, 35.3, 35.7);
    ctx.globalAlpha = 1;
    if (b1 > 0) badge(ctx, 'SUDAN', 'NUMBER ✓', 300, 470, alpha * b1);
    if (b2 > 0) badge(ctx, 'EGYPT', 'SIZE ✓', 780, 470, alpha * b2);
    ctx.restore();
  }
  function badge(ctx, a, b, x, y, al) {
    ctx.save(); ctx.globalAlpha = al;
    ctx.fillStyle = 'rgba(8,12,24,0.85)'; ctx.strokeStyle = C.yellow; ctx.lineWidth = 4;
    roundRect(x - 200, y - 85, 400, 170, 28); ctx.fill(); ctx.stroke(); ctx.restore();
    label(a, x, y - 32, { size: 52, alpha: al, color: C.yellow });
    label(b, x, y + 36, { size: 46, alpha: al });
  }

  window.VIDEO = {
    duration: 41.6, endCardAt: 40.0, clips,
    scene(ctx, t) {
      background(t);
      const c = cam(t);
      const proj = makeProj(c);
      // tilt for clip 3
      const tilt = ease(prog(t, 20.2, 22.0));
      ctx.save();
      if (tilt > 0) { ctx.translate(W / 2, CY); ctx.scale(1, lerp(1, 0.62, tilt)); ctx.translate(-W / 2, -CY); }
      const egyptA = t < 10.5 ? easeOut(prog(t, 4.4, 5.0)) : lerp(1, 0.55, prog(t, 10.5, 11.2));
      const sudanA = easeOut(prog(t, 10.9, 11.6));
      drawMap(proj, t, {
        highlight: [
          { name: 'Egypt', amount: egyptA, lift: 10, color: t > 10.5 ? '#c9a227' : C.yellow, colorTop: t > 10.5 ? '#d8b84a' : '#ffe066' },
          { name: 'Sudan', amount: sudanA, lift: 14 },
        ],
      });
      // Nile
      const nk = prog(t, 10.4, 12.4);
      if (nk > 0) { polyline(proj, nile, '#57b8ff', 5, nk, 16); polyline(proj, blueNile, '#57b8ff', 3.5, nk, 10); }
      // country labels
      const pE = proj([29.5, 27.2]), pS = proj([29.8, 15.6]);
      if (pE && t < 20.2) label('EGYPT', pE[0], pE[1], { size: 44, alpha: t < 10 ? env(t, 5.0, 6.2, 0.4, 0.3) : env(t, 10.5, 20.2, 0.4, 0.4) });
      if (pS && t < 20.2) label('SUDAN', pS[0], pS[1], { size: 50, alpha: env(t, 11.4, 20.2, 0.4, 0.4) });
      // pyramid icons
      const iconS = clamp(c.R / 950, 1.4, 3.6);
      sudanPyr.forEach((p, i) => { const q = proj([p[0], p[1]]); if (q) pyrIcon(ctx, q[0], q[1], iconS * p[2], prog(t, 12.2 + i * 0.045, 12.6 + i * 0.045)); });
      egyptPyr.forEach((p, i) => { const q = proj([p[0], p[1]]); if (q) pyrIcon(ctx, q[0], q[1], iconS * p[2], prog(t, 15.4 + i * 0.05, 15.8 + i * 0.05)); });
      ctx.restore();
      // red X over Egypt (clip 1)
      const xk = env(t, 6.2, 9.6, 0.6, 0.6);
      if (xk > 0) {
        const pc = proj([29.8, 26.8]);
        if (pc) {
          const L = 230 * ease(prog(t, 6.2, 6.9));
          ctx.save(); ctx.globalAlpha = xk; ctx.strokeStyle = 'rgba(255,70,70,0.95)'; ctx.lineWidth = 26; ctx.lineCap = 'round';
          ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 40;
          ctx.beginPath(); ctx.moveTo(pc[0] - L, pc[1] - L); ctx.lineTo(pc[0] + L, pc[1] + L);
          ctx.moveTo(pc[0] + L, pc[1] - L); ctx.lineTo(pc[0] - L, pc[1] + L); ctx.stroke(); ctx.restore();
        }
      }
      // Meroë inset (clip 3)
      const ik = env(t, 21.4, 30.0, 0.5, 0.5);
      if (ik > 0) {
        ctx.save(); ctx.globalAlpha = ik;
        const k = easeOut(prog(t, 21.4, 22.0)); const w = 940, h = 560, x = (W - w) / 2, y = 1000 - (1 - k) * 40;
        ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40;
        meroeScene(ctx, x, y - h / 2 + 40, w, h, t);
        ctx.restore();
      }
      // scale comparison (clip 4)
      scaleScene(ctx, t, ease(prog(t, 29.7, 30.4)));
      // headlines
      if (t > 4.6 && t < 10) headline([{ t: 'EGYPT?', c: C.yellow }, { t: '✕', c: '#ff4d4d' }], 4.6, t);
      else if (t >= 12.3 && t < 15.6) headline([{ t: 'SUDAN ~255', c: C.yellow }], 12.3, t);
      else if (t >= 15.6 && t < 20) headline([{ t: 'SUDAN ~255', c: C.yellow }, { t: '·' }, { t: 'EGYPT ~138' }], 15.6, t);
      else if (t >= 20.5 && t < 29.7) headline([{ t: 'KINGDOM OF KUSH', c: C.yellow }], 20.5, t);
      else if (t >= 30.6 && t < 40) headline([{ t: '6–30 m TALL', c: C.yellow }], 30.6, t);
    },
  };
})();
