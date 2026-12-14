/* KFD Sim Monitor — waveform channels, invasive pressures, temperatures and ST map.
   Classic: 3 waveform channels, P1–P2, T1, no ST map.
   Touchscreen: 5 waveform channels, P1–P3, T1–T3, ST map on 12/15-lead and live view. */
(function () {
  const K = window.KFDSIM, M = K.M, LS = K.LS, ECG = window.ECG;
  const $ = id => document.getElementById(id);
  const PRES = { p1: { lab: 'P1 ART', kind: 'art', col: '#ff4d4d' }, p2: { lab: 'P2 CVP', kind: 'cvp', col: '#5ab0ff' }, p3: { lab: 'P3 ICP', kind: 'icp', col: '#d98cff' } };
  const TEMPS = { t1: 'T1', t2: 'T2', t3: 'T3' };
  const AVAIL = { lp15: { p: ['p1', 'p2'], t: ['t1'], n: 3 }, lp35: { p: ['p1', 'p2', 'p3'], t: ['t1', 't2', 't3'], n: 5 } };
  const DEFSLOTS = { lp15: ['ecg', 'pleth', 'co2'], lp35: ['ecg', 'ecg:aVF', 'pleth', 'co2', 'ecg:V1'] };
  const ECG_LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
  let on = LS.get('chOn', {});
  const slots = { lp15: LS.get('slots15', null) || DEFSLOTS.lp15.slice(), lp35: LS.get('slots35', null) || DEFSLOTS.lp35.slice() };
  const model = () => M.is35() ? 'lp35' : 'lp15';
  const avail = () => AVAIL[model()];
  const isOn = k => !!on[k] && (avail().p.includes(k) || avail().t.includes(k));

  function cfg() {
    const m = model(), a = AVAIL[m];
    const sl = slots[m].slice(0, a.n); while (sl.length < a.n) sl.push(DEFSLOTS[m][sl.length]);
    sl[0] = 'ecg';
    return sl.map((x, i) => (PRES[x] && !a.p.includes(x)) ? DEFSLOTS[m][i] : x);
  }

  // ---------- styles ----------
  const st = document.createElement('style');
  st.textContent = `
.wv .nc{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:13px;color:#8a99a3;z-index:2;pointer-events:none}
.tiles.many .tile .v{font-size:clamp(24px,4.6vh,58px)!important}
.tile.xtile .v{font-size:clamp(22px,4.2vh,52px)}
#mon.touch .tile.xtile{min-height:96px}
.tiles.many #tBp .v,.tiles.many #tx_p1 .v{font-size:clamp(15px,2.6vh,34px)!important}
@media (max-width:700px){.tiles.many .tile .v{font-size:22px!important}.tiles.many #tBp .v,.tiles.many #tx_p1 .v{font-size:15px!important}#mon.touch .tiles.many .tile,.tiles.many .tile{min-height:62px!important}}
.tiles.short .tile{min-height:54px!important;padding:3px 6px!important}.tiles.short .tile .v{font-size:19px!important;margin-top:12px}.tiles.short #tBp .v,.tiles.short #tx_p1 .v{font-size:12px!important}.tiles.short .tile .k{font-size:10px;top:3px;left:6px}.tiles.short .tile .u{display:none}.tiles.short .tile .s{font-size:10px}#mon.touch .tile.xtile .v{font-size:clamp(24px,3vw,46px)}
#chSec .tgw{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#chSec .slr{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;align-items:center;margin:6px 0;font-size:14px;font-weight:700}
#chSec select{min-height:40px}
#tlStA{width:min(30%,360px);flex:none;overflow-y:auto;border-left:2px solid #ddd;padding:8px 10px 16px;color:#111;background:#fff}
#tlStA h3{margin:2px 0 4px;font-size:16px;color:#0a4fb5}
#tlStA canvas{width:100%!important;min-width:0!important;height:540px;display:block}
#tlStA .sum{font-size:15px;line-height:1.35;margin-top:6px}
#tl .h #tlSt.on{background:var(--acc);border-color:var(--acc);color:#fff}
body.lp15 #tlSt,body.lp15 #tlStA,body.lp15 #liveSt{display:none!important}
#liveSt{position:absolute;right:6px;top:6px;width:min(300px,40%);height:150px;z-index:4;border:1px solid #2a343b;border-radius:10px;pointer-events:none}
@media (max-width:900px){#tlStA{width:auto;border-left:0;border-top:2px solid #ddd;max-height:46%}#tlStA canvas{height:260px!important}}
`;
  document.head.appendChild(st);

  // ---------- waveform + tile DOM ----------
  let sig = '';
  function labHtml(x) {
    if (x === 'pleth') return '<span class="lab" style="color:var(--spo2)">SpO2 Pleth</span>';
    if (x === 'co2') return '<span class="lab" style="color:var(--co2)">CO2 mmHg</span><span class="lab2">12.5 mm/s</span>';
    if (x.startsWith('ecg:')) return `<span class="lab" style="color:var(--ecg)">${x.slice(4)}</span>`;
    const P = PRES[x]; return `<span class="lab" style="color:${P.col}">${P.lab}</span><span class="lab2" id="sc_${x}"></span>${isOn(x) ? '' : '<span class="nc">Transducer not connected</span>'}`;
  }
  function build(force) {
    const m = model(), sl = cfg(), a = AVAIL[m];
    const act = a.p.concat(a.t).filter(k => on[k]);
    const s = m + '|' + sl.join(',') + '|' + act.join(',') + '|' + (innerWidth < 700) + (innerHeight < 520) + (innerWidth > innerHeight);
    if (s === sig && !force) return; sig = s;
    const W = $('waves'), live = $('cLive'), mini = $('liveSt');
    const first = $('cEcg').parentElement;
    Array.from(W.children).forEach(ch => { if (ch !== first) ch.remove(); });
    const out = [{ id: 'cEcg', kind: 'ecg' }];
    sl.slice(1).forEach((x, i) => {
      const d = document.createElement('div'); d.className = 'wv';
      const id = x === 'pleth' ? 'cSp' : x === 'co2' ? 'cCo' : (PRES[x] ? 'cP' + x : 'cE' + (i + 1));
      d.innerHTML = labHtml(x) + `<canvas id="${id}" class="wch"></canvas>`; W.appendChild(d);
      if (x === 'pleth' || x === 'co2') out.push({ id, kind: x });
      else if (x.startsWith('ecg:')) out.push({ id, kind: 'ecg', lead: x.slice(4) });
      else out.push({ id, kind: PRES[x].kind, key: x, on: isOn(x) });
    });
    if (live) W.appendChild(live); if (mini) W.appendChild(mini);
    W.style.gridTemplateRows = (m === 'lp35' ? '1.5fr ' : '2.1fr ') + Array(sl.length - 1).fill('1fr').join(' ');
    M.slots = out;
    // tiles
    const T = document.querySelector('#mon .tiles');
    T.querySelectorAll('.xtile').forEach(t => t.remove());
    act.forEach(k => {
      const d = document.createElement('div'); d.className = 'tile xtile'; d.id = 'tx_' + k;
      const P = PRES[k];
      d.style.color = P ? P.col : '#e8eef2';
      d.innerHTML = `<span class="k">${P ? P.lab : TEMPS[k]}</span><span class="u">${P ? 'mmHg' : '°F'}</span><div class="v">---</div><div class="s"></div>`;
      T.appendChild(d);
    });
    const n = 4 + act.length;
    T.classList.toggle('many', n > 5);
    T.style.gridTemplateRows = ''; T.style.gridTemplateColumns = '';
    const cols = getComputedStyle(T).gridTemplateColumns.split(' ').length > 1;
    const short = M.is35() && innerHeight < 520 && n > 4; T.classList.toggle('short', short);
    if (short) T.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
    else if (cols || M.is35()) T.style.gridTemplateColumns = `repeat(${Math.min(n, innerWidth < 700 ? 4 : n > 6 ? Math.ceil(n / 2) : n)},minmax(0,1fr))`;
    else if (T.clientHeight / n < 66) { T.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))'; T.style.gridTemplateRows = `repeat(${Math.ceil(n / 2)},minmax(0,1fr))`; }
    else T.style.gridTemplateRows = '1.3fr ' + Array(n - 1).fill('1fr').join(' ');
    updTiles();
  }
  const origResize = M.resize.bind(M);
  M.resize = function () { build(); origResize(); };

  // ---------- numbers ----------
  function artRange() {
    const s = M.live(); if (!M.sch) return null;
    const perf = ECG.perfusing(s); const ss = perf ? s : Object.assign({}, s, { sbp: 0 });
    const t = performance.now() / 1000 - M.t0; let hi = -1e9, lo = 1e9;
    for (let i = 0; i < 150; i++) { const v = ECG.artSample(M.sch, t - 3 + i * 0.02, ss); if (v > hi) hi = v; if (v < lo) lo = v; }
    return [Math.round(hi), Math.round(lo)];
  }
  const fmtT = v => (Math.round(v * 10) / 10).toFixed(1);
  function updTiles() {
    if (!M.sch) return;
    if (!M.slots) { build(true); M.resize(); }
    const s = M.live(); let map = null;
    (M.slots || []).forEach(sl => {
      if (sl.kind === 'art') sl.hi = Math.max(160, Math.ceil(((s.sbp || 0) + 30) / 40) * 40);
      if (sl.kind === 'cvp') sl.hi = Math.max(20, Math.ceil(((s.cvp || 0) + 10) / 5) * 5);
      if (sl.kind === 'icp') sl.hi = Math.max(30, Math.ceil(((s.icp || 0) + 20) / 10) * 10);
      if (sl.hi && $('sc_' + sl.key)) $('sc_' + sl.key).textContent = '0–' + sl.hi;
    });
    const set = (k, v, sub) => { const e = $('tx_' + k); if (!e) return; e.querySelector('.v').textContent = v; e.querySelector('.s').textContent = sub || ''; };
    if (isOn('p1')) { const r = artRange(); if (r) { map = Math.round(r[1] + (r[0] - r[1]) / 3); set('p1', r[0] + '/' + r[1], '(' + map + ')'); } }
    if (isOn('p2')) set('p2', Math.round(s.cvp == null ? 8 : s.cvp), 'mean');
    if (isOn('p3')) { const icp = Math.round(s.icp == null ? 10 : s.icp); set('p3', icp, map != null ? 'CPP ' + (map - icp) : 'mean'); }
    const tc = { t1: s.tF, t2: s.t2 == null ? s.tF : s.t2, t3: s.t3 == null ? s.tF : s.t3 };
    ['t1', 't2', 't3'].forEach(k => { if (isOn(k)) { const f = tc[k] == null ? 98.6 : tc[k]; set(k, fmtT(f), fmtT((f - 32) / 1.8) + ' °C'); } });
  }
  setInterval(updTiles, 600);

  // ---------- menu ----------
  const sec = document.createElement('section'); sec.className = 'ms'; sec.id = 'chSec';
  $('layNote').closest('.ms').after(sec);
  function slotOpts(cur) {
    const a = avail();
    const o = [['pleth', 'SpO2 pleth'], ['co2', 'CO2 capnography']].concat(ECG_LEADS.map(L => ['ecg:' + L, 'ECG lead ' + L])).concat(a.p.map(k => [k, PRES[k].lab + (on[k] ? '' : ' (not connected)')]));
    return o.map(([v, t]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`).join('');
  }
  function renderMenu() {
    const a = avail(), sl = cfg();
    sec.innerHTML = `<div class="ml">Pressure and temperature (${model() === 'lp35' ? 'P1–P3, T1–T3' : 'P1–P2, T1'})</div>
      <div class="tgw">${a.p.map(k => `<button data-ch="${k}" class="${on[k] ? 'on' : ''}">${PRES[k].lab}</button>`).join('')}${a.t.map(k => `<button data-ch="${k}" class="${on[k] ? 'on' : ''}">Temp ${TEMPS[k]}</button>`).join('')}</div>
      <div class="ml" style="margin-top:12px">Waveform channels (${a.n})</div>
      <div class="slr"><span>1</span><span style="font-weight:400">ECG — lead chosen with the Lead button</span></div>
      ${sl.slice(1).map((x, i) => `<label class="slr"><span>${i + 2}</span><select data-slot="${i + 1}">${slotOpts(x)}</select></label>`).join('')}
      <button id="slotDef" style="margin-top:6px;width:100%">Default channels</button>`;
    sec.querySelectorAll('[data-ch]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.ch; on[k] = on[k] ? 0 : 1; LS.set('chOn', on);
      if (on[k] && PRES[k]) { // put a newly connected pressure on screen if a spare ECG channel exists
        const m = model(), c = cfg();
        if (!c.includes(k)) { const i = c.map((x, j) => x.startsWith('ecg:') ? j : -1).filter(j => j > 0).pop(); if (i) { c[i] = k; slots[m] = c; LS.set(m === 'lp35' ? 'slots35' : 'slots15', c); } }
      }
      apply();
    }));
    sec.querySelectorAll('select[data-slot]').forEach(s => s.addEventListener('change', () => {
      const m = model(), c = cfg(); c[+s.dataset.slot] = s.value; slots[m] = c; LS.set(m === 'lp35' ? 'slots35' : 'slots15', c); apply();
    }));
    $('slotDef').addEventListener('click', () => { const m = model(); slots[m] = DEFSLOTS[m].slice(); LS.set(m === 'lp35' ? 'slots35' : 'slots15', slots[m]); apply(); });
  }
  function apply() { renderMenu(); build(true); M.resize(); }
  renderMenu();
  ['layClassic', 'layTouch'].forEach(id => $(id).addEventListener('click', () => { renderMenu(); setTimeout(() => { build(true); M.resize(); stLive(); }, 30); }));
  $('mMenu').addEventListener('click', renderMenu);
  window.addEventListener('resize', () => { if (!$('mon').classList.contains('hide')) { build(); } });

  // ---------- ST map ----------
  const FR = { I: 0, II: 60, III: 120, aVF: 90, aVL: -30, aVR: -150 };
  const HZ = { V1: 115, V2: 90, V3: 75, V4: 60, V5: 30, V6: 0 };
  const HZ15 = { V4R: 150, V8: -40, V9: -60 };
  const thr = L => (L === 'V2' || L === 'V3') ? 2 : 1;
  function stSummary(s, f15) {
    const leads = Object.keys(FR).concat(Object.keys(HZ)).concat(f15 ? Object.keys(HZ15) : []);
    const v = {}; leads.forEach(L => v[L] = ECG.stDev(s, L));
    if (Object.values(v).every(x => x == null)) return { v, none: true };
    return { v, up: leads.filter(L => v[L] != null && v[L] >= thr(L)), dn: leads.filter(L => v[L] != null && v[L] <= -0.5) };
  }
  function drawSt(c, s, f15, dark) {
    const d = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect(); if (r.width < 10) return;
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    const W = r.width, H = r.height, fg = dark ? '#e8eef2' : '#111', mut = dark ? '#7d8b94' : '#999';
    x.fillStyle = dark ? 'rgba(0,0,0,.88)' : '#fff'; x.fillRect(0, 0, W, H);
    const S = stSummary(s, f15);
    if (S.none) { x.fillStyle = fg; x.font = `${dark ? 12 : 15}px system-ui`; x.fillText('ST not measurable in this rhythm', 10, H / 2); return; }
    const side = W > H * 1.3;
    const R = side ? Math.min(W / 4, H / 2) - (dark ? 16 : 30) : Math.min(W / 2, H / 4) - 30;
    const ctr = side ? [[W / 4, H / 2 + (dark ? 6 : 10)], [W * 3 / 4, H / 2 + (dark ? 6 : 10)]] : [[W / 2, H / 4 + 8], [W / 2, H * 3 / 4]];
    const plot = (cx, cy, map, title) => {
      x.strokeStyle = mut; x.lineWidth = 1; x.setLineDash([]); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.stroke();
      x.setLineDash([3, 3]); x.beginPath(); x.arc(cx, cy, R / 4, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
      x.fillStyle = fg; x.font = `700 ${dark ? 10 : 13}px system-ui`; x.textAlign = 'center'; x.fillText(title, cx, cy - R - (dark ? 6 : 16));
      Object.keys(map).forEach(L => {
        const a = map[L] * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), v = S.v[L];
        x.strokeStyle = mut; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + ux * R, cy + uy * R); x.stroke();
        if (v != null && Math.abs(v) >= 0.2) {
          const len = Math.min(4, Math.abs(v)) / 4 * R;
          x.strokeStyle = v >= thr(L) ? '#e00000' : v > 0 ? '#f08a8a' : v <= -0.5 ? '#1f6fe0' : '#8fb4ee'; x.lineWidth = dark ? 5 : 8; x.lineCap = 'round';
          x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + ux * len, cy + uy * len); x.stroke(); x.lineWidth = 1; x.lineCap = 'butt';
        }
        const big = v != null && (v >= thr(L) || v <= -0.5);
        x.fillStyle = big ? (v > 0 ? '#e00000' : '#1f6fe0') : fg; x.font = `${big ? 700 : 400} ${dark ? 9 : 12}px system-ui`;
        const off = (dark ? 10 : 18) + ((L === 'V3' || L === 'V9') ? (dark ? 9 : 16) : 0); const lx = cx + ux * (R + off), ly = cy + uy * (R + off) + 4;
        x.fillText(dark ? L : `${L} ${v == null ? '' : (v > 0 ? '+' : '') + v.toFixed(1)}`, lx, ly);
      });
      x.textAlign = 'left';
    };
    plot(ctr[0][0], ctr[0][1], FR, dark ? 'Limb' : 'Limb leads (frontal)');
    plot(ctr[1][0], ctr[1][1], Object.assign({}, HZ, f15 ? HZ15 : {}), dark ? 'Chest' : 'Chest leads (horizontal)');
  }
  // printout panel
  const tlh = $('tl15'); const bSt = document.createElement('button'); bSt.id = 'tlSt'; bSt.textContent = 'ST map'; tlh.before(bSt);
  const aside = document.createElement('aside'); aside.id = 'tlStA'; aside.className = 'hide';
  aside.innerHTML = '<h3>ST map — ST at J+40 ms (mm)</h3><canvas id="cSt"></canvas><div class="sum" id="stSum"></div>';
  $('tlPanel').before(aside);
  let stOn = LS.get('stmap', true);
  function updSt() {
    const show = stOn && M.is35() && K.TL.s;
    bSt.classList.toggle('on', !!stOn); aside.classList.toggle('hide', !show);
    if (!show) return;
    const s = K.TL.s, f15 = K.TL.fifteen; drawSt($('cSt'), s, f15, false);
    const S = stSummary(s, f15);
    $('stSum').innerHTML = S.none ? 'ST cannot be measured in this rhythm.' :
      `<b style="color:#e00000">Elevation:</b> ${S.up.length ? S.up.map(L => L + ' ' + S.v[L].toFixed(1)).join(', ') : 'none'}<br><b style="color:#1f6fe0">Depression:</b> ${S.dn.length ? S.dn.map(L => L + ' ' + S.v[L].toFixed(1)).join(', ') : 'none'}<br><span style="color:#555;font-size:.85em">Bars point along each lead's direction. Red = elevation ≥1 mm (≥2 mm in V2–V3); blue = depression ≥0.5 mm. Dashed ring = 1 mm.</span>`;
  }
  bSt.addEventListener('click', () => { stOn = !stOn; LS.set('stmap', stOn); K.TL.render(); stLive(); });
  const origRender = K.TL.render.bind(K.TL);
  K.TL.render = function () { const pa = $('tlStA'); if (pa) pa.classList.toggle('hide', !(stOn && M.is35())); origRender(); updSt(); };
  // live-view mini map
  function stLive() {
    const live = $('cLive'), show = live && M.is35() && stOn;
    let m = $('liveSt');
    if (!show) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement('canvas'); m.id = 'liveSt'; $('waves').appendChild(m); }
    const f15 = /15/.test($('bLive').textContent);
    drawSt(m, M.live(), f15, true);
  }
  setInterval(stLive, 1000);
  $('bLive').addEventListener('click', () => setTimeout(stLive, 50));

  window.KFDCH = { build, updTiles, stSummary, drawSt, on: () => on };
})();
