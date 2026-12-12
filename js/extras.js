/* KFD Sim Monitor — AED mode, CPR metronome/cycle timer, vital alarms, trends */
(function () {
  'use strict';
  const K = window.KFDSIM; if (!K) return;
  const { M, Snd, LS } = K;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = n => String(n).padStart(2, '0');
  const mmss = s => { s = Math.max(0, Math.floor(s)); return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60); };
  const X = window.KFDX = {};

  // ---------- DOM additions ----------
  const bar = $('mBar'); const g1 = bar.children[0];
  const mk = (id, txt) => { const b = document.createElement('button'); b.id = id; b.textContent = txt; return b; };
  g1.insertBefore(mk('bAnalyze', 'Analyze'), g1.firstChild);
  const g4 = document.createElement('div'); g4.className = 'grp';
  g4.append(mk('bCpr', 'CPR'), mk('bTrend', 'Trends'), mk('bSil', 'Silence'));
  bar.insertBefore(g4, bar.children[1]);
  const top = document.querySelector('#mon .top');
  const cprLab = document.createElement('span'); cprLab.id = 'mCpr'; top.insertBefore(cprLab, $('mPace'));
  const alLab = document.createElement('span'); alLab.id = 'mAlarm'; top.insertBefore(alLab, $('mPace'));
  $('mTrends').addEventListener('click', () => { $('codeCard').classList.add('hide'); X.showTrends(); });
  $('mHome').addEventListener('click', () => { location.href = location.pathname; });
  // soft-key pages for phones
  const tabs = document.createElement('div'); tabs.id = 'barTabs';
  ['Defib', 'CPR', 'Pacer', 'ECG & BP'].forEach((n, i) => { const b = document.createElement('button'); b.textContent = n; b.dataset.g = i; tabs.appendChild(b); });
  bar.parentNode.insertBefore(tabs, bar);
  const setPage = i => { [...bar.children].forEach((g, k) => g.classList.toggle('act', k === i)); [...tabs.children].forEach((b, k) => b.classList.toggle('on', k === i)); };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPage(+b.dataset.g); });
  setPage(0);
  // instructor button lives in the top bar (no floating button over the vitals)
  const fab = $('fab'); if (fab) { top.insertBefore(fab, $('mMenu')); fab.classList.add('inbar'); }
  $('mMenu').addEventListener('click', () => { const solo = K.Link && K.Link.solo; document.querySelector('#codeCard .code').style.display = solo ? 'none' : ''; });
  const st = document.createElement('style');
  st.textContent = `
#mon.aed #bEm,#mon.aed #bEp,#mon.aed #bSync,#mon.aed #bDis,#mon.aed #bCharge,#mon.aed #b12,#mon.aed #b15,#mon.aed #bLead,#mon.aed #bAuto{display:none}
#mon.aed #mBar .grp:nth-child(3){display:none}
#bAnalyze{background:#0f3b4a;border-color:#38d6ff}
#fab.inbar{position:static;min-height:34px;border-radius:8px;padding:0 10px;box-shadow:none;font-size:14px}
#barTabs{display:none}
@media (max-width:700px) and (orientation:portrait){
 #mon{grid-template-rows:auto minmax(0,1fr) auto auto!important}
 #barTabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:6px 6px 0;background:#05080a;border-top:1px solid var(--line)}
 #barTabs button{min-height:36px;font-size:13px;font-weight:700;padding:0 4px;border-radius:8px}
 #barTabs button.on{background:#1b2328;border-color:var(--acc);color:#fff}
 #mon.aed #barTabs button[data-g="2"]{display:none}
 #mon.aed #barTabs{grid-template-columns:repeat(3,minmax(0,1fr))}
 #mon .bar,#mon.touch .bar{display:block!important;overflow:visible!important;border-top:0!important;border-left:0!important;padding:6px!important}
 #mon .bar .grp,#mon.touch .bar .grp{display:none!important}
 #mon .bar .grp.act,#mon.touch .bar .grp.act{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;border:0!important;padding:0!important}
 #mon .bar .grp.act>*{width:100%!important;min-width:0!important;min-height:44px!important;font-size:14px!important;padding:0 4px!important;grid-column:auto!important;order:0!important}
 #mon .bar .grp.act .val{display:flex;align-items:center;justify-content:center;font-size:15px!important}
 #mon .tiles .tile .v{font-size:28px}#mon #tBp .v{font-size:18px}
}
#bCpr.on{background:#5a3b00;border-color:#ffb300;color:#fff}
#mCpr{font-weight:800;color:#ffd23d}#mCpr.paused{color:#ff6b6b}
#mAlarm{font-weight:800;color:#fff;background:#b31212;padding:2px 8px;border-radius:6px;display:none}
#mAlarm.on{display:inline-block;animation:fl .7s infinite alternate}
.tile.alarm{animation:alm .8s infinite alternate}
@keyframes alm{from{background:#000}to{background:#5a0000}}
#mon.touch .tile.alarm{border-color:#ff3b3b}
#trend{position:fixed;inset:0;z-index:45;background:#05080a;display:flex;flex-direction:column;color:var(--ink)}
#trend .h{display:flex;gap:8px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line);flex-wrap:wrap}
#trend .h b{font-size:16px}#trend .h .sp{flex:1}
#trend .body{flex:1;overflow:auto;padding:10px;display:grid;grid-template-columns:minmax(0,2fr) minmax(220px,1fr);gap:12px}
#trend canvas{width:100%;height:auto;display:block;background:#000;border:1px solid var(--line);border-radius:10px}
#trend .ev{font-size:14px;font-variant-numeric:tabular-nums}#trend .ev div{padding:5px 0;border-bottom:1px solid var(--line)}
#trend .ev b{color:#ffb27f}
@media(max-width:760px){#trend .body{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
  const tr = document.createElement('section'); tr.id = 'trend'; tr.className = 'hide';
  tr.innerHTML = '<div class="h"><b>Trends &amp; events</b><span class="small" id="trInfo"></span><span class="sp"></span><button id="trClear">Clear</button><button id="trClose">Close</button></div><div class="body"><div><canvas id="cTr"></canvas><p class="small">HR (green) · SpO2 (blue) · EtCO2 (yellow) · NIBP systolic (white dots). Vertical marks are events.</p></div><div class="ev" id="trEv"></div></div>';
  document.body.appendChild(tr);

  // ---------- trends ----------
  const T = { t0: Date.now(), pts: [], evs: [], scen: '' };
  X.trend = T;
  const el = () => (Date.now() - T.t0) / 1000;
  function addEv(txt) { T.evs.push({ t: el(), txt }); if (!$('trend').classList.contains('hide')) X.drawTrends(); }
  function clearTrends() { T.t0 = Date.now(); T.pts = []; T.evs = []; T.lastLabel = ''; resetCpr(); }
  const origEvent = M.event.bind(M);
  M.event = function (ev, extra) {
    origEvent(ev, extra); extra = extra || {};
    const L = { shock: () => `Shock ${extra.energy} J${extra.sync ? ' sync' : ''}`, pace: () => `Pacer ${extra.on ? 'on' : 'off'} ${extra.rate}/${extra.ma} mA`, nibp: () => 'NIBP', '12lead': () => '12-lead', '15lead': () => '15-lead', transmit: () => 'ECG transmitted', sync: () => 'Sync ' + (extra.on ? 'on' : 'off'), analyze: () => 'Analyze: ' + extra.result, cpr: () => extra.on ? 'CPR started' : `CPR paused (cycle ${extra.cycle})`, alarm: () => 'Alarm: ' + extra.text };
    if (ev === 'pace' && T.evs.length && /^Pacer/.test(T.evs[T.evs.length - 1].txt) && el() - T.evs[T.evs.length - 1].t < 4) T.evs.pop();
    addEv((L[ev] || (() => ev))());
  };
  const origApply = M.apply.bind(M);
  M.apply = function (p, ramp) {
    if (p && p.scen && p.scen !== T.scen) { const first = !T.scen; T.scen = p.scen; if (!first || T.pts.length) clearTrends(); addEv('Scenario: ' + p.scen); }
    if (p && p.label && p.label !== T.lastLabel) { T.lastLabel = p.label; addEv('State: ' + p.label); }
    if (cpr.on && p) p = Object.assign({}, p, { cpr: 1 });
    origApply(p, ramp);
  };
  function sample() {
    const s = M.live(); const hr = ECG.hrFrom(M.sch, s); const perf = ECG.perfusing(s);
    T.pts.push({ t: el(), hr: hr == null ? null : hr, sp: (!s.spo2Off && perf && !s.cpr) ? s.spo2 : null, co: (!s.co2Off && (s.rr > 0 || s.cpr)) ? s.etco2 : null, bp: null });
    if (T.pts.length > 2000) T.pts.shift();
  }
  const origNibp = M.doNibp.bind(M);
  M.doNibp = function (auto) { origNibp(auto); setTimeout(() => { if (M.nibp && M.nibp.sys) T.pts.push({ t: el(), bp: M.nibp.sys, nb: M.nibp.sys + '/' + M.nibp.dia }); }, 9200); };
  X.drawTrends = function () {
    const c = $('cTr'); const r = c.getBoundingClientRect(); const W = Math.max(320, r.width || 700), H = Math.round(W * 0.55), d = 2;
    c.width = W * d; c.height = H * d; const x = c.getContext('2d'); x.scale(d, d); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const end = Math.max(60, el()), L = 40, R = W - 12, Tp = 14, B = H - 26;
    const px = t => L + (t / end) * (R - L), py = (v, lo, hi) => B - ((v - lo) / (hi - lo)) * (B - Tp);
    x.strokeStyle = '#1f272d'; x.lineWidth = 1; x.fillStyle = '#7f8b94'; x.font = '11px system-ui';
    [0, 50, 100, 150, 200].forEach(v => { const y = py(v, 0, 220); x.beginPath(); x.moveTo(L, y); x.lineTo(R, y); x.stroke(); x.fillText(v, 6, y + 4); });
    const step = end > 900 ? 300 : end > 300 ? 60 : 30;
    for (let t = 0; t <= end; t += step) { const X0 = px(t); x.fillText(mmss(t), X0 - 14, H - 8); }
    T.evs.forEach(e => { const X0 = px(e.t); x.strokeStyle = /Shock/.test(e.txt) ? '#ff3b3b' : /Pacer/.test(e.txt) ? '#38d6ff' : '#3a444b'; x.beginPath(); x.moveTo(X0, Tp); x.lineTo(X0, B); x.stroke(); if (/Shock/.test(e.txt)) { x.fillStyle = '#ff3b3b'; x.fillText('⚡', X0 - 4, Tp + 10); } });
    const line = (k, col, lo, hi) => { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); let on = false; T.pts.forEach(p => { if (p[k] == null) { if (k !== 'bp') on = false; return; } const X0 = px(p.t), Y = py(p[k], lo, hi); on ? x.lineTo(X0, Y) : x.moveTo(X0, Y); on = true; }); x.stroke(); };
    line('hr', '#3dff6e', 0, 220); line('sp', '#38d6ff', 0, 220); line('co', '#ffd23d', 0, 220);
    x.fillStyle = '#f2f2f2'; T.pts.forEach(p => { if (p.bp) { x.beginPath(); x.arc(px(p.t), py(p.bp, 0, 220), 4, 0, 7); x.fill(); } });
    $('trEv').innerHTML = T.evs.length ? T.evs.slice().reverse().map(e => `<div><b>${mmss(e.t)}</b>  ${esc(e.txt)}</div>`).join('') : '<div class="small">No events yet.</div>';
    $('trInfo').textContent = (T.scen ? T.scen + ' · ' : '') + 'elapsed ' + mmss(el());
  };
  X.showTrends = function () { $('trend').classList.remove('hide'); requestAnimationFrame(X.drawTrends); };
  $('bTrend').addEventListener('click', X.showTrends);
  $('trClose').addEventListener('click', () => $('trend').classList.add('hide'));
  $('trClear').addEventListener('click', () => { clearTrends(); X.drawTrends(); });

  // ---------- CPR metronome + 2-min cycle ----------
  const cpr = { on: false, cycleT: 0, cycle: 1, pauseT: 0, iv: null, total: 0, started: false };
  X.cpr = cpr;
  function setCpr(on) {
    cpr.on = on; cpr.started = cpr.started || on; $('bCpr').classList.toggle('on', on); $('bCpr').textContent = on ? 'Pause CPR' : 'CPR';
    M.p.cpr = on ? 1 : 0; cpr.pauseT = 0;
    clearInterval(cpr.iv);
    if (on) { Snd.ensure(); cpr.iv = setInterval(() => Snd.tone(1250, 0.035, 0.05, 'square'), 60000 / 110); }
    M.event('cpr', { on, cycle: cpr.cycle });
    updCpr();
  }
  function resetCpr() { if (cpr.on) { clearInterval(cpr.iv); cpr.on = false; $('bCpr').classList.remove('on'); $('bCpr').textContent = 'CPR'; M.p.cpr = 0; } cpr.cycleT = 0; cpr.cycle = 1; cpr.pauseT = 0; cpr.started = false; updCpr(); }
  function updCpr() {
    const lab = $('mCpr');
    if (!cpr.started) { lab.textContent = ''; return; }
    if (cpr.on) { lab.className = ''; lab.textContent = `CPR ${mmss(cpr.cycleT)} · cycle ${cpr.cycle}`; }
    else { lab.className = cpr.pauseT > 10 ? 'paused' : ''; lab.textContent = `Hands off ${cpr.pauseT}s · cycle ${cpr.cycle}`; }
  }
  $('bCpr').addEventListener('click', () => setCpr(!cpr.on));
  $('cprReset').addEventListener('click', () => { resetCpr(); M.banner('CPR timer reset'); });
  setInterval(() => {
    if (cpr.on) {
      cpr.cycleT++;
      if (cpr.cycleT === 110) M.banner('10 seconds to rhythm check — charge if shockable');
      if (cpr.cycleT >= 120) { cpr.cycleT = 0; cpr.cycle++; M.banner('2 minutes — switch compressors, rhythm check'); [0, 250, 500].forEach(ms => setTimeout(() => Snd.tone(880, 0.18, 0.08, 'square'), ms)); M.event('cpr', { on: true, cycle: cpr.cycle, lap: 1 }); }
    } else if (cpr.started) cpr.pauseT++;
    updCpr();
  }, 1000);

  // ---------- AED mode / Analyze ----------
  function setMode(m) { $('mon').classList.toggle('aed', m === 'aed'); $('modeMan').classList.toggle('on', m !== 'aed'); $('modeAed').classList.toggle('on', m === 'aed'); LS.set('mode', m); if (m === 'aed') { M.dev.sync = false; M.dev.pace.on = false; M.updDev(); } }
  $('modeMan').addEventListener('click', () => setMode('manual'));
  $('modeAed').addEventListener('click', () => setMode('aed'));
  setMode(LS.get('mode', 'manual'));
  let analyzing = false;
  $('bAnalyze').addEventListener('click', () => {
    if (analyzing) return; Snd.ensure();
    const s = M.live();
    if (s.leadsOff) { M.banner('Connect pads'); return; }
    if (s.cpr) { M.banner('Motion detected — stop CPR'); M.event('analyze', { result: 'motion detected (CPR not paused)' }); return; }
    analyzing = true; M.dev.sync = false; M.updDev(); M.banner('Analyzing — stand clear');
    let n = 0; const iv = setInterval(() => { n++; if (M.live().cpr) { clearInterval(iv); analyzing = false; M.banner('Motion detected — stop CPR'); M.event('analyze', { result: 'motion detected' }); return; } if (n >= 5) { clearInterval(iv); finish(); } }, 1000);
    function finish() {
      analyzing = false; const s2 = M.live(); const rh = s2.rhythm;
      const shockable = rh === 'vf' || rh === 'fvf' || rh === 'tdp' || (rh === 'vt' && (s2.hr || 0) >= 150) || (rh === 'wpwaf' && (s2.hr || 0) >= 180);
      if (shockable) {
        const peds = s2.age && s2.age !== 'adult';
        if (!M.dev.energy || $('mon').classList.contains('aed')) M.dev.energy = peds ? 50 : 360;
        M.updDev(); M.banner('Shock advised — charging'); M.event('analyze', { result: 'shock advised' });
        $('bCharge').click();
      } else { M.banner('No shock advised — resume CPR if no pulse'); M.event('analyze', { result: 'no shock advised' }); }
    }
  });

  // ---------- alarms ----------
  const AL = { on: LS.get('alarms', true), silencedUntil: 0, last: '' };
  X.alarms = AL;
  function setAl(on) { AL.on = on; LS.set('alarms', on); $('alOn').classList.toggle('on', on); $('alOff').classList.toggle('on', !on); if (!on) clearAl(); }
  $('alOn').addEventListener('click', () => setAl(true)); $('alOff').addEventListener('click', () => setAl(false)); setAl(AL.on);
  $('bSil').addEventListener('click', () => { AL.silencedUntil = Date.now() + 120000; M.banner('Alarms silenced 2 minutes'); });
  function clearAl() { ['tHR', 'tSp', 'tCo', 'tBp'].forEach(id => $(id).classList.remove('alarm')); $('mAlarm').classList.remove('on'); }
  let tick = 0;
  setInterval(() => {
    tick++;
    if (tick % 5 === 0) sample();
    if (!$('trend').classList.contains('hide') && tick % 5 === 0) X.drawTrends();
    if (!AL.on || $('mon').classList.contains('hide')) return;
    const s = M.live(); const peds = s.age && s.age !== 'adult';
    const lim = peds ? { hrLo: 70, hrHi: 160, sp: 92, coLo: 25, coHi: 50, rrLo: 12, rrHi: 45, sbp: 76 } : { hrLo: 50, hrHi: 120, sp: 90, coLo: 25, coHi: 50, rrLo: 8, rrHi: 30, sbp: 90 };
    const act = []; const tiles = { tHR: 0, tSp: 0, tCo: 0, tBp: 0 }; let lethal = '';
    if (!s.leadsOff && !s.cpr) {
      const rh = s.rhythm;
      if (rh === 'vf' || rh === 'fvf' || rh === 'tdp' || (rh === 'vt' && s.hr >= 150)) lethal = 'VF/VT';
      else if (rh === 'asys') lethal = 'ASYSTOLE';
      const hr = ECG.hrFrom(M.sch, s);
      if (!lethal && hr != null) { if (hr < lim.hrLo) { act.push('HR low ' + hr); tiles.tHR = 1; } else if (hr > lim.hrHi) { act.push('HR high ' + hr); tiles.tHR = 1; } }
      if (lethal) tiles.tHR = 1;
    }
    const perf = ECG.perfusing(s);
    if (!s.spo2Off && perf && !s.cpr && s.spo2 < lim.sp) { act.push('SpO2 low ' + Math.round(s.spo2)); tiles.tSp = 1; }
    if (!s.co2Off && s.rr > 0 && !s.cpr && perf) {
      if (s.etco2 < lim.coLo) { act.push('EtCO2 low ' + s.etco2); tiles.tCo = 1; } else if (s.etco2 > lim.coHi) { act.push('EtCO2 high ' + s.etco2); tiles.tCo = 1; }
      if (s.rr < lim.rrLo || s.rr > lim.rrHi) { act.push('RR ' + s.rr); tiles.tCo = 1; }
    } else if (!s.co2Off && s.rr === 0 && !s.cpr && perf) { act.push('Apnea'); tiles.tCo = 1; }
    if (M.nibp && M.nibp.sys && M.nibp.sys < lim.sbp) { act.push('SBP low ' + M.nibp.sys); tiles.tBp = 1; }
    if (lethal) act.unshift(lethal);
    Object.keys(tiles).forEach(id => $(id).classList.toggle('alarm', !!tiles[id]));
    const lab = $('mAlarm'); lab.textContent = act[0] ? act[0] + (act.length > 1 ? ' +' + (act.length - 1) : '') : ''; lab.classList.toggle('on', act.length > 0);
    const key = act.join(', ');
    if (key && key.replace(/\d+/g, '') !== AL.last.replace(/\d+/g, '')) M.event('alarm', { text: key });
    AL.last = key;
    if (act.length && Date.now() > AL.silencedUntil) {
      if (lethal && tick % 3 === 0) [0, 180, 360].forEach(ms => setTimeout(() => Snd.tone(960, 0.12, 0.09, 'square'), ms));
      else if (!lethal && tick % 8 === 0) [0, 260].forEach(ms => setTimeout(() => Snd.tone(660, 0.14, 0.06, 'triangle'), ms));
    }
  }, 1000);
})();
