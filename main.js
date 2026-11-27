// language: ?lang= > the visitor's choice (PT/EN switch) > the browser (pt-* = Portuguese, anything else = English)
let savedLang = null; try { savedLang = localStorage.getItem("joyboy-lang"); } catch (e) {}
const LANG = (new URLSearchParams(location.search).get("lang") || savedLang || (/^pt\b/i.test(navigator.language || "") ? "pt" : "en")) === "pt" ? "pt" : "en";
// the PT / EN switch at the top: remembers the choice in this browser and reloads in that language
document.querySelectorAll(".lang button").forEach(b => {
  b.setAttribute("aria-pressed", b.dataset.lang === LANG);
  b.addEventListener("click", () => { if (b.dataset.lang === LANG) return; try { localStorage.setItem("joyboy-lang", b.dataset.lang); } catch (e) {}
    const u = new URL(location.href); u.searchParams.delete("lang"); if (!savedLangWorks()) u.searchParams.set("lang", b.dataset.lang); location.replace(u); });
});
function savedLangWorks() { try { localStorage.setItem("joyboy-t", "1"); localStorage.removeItem("joyboy-t"); return true; } catch (e) { return false; } }
const L = (pt, en) => (LANG === "pt" ? pt : en);
if (LANG === "en") {
  document.documentElement.lang = "en";
  document.title = "joyboy · lo-fi village";
  document.querySelector('meta[name="description"]').content = "joyboy, video editor: a medieval lo-fi pixel-art village you walk through by scrolling.";
  document.querySelectorAll("[data-en]").forEach(el => { el.innerHTML = el.dataset.en; });
  document.querySelectorAll("[data-en-aria]").forEach(el => el.setAttribute("aria-label", el.dataset.enAria));
  document.querySelectorAll("[data-en-alt]").forEach(el => { el.alt = el.dataset.enAlt; });
}

