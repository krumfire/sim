/* KFD Sim Monitor — Classic (LIFEPAK 15-style) key arrangement, Event drug time-stamps, strip print, transmit, code summary.
   Classic on tablets/laptops/landscape phones: data keys (12-Lead, Transmit, Code Summary, Print) left of the screen,
   everything else in two columns right of the screen. Upright phones keep the soft-key tabs. */
(function () {
  const K = window.KFDSIM, M = K.M, LS = K.LS, ECG = window.ECG;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mk = (id, txt) => { const b = document.createElement('button'); b.id = id; b.textContent = txt; return b; };
  const bar = $('mBar'); const G = Array.from(bar.children); // [defib, cpr/trends/silence, pacer, ecg&bp]

  // ---------- new keys (live in the normal groups so phones and Touchscreen get them too) ----------
  G[1].appendChild(mk('bEvent', 'Event'));
  G[2].appendChild(mk('bPauseP', 'Pause'));
  G[3].append(mk('bTx', 'Transmit'), mk('bCode', 'Code Summary'), mk('bPrint', 'Print'));
  const ORIG = G.map(g => Array.from(g.children));

  // ---------- styles ----------
  const st = document.createElement('style');
  st.textContent = `
#t35Bar,#t35Pop{display:none}
#mon:not(.t35) #bAuto10{display:none!important}
#mon.aed #bAuto10{display:none!important}
#mon.t35 #mBar>.grp:not(:nth-child(1)){display:none!important}
#mon.t35 #t35Bar{display:grid;grid-column:1/4;grid-row:3;grid-template-columns:.55fr 1fr 1.15fr 1.1fr 1.1fr 1.45fr;gap:6px;padding:6px;background:#05080a;min-width:0}
#t35Bar button{min-height:52px;font-size:14px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;border-radius:10px;min-width:0;padding:0 4px;display:flex;align-items:center;justify-content:center;gap:6px}
#t35Bar button.on{background:#14324f;border-color:#3d8bff}
#t35Bar #cTh{background:#e3d42b;color:#111;border-color:#e3d42b}#t35Bar #cTh.on{box-shadow:inset 0 0 0 3px #111}
#t35Bar #cPr{font-size:20px;letter-spacing:0}
#t35Bar #cAl.alarming .led{background:#ff2020;border-color:#ff8080;box-shadow:0 0 8px #ff2020;animation:ledb .45s infinite alternate}
#mon.t35 #t35Pop.open{display:block;position:fixed;z-index:30;background:#0c1114;border:1px solid #3d8bff;border-radius:14px;padding:10px;box-shadow:0 8px 30px rgba(0,0,0,.75);max-height:calc(100vh - 120px);overflow-y:auto}
#t35Pop .ph{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px;color:#fff;letter-spacing:.04em}
#t35Pop .ph button{min-height:34px;padding:0 12px}
#t35Pop .pg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#t35Pop .pg>button{min-height:56px;font-size:14px;font-weight:700;width:100%;min-width:0;padding:0 6px;line-height:1.15}
#t35Pop .kc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto 44px;gap:2px 4px;border:1px solid #2a343b;border-radius:10px;padding:3px 4px 4px;background:#0b1013}
#t35Pop .pg>*{grid-column:auto!important;order:0!important}
#t35Pop .kc .kl{grid-row:1;grid-column:1/-1;font-size:10px;font-weight:700;text-align:center;color:#cfd8de;letter-spacing:.04em;text-transform:uppercase}
#t35Pop .kc .val{grid-row:2;grid-column:1/-1;font-size:15px;font-weight:800;text-align:center;white-space:nowrap}
#t35Pop .kc button{grid-row:3;min-height:0;height:100%;font-size:20px;padding:0}
#mon.aed #t35Pop #bPace{display:none!important}
@media (max-height:520px){#t35Bar button{min-height:38px;font-size:11px;letter-spacing:0}#t35Pop .pg>button{min-height:42px;font-size:12px}#t35Pop .kc{grid-template-rows:auto auto 34px}#t35Pop .pg{gap:5px}}
#mon.aed #bPauseP,#mon.aed .kpace,#mon.aed.k15 #bPace{display:none!important}
#k15L,#k15R{display:none}
#mon.k15{grid-template-columns:minmax(96px,8.5%) minmax(0,1fr) minmax(210px,19%)!important;grid-template-rows:auto minmax(0,1fr)!important}
#mon.k15 #mBar,#mon.k15 #barTabs{display:none!important}
#mon.k15 .top{grid-column:1/-1;grid-row:1}
#mon.k15 .mid{grid-column:2!important;grid-row:2!important}
#mon.k15 #k15L{grid-column:1;grid-row:2;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:8px 6px;border-right:1px solid var(--line);background:#05080a;min-height:0}
#mon.k15 #k15R{grid-column:3;grid-row:2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-auto-rows:minmax(0,1fr);gap:6px;padding:8px;border-left:1px solid var(--line);background:#05080a;min-height:0}
#k15L button{min-height:56px;width:100%;font-size:13px;font-weight:700;padding:0 4px;line-height:1.15;border-radius:8px}
#mon.k15 #k15R>*{grid-column:auto!important;order:0!important}
#k15R>button{min-height:0;height:100%;width:100%;font-size:13px;font-weight:700;padding:0 4px;line-height:1.1;border-radius:8px;min-width:0}
#k15R .kc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);gap:2px 4px;border:1px solid #2a343b;border-radius:8px;padding:2px 3px 3px;min-height:0;background:#0b1013}
#k15R .kc .kl{grid-column:1/-1;font-size:10px;font-weight:700;text-align:center;color:#cfd8de;letter-spacing:.04em;text-transform:uppercase}
#k15R .kc .val{grid-column:1/-1;grid-row:2;font-size:14px;font-weight:800;text-align:center;min-width:0;padding:0;white-space:nowrap}
#k15R .kc button{grid-row:3;min-height:0;height:100%;padding:0;font-size:18px;min-width:0}
#k15R #bCharge,#k15R #bShock{font-size:15px}
#bShock.ready{animation:shk .6s infinite alternate}
@keyframes shk{to{filter:brightness(1.6)}}
.led{display:inline-block;width:10px;height:10px;border-radius:50%;background:#3a1010;border:1px solid #6b2020;margin-right:6px;vertical-align:middle}
#bSil.alarming .led{background:#ff2020;border-color:#ff8080;box-shadow:0 0 8px #ff2020;animation:ledb .45s infinite alternate}
@keyframes ledb{from{opacity:1}to{opacity:.15}}
@media (max-height:520px){#k15L button{min-height:40px;font-size:11px}#mon.k15 #k15L{gap:6px}#k15R>button{font-size:11px}#mon.k15 #k15R{gap:3px;padding:4px}#k15R .kc{grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr) minmax(0,.8fr);grid-template-rows:minmax(0,1fr)}#k15R .kc .kl{display:none}#k15R .kc .val{grid-column:2;grid-row:1;font-size:11px;align-self:center}#k15R .kc button{grid-row:1;font-size:14px}#k15R .kc button:first-of-type{grid-column:1}#k15R .kc button:last-of-type{grid-column:3}#k15R #bCharge,#k15R #bShock{font-size:12px}#mon.k15{grid-template-columns:minmax(84px,10%) minmax(0,1fr) minmax(190px,24%)!important}}
/* Event panel */
#evPanel{position:fixed;inset:0;z-index:58;background:rgba(0,0,0,.9);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));color:#fff}
#evPanel .card{max-width:900px;margin:0 auto;background:#0c1114;border:1px solid var(--line);border-radius:14px;padding:12px 14px}
#evPanel .hh{display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line);padding-bottom:8px}
#evPanel .hh b{font-size:18px}#evPanel .hh .sp{flex:1}#evPanel .clk{font-variant-numeric:tabular-nums;color:#cfd8de}
#evPanel h4{margin:12px 0 6px;font-size:14px;color:#fff}
#evPanel .eg{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}
#evPanel .eg button{min-height:52px;font-size:14px;font-weight:700;text-align:left;padding:6px 10px;line-height:1.2;position:relative}
#evPanel .eg button small{display:block;font-weight:400;font-size:11px;color:#9fb0ba}
#evPanel .eg button .x{position:absolute;right:4px;top:2px;font-size:16px;color:#ff8080;padding:2px 6px}
#evPanel .add{display:grid;grid-template-columns:1fr auto auto;gap:8px;margin-top:8px}
#evPanel .add input{min-height:44px;font:inherit;padding:0 10px;border-radius:8px;border:1px solid #2a343b;background:#0b1013;color:#fff}
#evPanel .rec{font-size:14px;line-height:1.5;color:#e8eef2;max-height:220px;overflow-y:auto;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:#070a0c}
#evPanel .rec span{font-variant-numeric:tabular-nums;color:#9fb0ba;margin-right:8px}
#evPanel .since{font-size:13px;color:#ffd23d;margin-top:6px}
#evPanel .srch{display:flex;gap:8px;margin-top:10px}#evPanel .srch input{flex:1;min-height:46px;font:inherit;font-size:16px;padding:0 12px;border-radius:10px;border:1px solid #3d8bff;background:#0b1013;color:#fff}#evPanel .srch button{min-height:46px}
#evPanel .none{color:#9fb0ba;font-size:14px;margin:10px 2px}
#evPanel .eg button.hit{border-color:#3d8bff}
/* printed strip */
#stripPr{position:fixed;inset:0;z-index:57;background:#e9e6df;display:flex;flex-direction:column;color:#111}
#stripPr .ph{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid #bbb;flex-wrap:wrap}
#stripPr .ph b{font-size:17px}#stripPr .ph .sp{flex:1}#stripPr .ph button{color:#111;background:#fff;border-color:#aaa}
#stripPr .pw{flex:1;overflow:auto;padding:12px;display:flex;align-items:flex-start;justify-content:center}
#stripPr canvas{background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.25);width:min(1400px,100%);height:auto}
`;
  document.head.appendChild(st);

  // ---------- Classic key layout ----------
  const kL = document.createElement('div'); kL.id = 'k15L';
  const kR = document.createElement('div'); kR.id = 'k15R';
  $('mon').append(kL, kR);
  const cell = (cls, label, ...els) => { const d = document.createElement('div'); d.className = 'kc ' + cls; const l = document.createElement('span'); l.className = 'kl'; l.textContent = label; d.append(l, ...els); return d; };
  let on = 'none', cE, cR, cM;
  const REF = {}; ['bNibp', 'b12', 'b15', 'bLead', 'bEvent', 'bCode', 'bTrend', 'bRm', 'bRp', 'bMm', 'bMp', 'bAuto', 'bAuto10', 'bLive', 'bTx', 'bSil', 'bSnd', 'bCpr', 'bSync', 'bPace', 'bPauseP'].forEach(i => REF[i] = $(i));
  const el = id => REF[id] || $(id);
  $('bSil').innerHTML = '<span class="led"></span>Alarms';
  const LBL = [['bRm', '−'], ['bRp', '+'], ['bMm', '−'], ['bMp', '+']];
  const phoneUp = () => innerWidth <= 700 && innerHeight > innerWidth;
  function wanted() { return phoneUp() ? 'none' : (M.is35() ? 't35' : 'k15'); }
  function build() {
    kL.append($('b12'), $('bTx'), $('bCode'), $('bPrint'));
    cE = cell('kenergy', 'Energy', $('bEm'), $('vJ'), $('bEp'));
    cR = cell('kpace', 'Rate', $('bRm'), $('vRate'), $('bRp'));
    cM = cell('kpace', 'Current', $('bMm'), $('vMa'), $('bMp'));
    // two columns, read across: inner (monitoring) | outer (therapy)
    kR.append($('bAnalyze'), cE, $('bCpr'), $('bCharge'), $('bSync'), $('bShock'), $('bLead'), $('bDis'), $('bNibp'), $('bPace'), $('bAuto'), cR, $('bSil'), cM, $('bEvent'), $('bPauseP'), $('bTrend'), $('bSnd'));
    LBL.forEach(([id, t]) => { const e = el(id); if (e.dataset.t0 == null) e.dataset.t0 = e.textContent; e.textContent = t; });
    $('mon').classList.add('k15');
  }
  // ---------- Touchscreen: category soft keys, like the newer monitor (12-LEAD, EVENTS, ALARMS, THERAPY ...) ----------
  const tBar = document.createElement('div'); tBar.id = 't35Bar';
  const tPop = document.createElement('div'); tPop.id = 't35Pop';
  const tHold = document.createElement('div'); tHold.style.display = 'none';
  $('mon').append(tBar, tPop, tHold);
  const park = () => tPop.querySelectorAll('.pg>*').forEach(c => tHold.appendChild(c));
  const CATS = [
    ['cPr', '⎙', null, null],
    ['cNi', 'NIBP', 'NIBP', ['bNibp', 'bAuto', 'bAuto10'], true],
    ['cTw', '12-Lead', '12-Lead', ['b12', 'b15', 'bLive', 'bTx', 'bLead'], true],
    ['cEv', 'Events', 'Events', ['bEvent', 'bCode', 'bTrend'], true],
    ['cAl', '<span class="led"></span>Alarms', 'Alarms', ['bSil', 'alCfgT', 'bSnd'], false],
    ['cTh', '\u26A1\uFE0E Therapy', 'Therapy', ['bCpr', 'bSync', 'bPace', 'tRate', 'tCur', 'bPauseP'], false]];
  const T35LBL = [['bNibp', 'Start NIBP'], ['b12', 'Acquire 12-lead'], ['b15', 'Acquire 15-lead'], ['bLead', 'Change ECG lead'], ['bEvent', 'Drugs & events'], ['bCode', 'Code summary'], ['bTrend', 'Trends']];
  const alCfg = mk('alCfgT', 'Alarm settings'); alCfg.addEventListener('click', () => $('mAlSet').click());
  let tR, tM, openCat = null;
  CATS.forEach(([id, html]) => { const b = document.createElement('button'); b.id = id; b.innerHTML = html; tBar.appendChild(b); });
  $('cPr').title = 'Print strip'; $('cPr').addEventListener('click', () => { closePop(); $('bPrint').click(); });
  function closePop() { park(); tPop.classList.remove('open'); tBar.querySelectorAll('button').forEach(b => b.classList.remove('on')); openCat = null; }
  function openPop(cat) {
    const [id, , title, items, closeAfter] = cat;
    if (openCat === id) { closePop(); return; }
    closePop(); openCat = id; $(id).classList.add('on');
    park(); tPop.innerHTML = `<div class="ph"><span>${title}</span><button class="pc">Close</button></div><div class="pg"></div>`;
    const pg = tPop.querySelector('.pg');
    items.forEach(k => { const e = k === 'tRate' ? tR : k === 'tCur' ? tM : k === 'alCfgT' ? alCfg : el(k); if (e) pg.appendChild(e); });
    tPop.querySelector('.pc').addEventListener('click', closePop);
    tPop.dataset.close = closeAfter ? '1' : '';
    tPop.classList.add('open');
    const r = $(id).getBoundingClientRect(), lim = G[0].getBoundingClientRect().left - 8;
    tPop.style.width = Math.min(540, lim - 16) + 'px'; const w = tPop.offsetWidth;
    tPop.style.left = Math.max(8, Math.min(lim - w, r.left + r.width / 2 - w / 2)) + 'px';
    tPop.style.bottom = (innerHeight - r.top + 8) + 'px';
  }
  tPop.addEventListener('click', e => { const b = e.target.closest('.pg button'); if (b && tPop.dataset.close && b.id !== 'bLive') setTimeout(closePop, 120); });
  document.addEventListener('pointerdown', e => { if (openCat && !tPop.contains(e.target) && !tBar.contains(e.target)) closePop(); });
  CATS.forEach(c => { if (c[3]) $(c[0]).addEventListener('click', () => openPop(c)); });
  function buildT35() {
    tR = cell('kpace', 'Pacing rate', $('bRm'), $('vRate'), $('bRp'));
    tM = cell('kpace', 'Current', $('bMm'), $('vMa'), $('bMp'));
    T35LBL.concat(LBL).forEach(([id, t]) => { const e = el(id); if (e.dataset.t0 == null) e.dataset.t0 = e.textContent; e.textContent = t; });
    $('bSil').innerHTML = '<span class="led"></span>Silence alarms';
    CATS.forEach(c => (c[3] || []).forEach(k => { const e = k === 'tRate' ? tR : k === 'tCur' ? tM : k === 'alCfgT' ? alCfg : el(k) || $(k); if (e) tHold.appendChild(e); }));
    $('mon').classList.add('t35');
  }
  function restore() {
    ORIG.forEach((kids, i) => kids.forEach(k => G[i].appendChild(k)));
    closePop && closePop();
    [cE, cR, cM, tR, tM].forEach(c => c && c.remove()); cE = cR = cM = tR = tM = null;
    alCfg.remove();
    T35LBL.concat(LBL).forEach(([id]) => { const e = el(id); if (e.dataset.t0 != null) { e.textContent = e.dataset.t0; delete e.dataset.t0; } });
    $('bSil').innerHTML = '<span class="led"></span>Alarms';
    $('mon').classList.remove('t35');
    $('mon').classList.remove('k15');
  }
  function apply(w) { restore(); if (w === 'k15') build(); else if (w === 't35') buildT35(); on = w; }
  function sync() { const w = wanted(); if (w === on) return; apply(w); requestAnimationFrame(() => M.resize()); }
  const origResize = M.resize; M.resize = function () { const w = wanted(); if (w !== on) apply(w); return origResize.apply(this, arguments); };
  ['layClassic', 'layTouch'].forEach(id => $(id).addEventListener('click', () => setTimeout(sync, 0)));
  window.addEventListener('resize', sync);
  setInterval(() => { if (!$('mon').classList.contains('hide')) sync(); }, 1000);
  // alarm LED + charged Shock key
  setInterval(() => {
    const al = $('mAlarm').classList.contains('on'); $('bSil').classList.toggle('alarming', al); $('cAl').classList.toggle('alarming', al);
    $('bShock').classList.toggle('ready', !!(M.dev && M.dev.charged));
  }, 250);

  // ---------- Pause (hold): pacing rate drops to 25% so the underlying rhythm shows ----------
  let paused = null;
  const pDown = e => { if (e) e.preventDefault(); const p = M.dev && M.dev.pace; if (!p || !p.on || paused) return; paused = p.rate; p.rate = Math.max(10, Math.round(p.rate / 4)); M.updDev(); M.banner('Pacing paused — rate ' + p.rate + ' ppm'); };
  const pUp = () => { if (paused == null) return; M.dev.pace.rate = paused; paused = null; M.updDev(); M.banner('Pacing resumed'); };
  $('bPauseP').addEventListener('pointerdown', pDown);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => $('bPauseP').addEventListener(t, pUp));

  // ---------- Transmit / Code Summary ----------
  $('bTx').addEventListener('click', () => {
    const s = K.TL.s; if (!s) { M.banner('Acquire a 12-lead first'); return; }
    M.event('transmit', { pattern: s.pattern, f15: K.TL.fifteen }); M.banner((K.TL.fifteen ? '15' : '12') + '-lead transmitted');
  });
  $('bCode').addEventListener('click', () => { if (window.KX && KX.showTrends) KX.showTrends(); else $('bTrend').click(); });

  // ---------- Print: 10-second strip of the monitored lead ----------
  const prt = document.createElement('div'); prt.id = 'stripPr'; prt.className = 'hide';
  prt.innerHTML = '<div class="ph"><b>Printed strip</b><span id="stripInfo"></span><span class="sp"></span><button id="stripClose">Close</button></div><div class="pw"><canvas id="cStrip"></canvas></div>';
  document.body.appendChild(prt);
  $('stripClose').addEventListener('click', () => prt.classList.add('hide'));
  $('bPrint').addEventListener('click', () => {
    const s = Object.assign({}, M.live()); const lead = ECG.LEADS.includes(M.dev.lead) ? M.dev.lead : 'II';
    const c = $('cStrip'), W = 2000, H = 430; c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const mm = W / 252, top = 70, gh = H - top - 20; // 250 mm (10 s at 25 mm/s)
    for (let i = 0; i * mm <= W; i++) { x.strokeStyle = i % 5 ? '#f6caca' : '#e58f8f'; x.lineWidth = i % 5 ? 1 : 1.6; x.beginPath(); x.moveTo(i * mm, top); x.lineTo(i * mm, top + gh); x.stroke(); }
    for (let j = 0; j * mm <= gh; j++) { x.strokeStyle = j % 5 ? '#f6caca' : '#e58f8f'; x.lineWidth = j % 5 ? 1 : 1.6; x.beginPath(); x.moveTo(0, top + j * mm); x.lineTo(W, top + j * mm); x.stroke(); }
    const now = new Date(); const hr = ECG.hrFrom(M.sch, s);
    const vit = [`${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, `Elapsed ${$('mClock').textContent}`, `HR ${hr == null ? '---' : hr}`, `SpO2 ${s.spo2Off || !ECG.perfusing(s) ? '---' : s.spo2 + '%'}`, `EtCO2 ${s.co2Off ? '---' : s.etco2}`, `NIBP ${$('vBp').textContent}`, `Lead ${lead}  x1.0  25 mm/s`];
    x.fillStyle = '#111'; x.font = 'bold 26px system-ui'; x.fillText(vit.slice(0, 2).join('    '), 16, 32); x.font = '24px system-ui'; x.fillText(vit.slice(2).join('    '), 16, 60);
    if (s.leadsOff) { x.font = 'bold 40px system-ui'; x.fillStyle = '#c00'; x.fillText('LEADS OFF', W / 2 - 110, top + gh / 2); }
    else {
      const d = ECG.twelveLead(Object.assign({}, s, { cpr: 0 }), [lead]); const arr = d[lead], fs = 250, mv = 10 * mm, base = top + gh * 0.58;
      x.strokeStyle = '#111'; x.lineWidth = 2.2; x.lineJoin = 'round'; x.beginPath();
      for (let i = 0; i < arr.length; i++) { const px = 4 * mm + (i / fs) * 25 * mm; const py = base - arr[i] * mv; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
      x.stroke();
      x.strokeStyle = '#111'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(mm * 0.5, base); x.lineTo(mm * 1, base); x.lineTo(mm * 1, base - mv); x.lineTo(mm * 3, base - mv); x.lineTo(mm * 3, base); x.lineTo(mm * 3.8, base); x.stroke();
    }
    $('stripInfo').textContent = `Lead ${lead} · ${ECG.RHYTHMS[s.rhythm] || s.rhythm}`;
    prt.classList.remove('hide'); M.event('print', { lead });
  });

  // ---------- Event: time-stamp drugs and interventions ----------
  const DRUGS = [
    ['Epinephrine 1 mg', '0.1 mg/mL IV/IO'], ['Epinephrine 0.01 mg/kg', 'peds IV/IO'], ['Amiodarone 300 mg', 'IV/IO'], ['Amiodarone 150 mg', 'IV/IO (over 10 min if pulse)'], ['Amiodarone 5 mg/kg', 'peds'],
    ['Magnesium sulfate 2 g', 'torsades / severe asthma'], ['Sodium bicarbonate 1 mEq/kg', 'IV/IO'], ['Calcium chloride 1 g', 'IV/IO'], ['Calcium gluconate 1 g', 'IV/IO'],
    ['Atropine 1 mg', 'IV/IO'], ['Atropine 0.02 mg/kg', 'peds (min 0.1 mg)'], ['Adenosine 12 mg', 'rapid push + flush'], ['Adenosine 0.1 mg/kg', 'peds, 1st dose'], ['Adenosine 0.2 mg/kg', 'peds, 2nd dose'],
    ['Push-dose epi 10 mcg/mL', '0.5–2 mL'], ['Epinephrine 0.5 mg IM', '1 mg/mL'], ['Epinephrine 0.01 mg/kg IM', 'peds (max 0.5 mg)'],
    ['Naloxone 2 mg', 'IV/IO/IN'], ['Naloxone 0.1 mg/kg', 'peds'], ['Dextrose 10% 250 mL', 'IV/IO'], ['D50 25 g', 'IV/IO'], ['Oral glucose 15 g', 'if able to swallow'],
    ['Normal saline 500 mL', 'bolus'], ['Normal saline 1000 mL', 'bolus / crush'], ['Normal saline 20 mL/kg', 'peds bolus'],
    ['Lactated Ringer\'s 500 mL', 'LR bolus (not for TBI / cirrhosis)'], ['Lactated Ringer\'s 1000 mL', 'LR bolus / burns'], ['Lactated Ringer\'s 20 mL/kg', 'LR peds bolus'],
    ['Aspirin 324 mg', 'chewed'], ['Nitroglycerin 0.4 mg SL', ''], ['Fentanyl 50 mcg', 'IV/IM'],
    ['Albuterol + ipratropium neb', '2.5–3 mg + 0.5 mg'], ['Methylprednisolone 125 mg', 'IV/IM'], ['Diphenhydramine 50 mg', 'IV/IM'],
    ['Midazolam 5 mg', 'sedation'], ['Etomidate 10 mg', 'sedation'], ['Ketamine 25 mg', 'pacing sedation'],
    ['Ketamine 2 mg/kg', 'RSI induction / post-tube'], ['Etomidate 0.3 mg/kg', 'RSI induction'], ['Midazolam 0.1 mg/kg', 'peds RSI / post-tube'], ['Rocuronium 1 mg/kg', 'RSI paralytic'], ['Vecuronium 0.1 mg/kg', 'RSI paralytic'],
    ['Oxygen', 'NC / NRB, titrate to SpO2 ≥94%'], ['Ondansetron 4 mg', 'IV/IM/ODT, nausea'], ['Promethazine 25 mg', 'IVPB in up to 250 mL, never push'], ['Tranexamic acid (TXA) 2 g', 'slow IV'],
    ['Acetaminophen 1 g', 'IV'], ['Acetaminophen 15 mg/kg', 'peds PO'], ['Labetalol 10–20 mg', 'slow IV'], ['Glucagon 1 mg', 'IV/IO (optional med)'],
    ['Hydroxocobalamin 5 g', 'in 200 mL over 15 min, separate IV'], ['DuoDote auto-injector', 'IM, OLMCP'],
    ['Diphenhydramine 1 mg/kg', 'peds IM/IV/IO (up to 25 mg)'], ['Methylprednisolone peds (by age)', 'peds IV/IO, 12.5 mg/mL'], ['Methylprednisolone 2 mg/kg IM', 'peds, no IV/IO access'],
    ['Morphine 0.1 mg/kg', 'peds IV/IO/IM (up to 2 mg)'], ['Fentanyl up to 2 mcg/kg', 'IV/IO/IM/IN'], ['Ibuprofen 10 mg/kg', 'peds PO'],
    ['Dextrose 10% 5 mL/kg', 'peds IV/IO (up to 150 mL)'], ['Dextrose 25% 2 mL/kg', 'peds IV/IO (up to 50 mL)'],
    ['Calcium chloride 20 mg/kg', 'peds IV/IO'], ['Calcium gluconate 20 mg/kg', 'peds slow IV/IO'], ['Calcium gluconate 40 mg/kg', 'peds IV/IO'],
    ['Magnesium sulfate 50 mg/kg', 'peds IV/IO (up to 2 g)'], ['Tranexamic acid 30 mg/kg', 'peds slow IV/IO (up to 2 g)'],
    ['Midazolam 0.2 mg/kg IM/IN', 'peds (up to 5 mg)'], ['Ketamine 1 mg/kg', 'behavioral / refractory seizure, IV/IO/IN'], ['Ketamine 4 mg/kg IM', 'severe behavioral, IM'],
    ['Etomidate 0.1 mg/kg', 'cardioversion sedation']];
  const AIR = ['Suction', 'OPA/NPA', 'Pre-oxygenation (NRB + NC)', 'Intubation (ETT + bougie)', 'Tube confirmed (waveform EtCO2)', 'i-gel', 'Surgical cricothyrotomy', 'Needle cricothyrotomy'];

  // ---------- weight-based dose calculation (2026 KFD protocol doses and limits) ----------
  const DOSE = {
    'Epinephrine 0.01 mg/kg': { per: 0.01, u: 'mg', max: 1, note: '0.1 mL/kg of 0.1 mg/mL (1:10,000)' },
    'Epinephrine 0.01 mg/kg IM': { per: 0.01, u: 'mg', max: 0.5, note: '1 mg/mL (1:1000), up to 0.5 mg' },
    'Amiodarone 5 mg/kg': { per: 5, u: 'mg', max: c => c.arrest ? 300 : 150, note: 'up to 150 mg with a pulse' },
    'Sodium bicarbonate 1 mEq/kg': { per: 1, u: 'mEq' },
    'Atropine 0.02 mg/kg': { per: 0.02, u: 'mg', min: 0.1, note: 'minimum 0.1 mg' },
    'Adenosine 0.1 mg/kg': { per: 0.1, u: 'mg', max: 6 },
    'Adenosine 0.2 mg/kg': { per: 0.2, u: 'mg', max: 12 },
    'Naloxone 0.1 mg/kg': { per: 0.1, u: 'mg', max: 2 },
    'Normal saline 20 mL/kg': { per: 20, u: 'mL', alt: 500, note: 'up to 500 mL in non-traumatic shock' },
    "Lactated Ringer's 20 mL/kg": { per: 20, u: 'mL', alt: 500, note: 'up to 500 mL in non-traumatic shock' },
    'Ketamine 2 mg/kg': { per: 2, u: 'mg' },
    'Etomidate 0.3 mg/kg': { per: 0.3, u: 'mg' },
    'Midazolam 0.1 mg/kg': { per: 0.1, u: 'mg', max: 5 },
    'Rocuronium 1 mg/kg': { per: 1, u: 'mg', max: 36, adult: 100, note: 'adult RSI: 100 mg' },
    'Vecuronium 0.1 mg/kg': { per: 0.1, u: 'mg' },
    'Acetaminophen 15 mg/kg': { per: 15, u: 'mg', max: 1000 },
    'Diphenhydramine 1 mg/kg': { per: 1, u: 'mg', max: 25 },
    'Methylprednisolone peds (by age)': { byAge: true, u: 'mg', note: 'dose by age' },
    'Methylprednisolone 2 mg/kg IM': { per: 2, u: 'mg', max: 125 },
    'Morphine 0.1 mg/kg': { per: 0.1, u: 'mg', max: 2, note: 'one dose only' },
    'Fentanyl up to 2 mcg/kg': { per: 2, u: 'mcg', upto: true, max: c => c.adult ? 300 : 150, note: 'titrate; total up to 150 mcg peds / 300 mcg adult' },
    'Ibuprofen 10 mg/kg': { per: 10, u: 'mg' },
    'Dextrose 10% 5 mL/kg': { per: 5, u: 'mL', max: 150 },
    'Dextrose 25% 2 mL/kg': { per: 2, u: 'mL', max: 50 },
    'Calcium chloride 20 mg/kg': { per: 20, u: 'mg', max: 1000 },
    'Calcium gluconate 20 mg/kg': { per: 20, u: 'mg', max: 1000 },
    'Calcium gluconate 40 mg/kg': { per: 40, u: 'mg', max: 3000 },
    'Magnesium sulfate 50 mg/kg': { per: 50, u: 'mg', max: 2000, note: 'enter in mg (2 g = 2000 mg)' },
    'Tranexamic acid 30 mg/kg': { per: 30, u: 'mg', max: 2000, note: 'enter in mg (2 g = 2000 mg)' },
    'Midazolam 0.2 mg/kg IM/IN': { per: 0.2, u: 'mg', max: 5 },
    'Ketamine 1 mg/kg': { per: 1, u: 'mg' },
    'Ketamine 4 mg/kg IM': { per: 4, u: 'mg' },
    'Etomidate 0.1 mg/kg': { per: 0.1, u: 'mg' }
  };
  // methylprednisolone IV/IO by age (KFD drug reference): age in months -> mg
  const METHYL_AGE = [[2, 6.25, 'under 2 months'], [12, 12.5, '2 to 11 months'], [36, 25, '1 year to 35 months'], [60, 37.5, '3 to 4 years'], [120, 50, '5 to 9 years'], [168, 62.5, '10 to 13 years']];
  const ageTxt = mo => mo < 24 ? Math.round(mo) + ' months' : Math.floor(mo / 12) + ' years';
  const rnd = v => v < 10 ? Math.round(v * 100) / 100 : v < 100 ? Math.round(v * 10) / 10 : Math.round(v);
  const fmt = v => String(rnd(v));
  function doseCtx() { const p = M.p || {}; return { arrest: !!p.pulseless || /^(vf|vt|pvt|torsades|asys|pea)$/.test(p.rhythm || '') && !(p.sbp > 0) }; }
  function calcDose(name, wt, ctx, ageMo) {
    const r = DOSE[name]; if (!r) return null; ctx = ctx || doseCtx();
    if (r.byAge) {
      if (!(ageMo >= 0)) return null;
      const row = METHYL_AGE.find(x => ageMo < x[0]);
      if (!row) return { dose: 125, u: r.u, how: `Age ${ageTxt(ageMo)}: 14 years or older, adult dose 125 mg` };
      return { dose: row[1], u: r.u, how: `Age ${ageTxt(ageMo)} (${row[2]}): ${row[1]} mg (${row[1] / 12.5} mL of 12.5 mg/mL)` };
    }
    if (!(wt > 0)) return null; ctx.adult = wt >= 37;
    if (r.upto) { const max = typeof r.max === 'function' ? r.max(ctx) : r.max; const lim = Math.min(r.per * wt, max != null ? max : Infinity); return { dose: rnd(lim), u: r.u, upto: true, how: `up to ${r.per} ${r.u}/kg × ${wt} kg = ${fmt(r.per * wt)} ${r.u}${max != null && r.per * wt > max ? ` → total max ${max} ${r.u}` : ''}; any dose up to ${fmt(lim)} ${r.u} is within protocol` }; }
    if (r.adult && wt >= 37) return { dose: r.adult, u: r.u, how: `Adult (37 kg or more): ${r.adult} ${r.u} flat dose` };
    const raw = r.per * wt; let d = raw, lim = '';
    const max = typeof r.max === 'function' ? r.max(ctx) : r.max;
    if (max != null && d > max) { d = max; lim = ` → max ${max} ${r.u}`; }
    if (r.min != null && d < r.min) { d = r.min; lim = ` → minimum ${r.min} ${r.u}`; }
    return { dose: rnd(d), u: r.u, alt: r.alt && raw > r.alt ? r.alt : null, how: `${r.per} ${r.u}/kg × ${wt} kg = ${fmt(raw)} ${r.u}${lim}` };
  }
  function checkDose(entered, c) {
    if (!c || !(entered >= 0)) return false;
    if (c.upto) return entered > 0 && entered <= c.dose * 1.05;
    const near = v => Math.abs(entered - v) <= Math.max(0.1 * v, 0.005);
    return near(c.dose) || (c.alt != null && near(c.alt));
  }
  const ACTS = ['CPR started', 'Rhythm check', 'Pulse check', 'BVM ventilation', 'IO access', 'IV access', 'Advanced airway', 'Modified Valsalva', 'Blood glucose check', 'Needle decompression', 'CPAP', 'Active rewarming', 'OLMCP consult', 'ROSC', 'Re-arrest', 'Pacing started', 'Cardioversion', 'Termination of resuscitation'];
  let custom = LS.get('evCustom', []); let recent = [];
  const pan = document.createElement('div'); pan.id = 'evPanel'; pan.className = 'hide'; document.body.appendChild(pan);
  const clock = () => $('mClock').textContent || '00:00';
  function sinceEpi() { const e = recent.filter(r => /^Epinephrine (1 mg|0\.01 mg\/kg)$/.test(r.name)); if (!e.length) return ''; const s = Math.floor((Date.now() - e[0].at) / 1000); return `Last epinephrine ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} ago (${e.length} given)`; }
  const az = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
  let query = '';
  // search matches any word start or text inside the name or its note (e.g. "epi", "IM", "peds", "cric")
  function filter() {
    const t = query.trim().toLowerCase(); let any = 0;
    pan.querySelectorAll('.eg').forEach(g => {
      let n = 0; g.querySelectorAll('button[data-n]').forEach(b => { const ok = !t || b.textContent.toLowerCase().replace('×', '').includes(t); b.classList.toggle('hide', !ok); b.classList.toggle('hit', !!t && ok); if (ok) n++; });
      const h = g.previousElementSibling; const empty = g.querySelector('.empty');
      if (h && h.tagName === 'H4') h.classList.toggle('hide', !!t && !n); g.classList.toggle('hide', !!t && !n); if (empty) empty.classList.toggle('hide', !!t);
      any += n;
    });
    const none = $('evNone'); if (none) none.classList.toggle('hide', !t || any > 0);
    if (t && !any && $('evNew') && !$('evNew').value) $('evNew').placeholder = 'Add "' + query.trim() + '"';
  }
  function render() {
    const btn = (n, sub, x) => `<button data-n="${esc(n)}">${esc(n)}${sub ? `<small>${esc(sub)}</small>` : ''}${x ? '<span class="x" data-del="' + esc(n) + '">×</span>' : ''}</button>`;
    pan.innerHTML = `<div class="card"><div class="hh"><b>Event</b><span class="clk">Elapsed ${esc(clock())}</span><span class="sp"></span><button id="evClose">Close</button></div>
      <div class="since">${esc(sinceEpi())}</div>
      <div class="srch"><input id="evQ" type="search" autocomplete="off" placeholder="Search drugs and interventions (e.g. epi, amio, cric)"><button id="evQx">Clear</button></div>
      <div class="none hide" id="evNone">No match. Add it below with Add or Log once.</div>
      <h4>Drugs and fluids (A–Z) — tap to time-stamp</h4><div class="eg">${[...DRUGS].sort((a, b) => az(a[0], b[0])).map(d => btn(d[0], d[1])).join('')}</div>
      <h4>Airway (A–Z)</h4><div class="eg">${[...AIR].sort(az).map(a => btn(a)).join('')}</div>
      <h4>Interventions (A–Z)</h4><div class="eg">${[...ACTS].sort(az).map(a => btn(a)).join('')}</div>
      <h4>Added by you</h4><div class="eg">${custom.length ? [...custom].sort(az).map(c => btn(c, '', true)).join('') : '<span class="empty" style="color:#9fb0ba;font-size:13px">None yet — add a drug or event below.</span>'}</div>
      <div class="add"><input id="evNew" maxlength="60" placeholder="Add a drug or event, e.g. Fentanyl 50 mcg"><button id="evAdd">Add</button><button id="evOnce">Log once</button></div>
      <h4>Logged this scenario</h4><div class="rec">${recent.length ? recent.map(r => `<div><span>${esc(r.clk)}</span>${esc(r.name)}</div>`).join('') : '<span style="color:#9fb0ba">Nothing yet.</span>'}</div></div>`;
    $('evClose').addEventListener('click', () => pan.classList.add('hide'));
    pan.querySelectorAll('.eg button[data-n]').forEach(b => b.addEventListener('click', e => {
      const del = e.target.closest('[data-del]'); if (del) { e.stopPropagation(); custom = custom.filter(c => c !== del.dataset.del); LS.set('evCustom', custom); render(); return; }
      pick(b.dataset.n);
    }));
    const q = $('evQ');
    q.addEventListener('input', () => { query = q.value; filter(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const hits = [...pan.querySelectorAll('.eg button[data-n]')].filter(b => !b.classList.contains('hide')); if (hits.length === 1) hits[0].click(); } });
    $('evQx').addEventListener('click', () => { q.value = ''; query = ''; filter(); q.focus(); });
    q.value = query; filter();
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => q.focus(), 0);
    const val = () => ($('evNew').value || '').trim();
    $('evAdd').addEventListener('click', () => { const v = val(); if (!v) return; if (!custom.includes(v)) { custom.push(v); LS.set('evCustom', custom); } render(); });
    $('evOnce').addEventListener('click', () => { const v = val(); if (v) log(v); });
  }
  function log(name, extra) {
    const x = extra || {}; const dtx = x.dose != null ? ` (${x.dose} ${x.unit})` : '';
    recent.unshift({ name: name + dtx, clk: clock(), at: Date.now() });
    M.event('drug', Object.assign({ name, clk: clock() }, x));
    M.banner(name + dtx + ' — ' + clock());
    pan.classList.add('hide');
  }
  // dose result for a weight-based drug: entered dose (or skipped) against the protocol dose for this patient
  function doseResult(name, entered, wtIn, ageIn) {
    const r = DOSE[name];
    const known = (M.p && M.p.wt) || null; const wt = known || (+wtIn > 0 ? +wtIn : null);
    const kAge = M.p && M.p.ageMo != null && M.p.ageMo !== '' ? +M.p.ageMo : null; const ageMo = kAge != null ? kAge : (+ageIn >= 0 && ageIn !== '' && ageIn != null ? +ageIn : null);
    const c = calcDose(name, wt, null, ageMo);
    const x = r.byAge ? { ageMo, ageGiven: kAge == null && ageMo != null, unit: r.u, dc: 1 } : { wt, wtGiven: !known && !!wt, unit: r.u, dc: 1 };
    if (c) { x.correct = c.dose; x.how = c.how; if (c.alt) x.alt = c.alt; if (c.upto) x.upto = 1; }
    if (entered === null || entered === '' || isNaN(+entered)) { x.skipped = 1; x.ok = false; }
    else { x.dose = rnd(+entered); x.ok = c ? checkDose(+entered, c) : null; }
    return x;
  }
  function logDose(name, entered, wtIn, ageIn) { log(name, doseResult(name, entered, wtIn, ageIn)); }
  // ---------- dose calculation box ----------
  const dbx = document.createElement('div'); dbx.id = 'doseBox'; dbx.className = 'hide';
  document.body.appendChild(dbx);
  const dst = document.createElement('style');
  dst.textContent = `#doseBox{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}
#doseBox .box{background:#0c1114;color:#fff;border:1px solid #3d8bff;border-radius:14px;width:min(440px,100%);padding:18px 18px 16px;box-shadow:0 10px 40px rgba(0,0,0,.7)}
#doseBox h3{margin:0 0 4px;font-size:19px}#doseBox .dn{font-size:17px;font-weight:800;color:#ffd23d}#doseBox .nt{color:#9fb0ba;font-size:13px;margin-top:2px}
#doseBox label{display:block;font-size:14px;font-weight:700;margin:14px 0 6px}#doseBox .wt{font-size:15px;margin-top:12px}
#doseBox .row{display:flex;gap:8px;align-items:center}#doseBox input{flex:1;min-height:50px;font:inherit;font-size:20px;padding:0 12px;border-radius:10px;border:1px solid #3d8bff;background:#05080a;color:#fff}
#doseBox .u{font-size:17px;font-weight:800;min-width:48px}#doseBox .bt{display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-top:16px}#doseBox .bt button{min-height:48px;font-weight:800}
#doseBox .go{background:#0a3f8f;border-color:#3d8bff}#doseBox .er{color:#ff8a8a;font-size:13px;min-height:18px;margin-top:6px}`;
  document.head.appendChild(dst);
  function openDose(name) {
    const r = DOSE[name]; const wt = r.byAge ? 1 : M.p && M.p.wt; const nt = (DRUGS.find(d => d[0] === name) || [])[1] || '';
    const am = M.p && M.p.ageMo != null && M.p.ageMo !== '' ? +M.p.ageMo : null;
    pan.classList.add('hide');
    dbx.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="dbH"><h3 id="dbH">Dose calculation</h3><div class="dn">${esc(name)}</div><div class="nt">${esc([nt, r.note].filter(Boolean).join(' · '))}</div>
      ${r.byAge ? (am != null ? `<div class="wt">Patient age: <b>${ageTxt(am)}</b></div>` : `<label for="dbA">Patient age (years; use decimals for months, e.g. 0.5)</label><div class="row"><input id="dbA" type="number" inputmode="decimal" min="0" step="any"><span class="u">yrs</span></div>`)
        : wt ? `<div class="wt">Patient weight: <b>${wt} kg</b></div>` : `<label for="dbW">Patient weight (kg)</label><div class="row"><input id="dbW" type="number" inputmode="decimal" min="0" step="any" placeholder="Ask for it or estimate"><span class="u">kg</span></div>`}
      <label for="dbD">Dose you are giving</label><div class="row"><input id="dbD" type="number" inputmode="decimal" min="0" step="any"><span class="u">${esc(r.u)}</span></div>
      <div class="er" id="dbE"></div>
      <div class="bt"><button class="go" id="dbGo">Give and log</button><button id="dbSkip">Skip</button><button id="dbX">Cancel</button></div></div>`;
    dbx.classList.remove('hide');
    const D = $('dbD'), W = $('dbW'), A = $('dbA');
    setTimeout(() => (W || A || D).focus(), 0);
    const ageMoIn = () => A && A.value !== '' ? +A.value * 12 : null;
    const go = () => { const v = D.value.trim(); if (W && !(+W.value > 0)) { $('dbE').textContent = 'Enter the patient weight.'; W.focus(); return; } if (A && !(A.value !== '' && +A.value >= 0)) { $('dbE').textContent = 'Enter the patient age.'; A.focus(); return; } if (v === '' || isNaN(+v) || +v < 0) { $('dbE').textContent = 'Enter the dose, or tap Skip.'; D.focus(); return; } dbx.classList.add('hide'); logDose(name, v, W && W.value, ageMoIn()); };
    $('dbGo').addEventListener('click', go);
    [D, W, A].forEach(el => el && el.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
    $('dbSkip').addEventListener('click', () => { dbx.classList.add('hide'); logDose(name, null, W && W.value, ageMoIn()); });
    $('dbX').addEventListener('click', () => dbx.classList.add('hide'));
    dbx.addEventListener('click', e => { if (e.target === dbx) dbx.classList.add('hide'); }, { once: true });
  }
  const pick = name => DOSE[name] ? openDose(name) : log(name);
  $('bEvent').addEventListener('click', () => { query = ''; render(); pan.classList.remove('hide'); });
  const origReset = window.KX && KX.resetMonitor; if (origReset) KX.resetMonitor = function () { recent = []; return origReset.apply(this, arguments); };
  // ---------- transmission pop-up (every mode: monitor keys, printout, student phone, practice) ----------
  const tx = document.createElement('div'); tx.id = 'txPop'; tx.className = 'hide';
  tx.innerHTML = '<div class="txc"><div class="txi" id="txIcon"></div><div class="txt" id="txTitle"></div><div class="txs" id="txSub"></div><div class="txb"><div id="txBar"></div></div><button id="txOk">OK</button></div>';
  document.body.appendChild(tx);
  const txs = document.createElement('style');
  txs.textContent = `#txPop{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);pointer-events:auto}
#txPop.hide{display:none}
#txPop .txc{background:#0c1114;border:2px solid #3d8bff;border-radius:18px;padding:22px 26px;min-width:min(360px,88vw);max-width:92vw;text-align:center;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,.7)}
#txPop .txi{font-size:44px;line-height:1;margin-bottom:6px}#txPop .txt{font-size:22px;font-weight:900}#txPop .txs{font-size:14px;color:#cfd8de;margin-top:6px;line-height:1.4}
#txPop .txb{height:8px;border-radius:4px;background:#1a2228;margin:14px 0 4px;overflow:hidden}#txPop #txBar{height:100%;width:0;background:#3d8bff;transition:width 1.6s linear}
#txPop.done .txc{border-color:#36d27a}#txPop.done #txBar{background:#36d27a}
#txPop button{margin-top:12px;min-height:44px;padding:0 28px;font-weight:800}`;
  document.head.appendChild(txs);
  let txT = null;
  function showTx(f15) {
    const kind = f15 ? '15-lead' : '12-lead';
    clearTimeout(txT); tx.classList.remove('hide', 'done');
    $('txIcon').textContent = '📡'; $('txTitle').textContent = 'Transmitting ' + kind + '…'; $('txSub').textContent = 'Sending to the receiving facility';
    const bar = $('txBar'); bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = 'width 1.6s linear'; bar.style.width = '100%';
    txT = setTimeout(() => {
      tx.classList.add('done'); $('txIcon').textContent = '✅'; $('txTitle').textContent = kind[0].toUpperCase() + kind.slice(1) + ' transmitted';
      $('txSub').textContent = 'Received by the STEMI center · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' · elapsed ' + clock();
      txT = setTimeout(() => tx.classList.add('hide'), 5000);
    }, 1700);
  }
  $('txOk').addEventListener('click', () => { clearTimeout(txT); tx.classList.add('hide'); });
  const evPrev = M.event.bind(M);
  M.event = function (ev, extra) { if (ev === 'transmit' && $('mon') && !$('mon').classList.contains('hide')) showTx(!!(extra && extra.f15)); return evPrev(ev, extra); };
  window.KFD15 = { sync, log, pick, logDose, calcDose, doseRule: n => DOSE[n] || null, recent: () => recent, pause: v => v ? pDown() : pUp(), lists: () => ({ drugs: DRUGS.map(d => d[0]).sort(az), acts: AIR.concat(ACTS).sort(az), air: [...AIR].sort(az), custom: [...custom].sort(az), notes: Object.fromEntries(DRUGS.map(d => [d[0], d[1]])), dose: Object.fromEntries(Object.entries(DOSE).map(([k, v]) => [k, { u: v.u, note: v.note || '', age: !!v.byAge }])) }) };
})();