(() => {
  const H = 300, GY = 250, WORLD = 2080;
  const STATIONS = [300, 568, 1048, 1318, 1668];
  const LAMPS = [400, 1180, 1610];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const NAMES = ["sky", "town", "ground", "tavern", "theater", "library", "board", "campfire", "house1", "house2", "lamp_c", "walk", "idle", "sit", "clap", "bunting", "cart", "edit"];

  Promise.all(NAMES.map(n => load(`assets/${n}.png`))).then(list => {
    const A = Object.fromEntries(NAMES.map((n, i) => [n, list[i]]));
    // street layout: [asset, worldX, flip]; each sits with its drawn bottom on the street line
    const BOTTOM = 254;
    const bottomOf = img => { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, img.width, img.height).data; for (let y = img.height - 1; y >= 0; y--) for (let k = 0; k < img.width; k++) if (d[(y * img.width + k) * 4 + 3] > 20) return y + 1; return img.height; };
    const PLACE = [["house1", 0], ["tavern", 150], ["theater", 440], ["house2", 700], ["library", 920], ["board", 1220], ["house1", 1420, true], ["campfire", 1612], ["house2", 1830, true]]
      .map(([n, x, flip]) => ({ img: A[n], x, flip, y: BOTTOM - bottomOf(A[n]) }));
    const lampY = BOTTOM - bottomOf(A.lamp_c) + 4;
    const PROPS = [{ img: A.clap, x: 104, y: BOTTOM + 6 - bottomOf(A.clap) }, { img: A.cart, x: 800, y: BOTTOM + 8 - bottomOf(A.cart) }];
    const BUNT = [[300, 44], [612, 30], [1150, 40], [1470, 46]];
    const F3 = { J: "001001001101010", O: "010101101101010", Y: "101101010010010", B: "110101110101110" };
    function word(str, x, y, col, sc) { let cx = x; for (const ch of str) { const gl = F3[ch]; for (let i = 0; i < 15; i++) if (gl[i] === "1") { g.fillStyle = col; g.fillRect(cx + (i % 3) * sc, y + ((i / 3) | 0) * sc, sc, sc); } cx += 4 * sc; } }

    const cv = document.getElementById("v"), g = cv.getContext("2d"), stage = document.getElementById("stage");
    let SC = 3, VW = 480;
    function fit() {
      const w = innerWidth, h = innerHeight;
      SC = w / h < .9 ? Math.max(1, Math.floor(w / 230)) : Math.max(2, Math.ceil(h / H));
      VW = Math.min(1100, Math.ceil(w / SC)); cv.width = VW; cv.height = H; cv.style.width = VW * SC + "px"; cv.style.height = H * SC + "px"; g.imageSmoothingEnabled = false;
    }
    addEventListener("resize", fit); fit();

    const flies = Array.from({ length: 34 }, () => ({ x: Math.random() * WORLD, y: 140 + Math.random() * 110, p: Math.random() * 6, s: .2 + Math.random() * .4 }));
    const motes = Array.from({ length: 10 }, () => ({ x: 0, y: 0, t: Math.random() }));
    const LIGHTS = [[277, 182, 40, "255,190,110", .26], [276, 140, 90, "255,170,90", .08], [467, 93, 26, "255,200,120", .28], [670, 93, 26, "255,200,120", .28],
      [1029, 145, 46, "255,190,110", .22], [1279, 160, 28, "255,200,120", .24], [1790, 203, 24, "255,200,120", .24], ...LAMPS.map(x => [x + 19, lampY + 45, 34, "255,200,120", .3])];
    const FIRE = [1730, 206];
    const HOT = [
      { id: "lute", x: 277, y: 200, w: 70, h: 54, tip: L("TOCAR LOFI", "PLAY LOFI") },
      { id: "film", x: 500, y: 108, w: 135, h: 100, tip: L("ASSISTIR COM SOM", "WATCH WITH SOUND") },
      { id: "books", x: 984, y: 133, w: 75, h: 85, tip: L("ABRIR PERGAMINHOS", "OPEN THE SCROLLS") },
      { id: "board", x: 1236, y: 120, w: 165, h: 134, tip: L("LER O QUADRO", "READ THE BOARD") },
      { id: "fire", x: 1708, y: 176, w: 54, h: 78, tip: L("COPIAR E-MAIL", "COPY E-MAIL") },
      { id: "log", x: 1650, y: 210, w: 56, h: 40, tip: L("SENTAR NO TRONCO", "SIT ON THE LOG") },
      { id: "clap", x: 116, y: 130, w: 86, h: 120, tip: L("ACAO!", "ACTION!") },
      { id: "cart", x: 810, y: 160, w: 140, h: 95, tip: L("ROLOS DE VOD", "VOD REELS") },
      ...LAMPS.map((x, i) => ({ id: "lamp", i, x: x + 9, y: lampY + 5, w: 32, h: 165, tip: L("APAGAR / ACENDER", "LIGHTS ON / OFF") }))
    ];
    const lampOff = new Set();
    let audio = null, playing = false, master, timer, step = 0, nextT = 0, noiseBuf;
    const vid = document.getElementById("screenv"); vid.play().catch(() => {});
    let sitState = 0, sitT = 0, camX = 0, charX = STATIONS[0], lastX = charX, facing = 1, walkD = 0, idleT = 0, t = 0, hover = null, slashes = [], atSt = 0, cutN = 0, rendered = false;

    function glow(x, y, r, rgb, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }

    const pDbg = new URLSearchParams(location.search).get("p");
    function targetX() {
      const tr = document.getElementById("track"), max = tr.offsetHeight - innerHeight;
      const p = pDbg !== null ? +pDbg : Math.min(1, Math.max(0, scrollY / Math.max(1, max)));
      const n = STATIONS.length, dwell = .08, walk = (1 - dwell * n) / (n - 1); let acc = 0;
      for (let i = 0; i < n; i++) { if (p <= acc + dwell) return STATIONS[i]; acc += dwell; if (i === n - 1) break;
        if (p <= acc + walk) { const f = (p - acc) / walk, e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; return STATIONS[i] + (STATIONS[i + 1] - STATIONS[i]) * e; } acc += walk; }
      return STATIONS[n - 1];
    }
    if (pDbg !== null) charX = targetX();

    const panels = [...document.querySelectorAll(".panel")], hint = document.getElementById("hint");
    const ph = document.getElementById("ph"), tc = document.getElementById("tc"), laneV = document.getElementById("laneV");
    const CLIPS = [[L("TAVERNA", "TAVERN"), "#e9b56a"], [L("TEATRO", "THEATRE") + " · SHACO X EZREAL", "#d9798f"], [L("BIBLIOTECA", "LIBRARY"), "#8fb7e8"], [L("MISSOES", "QUESTS"), "#c9a7ff"], ["RENDER", "#ff9a5a"]];
    const span0 = STATIONS[0], span1 = STATIONS[STATIONS.length - 1];
    const clips = CLIPS.map(([name, col], i) => { const b = document.createElement("button"); b.type = "button"; b.className = "clip"; b.textContent = name; b.style.background = col;
      const a = i ? (STATIONS[i - 1] + STATIONS[i]) / 2 : span0, z = i < STATIONS.length - 1 ? (STATIONS[i] + STATIONS[i + 1]) / 2 : span1;
      b.style.left = `calc(${(a - span0) / (span1 - span0) * 100}% + 1px)`; b.style.width = `calc(${(z - a) / (span1 - span0) * 100}% - 2px)`;
      b.onclick = () => { const n = STATIONS.length, dwell = .08, walk = (1 - dwell * n) / (n - 1), pp = i * (dwell + walk) + dwell / 2, tr = document.getElementById("track");
        scrollTo({ top: pp * (tr.offsetHeight - innerHeight), behavior: reduce ? "auto" : "smooth" }); };
      laneV.appendChild(b); return b; });
    document.getElementById("wave").innerHTML = Array.from({ length: 90 }, (_, k) => `<i style="height:${20 + Math.abs(Math.sin(k * .7) * Math.sin(k * .13)) * 80}%"></i>`).join("");
    function startRender() { rendered = true; const bar = document.getElementById("rbar"), txt = document.getElementById("rtxt"); let k = 0;
      const iv = setInterval(() => { k = Math.min(100, k + 3 + Math.random() * 5 | 0); bar.style.width = k + "%"; txt.textContent = k < 100 ? L(`RENDERIZANDO… ${k}%`, `RENDERING… ${k}%`) : L("RENDER CONCLUIDO · PRONTO PRA SUBIR", "RENDER DONE · READY TO UPLOAD");
        if (k >= 100) { clearInterval(iv); document.getElementById("mailrow").classList.remove("hide"); bubble(L("render pronto!", "render done!"), 1730, 178); } }, reduce ? 10 : 70); }
    // razor cursor (the editor's blade tool), drawn as pixels
    function razor(col) { const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d");
      const px = [[2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 10]]; x.fillStyle = "#1a1230"; px.forEach(([a, b]) => x.fillRect(a - 1, b, 3, 2));
      x.fillStyle = col; px.forEach(([a, b]) => x.fillRect(a, b, 1, 1)); x.fillStyle = "#1a1230"; x.fillRect(9, 9, 9, 9); x.fillStyle = "#c9c2e0"; x.fillRect(10, 10, 7, 7); x.fillStyle = "#ff6b6b"; x.fillRect(12, 12, 3, 3);
      return `url(${c.toDataURL()}) 2 2, crosshair`; }
    const CUR = razor("#ffffff"), CUR_HOT = razor("#ffd27a"); cv.style.cursor = CUR;

    function frame() {
      t++;
      const tg = targetX(); charX += (tg - charX) * .1; if (Math.abs(tg - charX) < .05) charX = tg;
      const dx = charX - lastX; lastX = charX;
      if (Math.abs(dx) > .06) { facing = dx > 0 ? 1 : -1; walkD += Math.abs(dx); idleT = 0; } else idleT++;
      camX = Math.max(0, Math.min(WORLD - VW, Math.round(charX - VW * .38)));

      // sky (slow parallax) with a violet night grade
      const skyX = -Math.round(camX * .04) % 640;
      for (let x = skyX; x < VW; x += 640) g.drawImage(A.sky, x, -46);
      g.globalCompositeOperation = "multiply"; g.fillStyle = "#b7a4f2"; g.fillRect(0, 0, VW, H); g.globalCompositeOperation = "source-over";
      // distant town, hazy
      const tw = A.town.width, tx = -Math.round(camX * .35) % tw;
      for (let x = tx - tw; x < VW + tw; x += tw) g.drawImage(A.town, x, 128);
      g.fillStyle = "rgba(48,36,92,.45)"; g.fillRect(0, 128, VW, 130);
      // street buildings
      PLACE.forEach(b => { const sx = b.x - camX; if (sx > VW || sx + b.img.width < 0) return;
        if (b.flip) { g.save(); g.translate(sx + b.img.width, b.y); g.scale(-1, 1); g.drawImage(b.img, 0, 0); g.restore(); } else g.drawImage(b.img, sx, b.y); });
      BUNT.forEach(([x, y]) => { const sx = x - camX; if (sx < VW && sx + 256 > 0) g.drawImage(A.bunting, sx, y + Math.round(Math.sin(t / 30 + x) * 1)); });
      PROPS.forEach(pr => { const sx = pr.x - camX; if (sx < VW && sx + pr.img.width > 0) g.drawImage(pr.img, sx, pr.y); });
      { const sx = PROPS[0].x - camX; if (sx > -120 && sx < VW) { word("JOYBOY", sx + 24, PROPS[0].y + 66, "#2a1a10", 2); word("JOYBOY", sx + 24, PROPS[0].y + 65, "#f3dfb0", 2); } }
      // the opening playing on the theatre cloth, crushed to the pixel grid
      const fx = 500 - camX; if (fx < VW && fx + 135 > 0) { if (vid.readyState >= 2) g.drawImage(vid, fx, 120, 135, 76); g.fillStyle = "rgba(20,10,30,.18)"; for (let y = 120; y < 196; y += 2) g.fillRect(fx, y, 135, 1); }
      LAMPS.forEach(x => g.drawImage(A.lamp_c, x - camX, lampY));
      // ground, tiled
      const gw = A.ground.width; for (let x = -((camX) % gw) - gw; x < VW + gw; x += gw) g.drawImage(A.ground, x, 246);

      // the bard
      // sitting on the campfire log: sit down (frames 1-4), stay nodding (5-8), stand up when the page scrolls away
      if (sitState === 1 && Math.abs(targetX() - STATIONS[4]) > 4) { sitState = 2; sitT = 0; }
      if (sitState) sitT++;
      if (sitState === 2 && sitT > 24) sitState = 0;
      const walking = !sitState && idleT < 5, editing = !sitState && !walking && idleT > 40;
      let sheet, cell, fi, ox, oy;
      if (sitState === 1) { sheet = A.sit; cell = 124; ox = 60; oy = 105; fi = sitT < 24 ? 1 + Math.floor(sitT / 6) : 5 + Math.floor((sitT - 24) / 10) % 4; }
      else if (sitState === 2) { sheet = A.sit; cell = 124; ox = 60; oy = 105; fi = Math.max(0, 4 - Math.floor(sitT / 6)); }
      else if (walking) { sheet = A.walk; cell = 88; fi = Math.floor(walkD / 7) % 6; ox = 44; oy = 84; }
      else if (editing) { sheet = A.edit; cell = 124; fi = 1 + Math.floor(t / 6) % 8; ox = 60; oy = 105; }
      else { sheet = A.idle; cell = 88; fi = Math.floor(t / 9) % 4; ox = 44; oy = 84; }
      const px = Math.round(charX - camX) - ox, py = 262 - oy, cx0 = Math.round(charX - camX);
      g.fillStyle = "rgba(10,6,20,.45)"; g.fillRect(cx0 - 14, 260, 28, 3);
      if (facing < 0) { g.save(); g.translate(px + cell, py); g.scale(-1, 1); g.drawImage(sheet, fi * cell, 0, cell, cell, 0, 0, cell, cell); g.restore(); }
      else g.drawImage(sheet, fi * cell, 0, cell, cell, px, py, cell, cell);
      if (editing) { // the timeline he edits, floating in the air like a spell
        const sx = cx0 + facing * 26 - (facing < 0 ? 30 : 0), sy = 196 + Math.round(Math.sin(t / 20) * 1.5);
        g.fillStyle = "rgba(14,9,28,.82)"; g.fillRect(sx, sy, 30, 13);
        g.fillStyle = "#d9b26a"; g.fillRect(sx - 1, sy - 1, 32, 1); g.fillRect(sx - 1, sy + 13, 32, 1); g.fillRect(sx - 1, sy, 1, 13); g.fillRect(sx + 30, sy, 1, 13);
        [[1, 9, "#e98fb3"], [11, 7, "#8fd8ee"], [19, 10, "#e9c27a"]].forEach(([a, w, c]) => { g.fillStyle = c; g.fillRect(sx + a, sy + 2, w, 3); });
        for (let k = 0; k < 28; k += 2) { const hh = 1 + ((k * 7 + (t >> 2)) % 3); g.fillStyle = "#5fd1b8"; g.fillRect(sx + 1 + k, sy + 11 - hh, 1, hh); }
        g.fillStyle = "#ffe9b0"; g.fillRect(sx + 1 + ((t >> 1) % 28), sy, 1, 13);
        g.globalCompositeOperation = "lighter"; glow(sx + 15, sy + 6, 16, "255,214,140", .08); g.globalCompositeOperation = "source-over"; }
      if (!walking && playing && t % 60 < 40) { const k = (t % 60) / 40; g.globalAlpha = 1 - k; g.fillStyle = "#ffd27a"; const nx = px + 60 + k * 6, ny = py + 10 - k * 14; g.fillRect(nx, ny, 1, 4); g.fillRect(nx + 1, ny, 2, 1); g.fillRect(nx - 1, ny + 3, 2, 2); g.globalAlpha = 1; }

      // light
      g.globalCompositeOperation = "lighter";
      LIGHTS.forEach(([x, y, r, rgb, a], i) => { const sx = x - camX; if (sx < -r || sx > VW + r) return; if (i >= LIGHTS.length - LAMPS.length && lampOff.has(i - (LIGHTS.length - LAMPS.length))) return;
        glow(sx, y, r * (1 + Math.sin(t / 17 + i) * .04), rgb, a); });
      const fxs = FIRE[0] - camX; if (fxs > -80 && fxs < VW + 80) { glow(fxs, FIRE[1], 70 + Math.sin(t / 5) * 4 + Math.random() * 3, "255,150,60", .22); glow(fxs, FIRE[1] - 4, 18, "255,220,150", .35);
        motes.forEach(m => { m.t += .012 + Math.random() * .006; if (m.t > 1) { m.t = 0; m.x = fxs - 6 + Math.random() * 12; } const y = FIRE[1] - 8 - m.t * 50, x = m.x + Math.sin(m.t * 9) * 3; g.fillStyle = `rgba(255,${160 + m.t * 60 | 0},80,${1 - m.t})`; g.fillRect(x | 0, y | 0, 1, 1); }); }
      glow(500 - camX + 67, 158, 80, "200,190,255", .06);
      flies.forEach(f => { f.p += .02; const x = f.x + Math.sin(f.p * f.s * 3) * 6 - camX, y = f.y + Math.cos(f.p) * 4; if (x < -4 || x > VW + 4) return; const on = Math.sin(f.p * 2.3) > .2; if (!on) return;
        glow(x, y, 5, "220,255,140", .35); g.fillStyle = "#f2ffc4"; g.fillRect(x | 0, y | 0, 1, 1); });
      // hovered thing: soft glow and a sparkle, never a box
      HOT.forEach(h => { const sx = h.x - camX; if (sx + h.w < 0 || sx > VW) return; const ax = sx + h.w / 2, ay = h.y - 6 - (h === hover ? Math.sin(t / 5) * 1.5 : 0);
        if (h === hover) glow(ax, h.y + h.h / 2, Math.max(h.w, h.h) * .6, "255,225,160", .2);
        if (h === hover || ((t + h.x) % 70 < 35 && h.id !== "lamp")) { g.fillStyle = h === hover ? "#fff1c4" : "rgba(255,236,190,.7)"; g.fillRect(ax, ay - 1, 1, 3); g.fillRect(ax - 1, ay, 3, 1); } });
      g.globalCompositeOperation = "source-over";
      slashes = slashes.filter(c => c.t-- > 0); slashes.forEach(c => { const sx = c.x - camX, k = 8 - c.t; g.fillStyle = `rgba(255,255,255,${c.t / 8})`; g.fillRect(sx, c.y - 10 - k, 1, 20 + k * 2); g.fillStyle = `rgba(255,107,107,${c.t / 8})`; g.fillRect(sx + 1, c.y - 6, 1, 12); });
      // vignette
      const vg = g.createRadialGradient(VW / 2, H / 2, H * .35, VW / 2, H / 2, Math.max(VW, H) * .75); vg.addColorStop(0, "rgba(8,4,18,0)"); vg.addColorStop(1, "rgba(8,4,18,.55)"); g.fillStyle = vg; g.fillRect(0, 0, VW, H);

      panels.forEach(p => p.classList.toggle("on", Math.abs(charX - +p.dataset.x) < 110));
      const prog = (charX - STATIONS[0]) / (STATIONS[STATIONS.length - 1] - STATIONS[0]);
      ph.style.left = `calc(36px + (100% - 36px) * ${Math.max(0, Math.min(1, prog))})`;
      const secs = prog * 768, fr = Math.floor((secs % 1) * 60), p2 = n => String(n).padStart(2, "0");
      tc.lastChild.textContent = `00:${p2(Math.floor(secs / 60))}:${p2(Math.floor(secs % 60))}:${p2(fr)}`;
      const near = STATIONS.findIndex(x => Math.abs(charX - x) < 3);
      clips.forEach((c, i) => c.classList.toggle("on", Math.abs(charX - STATIONS[i]) < 110));
      if (near >= 0 && near !== atSt) { atSt = near; if (t > 20 && !reduce) { const fx = ["whip", "zoom", "flash"][cutN++ % 3]; cv.classList.remove("whip", "zoom", "flash"); void cv.offsetWidth; cv.classList.add(fx); } }
      if (near < 0 && Math.abs(charX - STATIONS[atSt]) > 20) atSt = -1;
      if (near === 4 && !rendered) startRender();
      hint.style.opacity = charX < STATIONS[0] + 20 ? 1 : 0;
    }
    let last = 0;
    (function loop(ts) { if (ts - last > 1000 / 30) { last = ts; frame(); } requestAnimationFrame(loop); })(0);

    // ---------- interaction ----------
    const tip = document.getElementById("tip");
    const worldAt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / SC + camX, (e.clientY - r.top) / SC]; };
    const hit = e => { const [x, y] = worldAt(e); return HOT.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null; };
    stage.addEventListener("pointermove", e => { if (e.target.closest(".panel, .hud")) { hover = null; tip.hidden = true; cv.style.cursor = "default"; return; }
      hover = hit(e); cv.style.cursor = hover ? CUR_HOT : CUR; tip.hidden = !hover;
      if (hover) { const sr = stage.getBoundingClientRect(); tip.textContent = hover.tip; tip.style.left = e.clientX - sr.left + "px"; tip.style.top = e.clientY - sr.top + "px"; } });
    stage.addEventListener("pointerleave", () => { hover = null; tip.hidden = true; });
    function bubble(txt, wx, wy, ms = 1800) { const r = cv.getBoundingClientRect(), sr = stage.getBoundingClientRect(), b = document.createElement("div"); b.className = "bubble"; b.textContent = txt;
      b.style.left = r.left - sr.left + (wx - camX) * SC + "px"; b.style.top = r.top - sr.top + wy * SC + "px"; stage.appendChild(b); setTimeout(() => b.remove(), ms); }
    const film = document.getElementById("film"), filmv = document.getElementById("filmv"), tapes = document.getElementById("tapes");
    const openFilm = () => { if (playing) toggleRadio(); film.hidden = false; filmv.currentTime = 0; filmv.muted = false; filmv.volume = .7; filmv.play().catch(() => {}); document.getElementById("closeFilm").focus(); };
    const closeFilm = () => { film.hidden = true; filmv.pause(); };
    document.getElementById("closeFilm").onclick = closeFilm; film.addEventListener("click", e => { if (e.target === film) closeFilm(); });
    document.getElementById("closeTapes").onclick = () => tapes.hidden = true; tapes.addEventListener("click", e => { if (e.target === tapes) tapes.hidden = true; });
    addEventListener("keydown", e => { if (e.key === "Escape") { closeFilm(); tapes.hidden = true; } });
    function copyMail(fromWorld) { const m = document.getElementById("mail").textContent;
      navigator.clipboard.writeText(m).then(() => { document.getElementById("copy").textContent = L("COPIADO", "COPIED"); if (fromWorld) bubble(L("e-mail copiado!", "e-mail copied!"), 1730, 180); setTimeout(() => document.getElementById("copy").textContent = L("COPIAR", "COPY"), 1500); })
        .catch(() => { const r = document.createRange(); r.selectNodeContents(document.getElementById("mail")); getSelection().removeAllRanges(); getSelection().addRange(r); }); }
    document.getElementById("copy").onclick = () => copyMail(false);
    cv.addEventListener("click", e => { const [wx, wy] = worldAt(e); slashes.push({ x: Math.round(wx), y: Math.round(wy), t: 8 });
      const lane = laneV.getBoundingClientRect(), mk = document.createElement("i"); mk.className = "cut"; mk.style.left = ph.style.left; document.querySelector(".tl .rows").appendChild(mk);
      if (audio && playing) noise(audio.currentTime, "highpass", 5000, .12, .03);
      const h = hit(e); if (!h) return;
      if (h.id === "clap") { bubble(L("AÇÃO!", "ACTION!"), 160, 128); if (audio && playing) { noise(audio.currentTime, "bandpass", 2400, .5, .06, 2); } }
      if (h.id === "cart") { tapes.hidden = false; document.getElementById("closeTapes").focus(); }
      if (h.id === "lute") toggleRadio();
      if (h.id === "film") openFilm();
      if (h.id === "books") { tapes.hidden = false; document.getElementById("closeTapes").focus(); }
      if (h.id === "board") bubble(L("missão aceita!", "quest accepted!"), 1318, 116);
      if (h.id === "fire") copyMail(true);
      if (h.id === "log") { if (Math.abs(charX - STATIONS[4]) > 40) { bubble(L("chega mais perto do fogo", "come closer to the fire"), 1678, 200); return; }
        if (sitState === 1) { sitState = 2; sitT = 0; return; }
        sitState = 1; sitT = 0; facing = 1; bubble((LANG === "pt" ? ["ahh, que fogo bom…", "pausa pro render", "só mais uma música"] : ["ahh, cozy fire…", "render break", "just one more song"])[Math.random() * 3 | 0], STATIONS[4], 168, 2200);
        if (!playing) toggleRadio(); }
      if (h.id === "lamp") lampOff.has(h.i) ? lampOff.delete(h.i) : lampOff.add(h.i); });

    // ---------- the bard's lo-fi, synthesised: plucked lute arpeggios, soft drum, crackle, crickets ----------
    const BPM = 70, S16 = 60 / BPM / 4, CH = [[50, 57, 60, 64, 69], [45, 52, 55, 60, 64], [46, 53, 57, 62, 65], [48, 55, 60, 64, 67]], hz = m => 440 * Math.pow(2, (m - 69) / 12);
    function init() {
      audio = new (window.AudioContext || window.webkitAudioContext)(); master = audio.createGain(); master.gain.value = 0;
      const lp = audio.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; master.connect(lp); lp.connect(audio.destination);
      noiseBuf = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const cr = audio.createBufferSource(), cb = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate), cd = cb.getChannelData(0);
      for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() < .0006 ? (Math.random() * 2 - 1) * .8 : 0) + (Math.random() * 2 - 1) * .008; cr.buffer = cb; cr.loop = true; const cg = audio.createGain(); cg.gain.value = .45; cr.connect(cg); cg.connect(master); cr.start();
    }
    const env = (n, t0, a, pk, dec) => { n.gain.setValueAtTime(0, t0); n.gain.linearRampToValueAtTime(pk, t0 + a); n.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); };
    function pluck(m, t0, vol = .07, dec = 1.2) { const o = audio.createOscillator(), o2 = audio.createOscillator(), f = audio.createBiquadFilter(), gn = audio.createGain();
      o.type = "triangle"; o2.type = "sawtooth"; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 1.001; f.type = "lowpass"; f.frequency.setValueAtTime(3200, t0); f.frequency.exponentialRampToValueAtTime(500, t0 + .4);
      const g2 = audio.createGain(); g2.gain.value = .25; env(gn, t0, .004, vol, dec); o.connect(f); o2.connect(g2); g2.connect(f); f.connect(gn); gn.connect(master); o.start(t0); o2.start(t0); o.stop(t0 + dec + .1); o2.stop(t0 + dec + .1); }
    function pad(m, t0, dur) { const o = audio.createOscillator(), gn = audio.createGain(); o.type = "sine"; o.frequency.value = hz(m); gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(.045, t0 + .5); gn.gain.linearRampToValueAtTime(0, t0 + dur); o.connect(gn); gn.connect(master); o.start(t0); o.stop(t0 + dur + .05); }
    function drum(t0, f0, pk) { const o = audio.createOscillator(), gn = audio.createGain(); o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * .45, t0 + .18); env(gn, t0, .003, pk, .3); o.connect(gn); gn.connect(master); o.start(t0); o.stop(t0 + .4); }
    function noise(t0, type, f, pk, dec, q = 1) { const s = audio.createBufferSource(), fl = audio.createBiquadFilter(), gn = audio.createGain(); s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      env(gn, t0, .002, pk, dec); s.connect(fl); fl.connect(gn); gn.connect(master); s.start(t0, Math.random()); s.stop(t0 + dec + .05); }
    function cricket(t0) { for (let k = 0; k < 3; k++) { const o = audio.createOscillator(), gn = audio.createGain(); o.frequency.value = 4300; env(gn, t0 + k * .05, .005, .012, .03); o.connect(gn); gn.connect(master); o.start(t0 + k * .05); o.stop(t0 + k * .05 + .06); } }
    const ARP = [0, 2, 1, 3, 2, 4, 3, 1];
    function schedule() { while (nextT < audio.currentTime + .15) { const s16 = step % 16, bar = Math.floor(step / 16) % 4, t0 = nextT + (s16 % 2 ? S16 * .25 : 0), ch = CH[bar];
        if (s16 === 0) { pad(ch[0] - 12, t0, S16 * 16); pad(ch[2], t0, S16 * 16); }
        if (s16 % 2 === 0) pluck(ch[ARP[(s16 / 2) % 8]] + 12, t0, .06, 1.1);
        if (s16 === 14 && bar % 2) pluck(ch[4] + 12, t0, .05, .8);
        if (s16 === 0 || s16 === 10) drum(t0, 90, .5);
        if (s16 === 4 || s16 === 12) noise(t0, "bandpass", 1500, .16, .14, .7);
        if (s16 % 4 === 2) noise(t0, "highpass", 6500, .035, .04);
        if (s16 === 6 && Math.random() < .5) cricket(t0);
        nextT += S16; step++; } }
    function toggleRadio() { if (!audio) init(); playing = !playing;
      if (playing) { audio.resume(); nextT = audio.currentTime + .05; timer = setInterval(schedule, 40); master.gain.setTargetAtTime(.6, audio.currentTime, .4); bubble("♪", charX, 150, 1000); }
      else { clearInterval(timer); master.gain.setTargetAtTime(0, audio.currentTime, .25); }
      stage.classList.toggle("music", playing); document.getElementById("radio").setAttribute("aria-pressed", playing);
      document.getElementById("radiotxt").innerHTML = (playing ? "&#10074;&#10074; " : "&#9654; ") + L("LOFI DO BARDO", "BARD'S LOFI"); }
    document.getElementById("radio").onclick = toggleRadio;
  });
})();

document.getElementById("radiotxt").innerHTML = "&#9654; " + L("LOFI DO BARDO", "BARD'S LOFI");
document.getElementById("copy").textContent = L("COPIAR", "COPY");
document.getElementById("rtxt").textContent = L("RENDERIZANDO… 0%", "RENDERING… 0%");
