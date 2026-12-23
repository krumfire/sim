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
#mon.aed #bEm,#mon.aed #bEp,#mon.aed #bSync,#mon.aed #bDis,#mon.aed #bCharge,#mon.aed #b12,#mon.aed #b15,#mon.aed #bLive,#mon.aed #bLead,#mon.aed #bAuto{display:none}
#mon.aed #mBar .grp:nth-child(3){display:none}
#bAnalyze{background:#0a3f8f;border-color:#3d8bff}
.waves{position:relative}
#cLive{position:absolute;inset:0;width:100%;height:100%;z-index:3;background:#000}
#bLive.on{background:#0a3f8f;border-color:#3d8bff}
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
#bCpr.on{background:#0a3f8f;border-color:#3d8bff;color:#fff}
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
#trend .ev b{color:#ffffff}
@media(max-width:760px){#trend .body{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
  const tr = document.createElement('section'); tr.id = 'trend'; tr.className = 'hide';
  tr.innerHTML = '<div class="h"><b>Trends &amp; events</b><span class="small" id="trInfo"></span><span class="sp"></span><button id="trClear">Clear</button><button id="trClose">Close</button></div><div class="body"><div><canvas id="cTr"></canvas><p class="small">HR (green) · SpO2 (blue) · EtCO2 (yellow) · NIBP systolic (white dots). Vertical marks are events.</p></div><div class="ev" id="trEv"></div></div>';
  document.body.appendChild(tr);

  // ---------- trends ----------
  const T = { t0: Date.now(), pts: [], evs: [], scen: '' };
  X.trend = T;
  const el = () => (Date.now() - T.t0) / 1000;
  function addEv(txt, data) { T.evs.push({ t: el(), txt, data }); if (!$('trend').classList.contains('hide')) X.drawTrends(); }
  function clearTrends() { T.t0 = Date.now(); T.pts = []; T.evs = []; T.lastLabel = ''; resetCpr(); }
  const origEvent = M.event.bind(M);
  M.event = function (ev, extra) {
    origEvent(ev, extra); extra = extra || {};
    const L = { drug: () => 'Event: ' + extra.name + (window.KFD_doseTxt ? KFD_doseTxt(extra) : ''), print: () => 'Strip printed (' + extra.lead + ')', shock: () => `Shock ${extra.energy} J${extra.sync ? ' sync' : ''}`, pace: () => `Pacer ${extra.on ? 'on' : 'off'} ${extra.rate}/${extra.ma} mA`, nibp: () => 'NIBP', '12lead': () => '12-lead', '15lead': () => '15-lead', transmit: () => 'ECG transmitted', sync: () => 'Sync ' + (extra.on ? 'on' : 'off'), analyze: () => 'Analyze: ' + extra.result, cpr: () => extra.on ? 'CPR started' : `CPR paused (cycle ${extra.cycle})`, alarm: () => 'Alarm: ' + extra.text };
    if (ev === 'pace' && T.evs.length && /^Pacer/.test(T.evs[T.evs.length - 1].txt) && el() - T.evs[T.evs.length - 1].t < 4) T.evs.pop();
    const snap = (ev === '12lead' || ev === '15lead' || ev === 'transmit') ? { pattern: extra.pattern || M.p.pattern || 'normal', rhythm: M.p.rhythm, hr: M.p.hr, f15: ev === '15lead' || !!extra.f15 } : null;
    if (ev === 'teach') return;
    addEv((L[ev] || (() => ev))(), snap);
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
    const rev = T.evs.slice().reverse();
    $('trEv').innerHTML = rev.length ? rev.map((e, i) => `<div><b>${mmss(e.t)}</b>  ${esc(e.txt)}${e.data ? ` <button class="trTeach" data-i="${i}" style="min-height:34px;font-size:13px;margin-left:6px">ECG findings</button>` : ''}</div>`).join('') : '<div class="small">No events yet.</div>';
    $('trEv').querySelectorAll('.trTeach').forEach(b => b.addEventListener('click', () => { const e = rev[+b.dataset.i]; K.TL.open(Object.assign({}, M.live(), e.data), !!e.data.f15, true); }));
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
    const thruCpr = M.is35() && s.cpr;
    if (s.cpr && !thruCpr) { M.banner('Motion detected — stop CPR'); M.event('analyze', { result: 'motion detected (CPR not paused)' }); return; }
    analyzing = true; M.dev.sync = false; M.updDev(); M.banner(thruCpr ? 'Analyzing during compressions — continue CPR' : 'Analyzing — stand clear');
    let n = 0; const iv = setInterval(() => { n++; if (M.live().cpr && !thruCpr) { clearInterval(iv); analyzing = false; M.banner('Motion detected — stop CPR'); M.event('analyze', { result: 'motion detected' }); return; } if (n >= 5) { clearInterval(iv); finish(); } }, 1000);
    function finish() {
      analyzing = false; const s2 = M.live(); const rh = s2.rhythm;
      const shockable = rh === 'vf' || rh === 'fvf' || rh === 'tdp' || (rh === 'vt' && (s2.hr || 0) >= 150) || (rh === 'wpwaf' && (s2.hr || 0) >= 180);
      if (shockable) {
        const peds = s2.age && s2.age !== 'adult';
        if (!M.dev.energy || $('mon').classList.contains('aed')) M.dev.energy = peds ? 50 : 360;
        M.updDev(); M.banner(s2.cpr ? 'Shock advised — continue compressions while charging' : 'Shock advised — charging'); M.event('analyze', { result: 'shock advised' + (thruCpr ? ' (analyzed during CPR)' : '') });
        $('bCharge').click();
      } else { M.banner(s2.cpr ? 'No shock advised — continue CPR' : 'No shock advised — resume CPR if no pulse'); M.event('analyze', { result: 'no shock advised' + (thruCpr ? ' (analyzed during CPR)' : '') }); }
    }
  });

  // ---------- alarms (configurable) ----------
  const AL_DEF = {
    vol: 70, beep: 60, hiRep: 3, medRep: 8, lowRep: 20, silence: 2, apneaDelay: 15,
    t: {
      vfvt: { on: 1, pri: 'hi' }, asys: { on: 1, pri: 'hi' },
      hrLo: { on: 1, pri: 'med', a: 50, p: 70 }, hrHi: { on: 1, pri: 'med', a: 120, p: 160 },
      spo2: { on: 1, pri: 'med', a: 90, p: 92 },
      coLo: { on: 1, pri: 'med', a: 25, p: 25 }, coHi: { on: 1, pri: 'low', a: 50, p: 50 },
      rrLo: { on: 1, pri: 'med', a: 8, p: 12 }, rrHi: { on: 1, pri: 'low', a: 30, p: 45 },
      apnea: { on: 1, pri: 'hi' }, sbp: { on: 1, pri: 'med', a: 90, p: 76 }
    }
  };
  const AL_NAMES = { vfvt: ['VF/VT', ''], asys: ['Asystole', ''], hrLo: ['HR low', 'bpm below'], hrHi: ['HR high', 'bpm above'], spo2: ['SpO2 low', '% below'], coLo: ['EtCO2 low', 'mmHg below'], coHi: ['EtCO2 high', 'mmHg above'], rrLo: ['Resp rate low', '/min below'], rrHi: ['Resp rate high', '/min above'], apnea: ['Apnea', ''], sbp: ['NIBP systolic low', 'mmHg below'] };
  const clone = o => JSON.parse(JSON.stringify(o));
  function loadAS() { const sv = LS.get('alarmSettings', null); const d = clone(AL_DEF); if (!sv) return d; Object.assign(d, sv, { t: Object.assign(d.t, sv.t || {}) }); Object.keys(AL_DEF.t).forEach(k => d.t[k] = Object.assign(clone(AL_DEF.t[k]), d.t[k])); return d; }
  let AS = loadAS(); X.alarmSettings = () => AS;
  const saveAS = () => LS.set('alarmSettings', AS);
  const AL = { on: LS.get('alarms', true), silencedUntil: 0, last: '', apneaSince: 0, lastTone: { hi: 0, med: 0, low: 0 } };
  X.alarms = AL;
  // volume scaling for alarm tones and the QRS beep
  const vol = () => Math.max(0, AS.vol) / 70;
  const origBeep = Snd.beep.bind(Snd);
  Snd.beep = function (spo2) { if (!Snd.on || AS.beep <= 0) return; Snd.tone(400 + Math.max(0, (spo2 || 85) - 80) * 22, 0.09, 0.05 * AS.beep / 60, 'triangle'); };
  const TONES = { hi: () => [0, 180, 360].forEach(ms => setTimeout(() => Snd.tone(960, 0.12, 0.09 * vol(), 'square'), ms)), med: () => [0, 260].forEach(ms => setTimeout(() => Snd.tone(660, 0.14, 0.07 * vol(), 'triangle'), ms)), low: () => Snd.tone(520, 0.2, 0.06 * vol(), 'sine') };
  function setAl(on) { AL.on = on; LS.set('alarms', on); $('alOn').classList.toggle('on', on); $('alOff').classList.toggle('on', !on); if (!on) clearAl(); }
  $('alOn').addEventListener('click', () => setAl(true)); $('alOff').addEventListener('click', () => setAl(false)); setAl(AL.on);
  $('bSil').addEventListener('click', () => { AL.silencedUntil = Date.now() + AS.silence * 60000; M.banner('Alarms silenced ' + AS.silence + ' min'); });
  function clearAl() { ['tHR', 'tSp', 'tCo', 'tBp'].forEach(id => $(id).classList.remove('alarm')); $('mAlarm').classList.remove('on'); }

  // settings screen
  const alSec = $('alOn').closest('.ms'); const asBtn = document.createElement('button'); asBtn.id = 'mAlSet'; asBtn.textContent = 'Alarm settings'; asBtn.style.marginTop = '8px'; alSec.appendChild(asBtn);
  const asv = document.createElement('section'); asv.id = 'alSet'; asv.className = 'hide';
  asv.innerHTML = '<div class="box"><div class="hh"><b>Alarm settings</b><button id="asClose">Done</button></div><div id="asBody"></div></div>';
  document.body.appendChild(asv);
  const st2 = document.createElement('style');
  st2.textContent = `#alSet{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.88);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
#alSet .box{max-width:680px;margin:0 auto;background:#0c1114;border:1px solid #2a343b;border-radius:16px;padding:6px 16px 16px}
#alSet .hh{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);position:sticky;top:-12px;background:#0c1114;z-index:1}
#alSet .hh b{font-size:20px}#alSet h4{margin:14px 0 6px;font-size:13px;color:#ffffff}
#alSet .r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 0}
#alSet .r label{font-size:15px}#alSet input[type=range]{width:min(52vw,260px);accent-color:var(--acc)}
#alSet .sl{display:flex;align-items:center;gap:8px}#alSet .sl output{min-width:44px;text-align:right;font-weight:800;font-variant-numeric:tabular-nums}
#alSet .num{width:76px;text-align:center}
#alSet .card{border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0;background:#070a0c}
#alSet .card.off{opacity:.55}
#alSet .ch{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#alSet .ch b{font-size:16px}
#alSet .pri{display:flex;gap:4px}#alSet .pri button,#alSet .tog{min-height:38px;padding:0 10px;font-size:13px;font-weight:700}
#alSet .pri button.on{background:var(--acc);border-color:var(--acc);color:#fff}
#alSet .tog.on{background:#0a3f8f;border-color:#3d8bff}
#alSet .lims{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;font-size:14px;align-items:center}
#alSet .lims .lt{grid-column:1/-1;color:var(--mut)}
#alSet .lims label{display:flex;align-items:center;justify-content:space-between;gap:6px;color:#fff;font-weight:700;background:#0b1013;border:1px solid var(--line);border-radius:10px;padding:4px 4px 4px 10px}
#alSet .row2b{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#alSet .row2b button{font-size:13px}
@media(max-width:480px){#alSet input[type=range]{width:42vw}}`;
  document.head.appendChild(st2);
  function renderAS() {
    const sl = (k, lab, min, max, step, unit) => `<div class="r"><label for="as_${k}">${lab}</label><div class="sl"><input type="range" id="as_${k}" min="${min}" max="${max}" step="${step}" value="${AS[k]}"><output id="ao_${k}">${AS[k]}${unit}</output></div></div>`;
    const card = k => { const t = AS.t[k], n = AL_NAMES[k]; return `<div class="card ${t.on ? '' : 'off'}" data-k="${k}"><div class="ch"><b>${n[0]}</b><div class="pri">${['hi', 'med', 'low'].map(p => `<button data-p="${p}" class="${t.pri === p ? 'on' : ''}">${p === 'hi' ? 'High' : p === 'med' ? 'Medium' : 'Low'}</button>`).join('')}<button class="tog ${t.on ? 'on' : ''}">${t.on ? 'On' : 'Off'}</button></div></div>${n[1] ? `<div class="lims"><span class="lt">Alarm when ${n[1]}</span><label>Adult <input class="num" type="number" inputmode="numeric" data-w="a" value="${t.a}"></label><label>Peds <input class="num" type="number" inputmode="numeric" data-w="p" value="${t.p}"></label></div>` : (k === 'apnea' ? `<div class="lims">Alarm after no breaths for ${AS.apneaDelay} s (set below)</div>` : '')}</div>`; };
    $('asBody').innerHTML = `<h4>Volume</h4>${sl('vol', 'Alarm volume', 0, 100, 5, '%')}${sl('beep', 'Heartbeat (QRS) beep', 0, 100, 5, '%')}<p class="small" style="margin:2px 0 8px">The Beep button on the monitor turns the heartbeat beep on and off. Alarms always sound at the alarm volume — set it to 0% to mute them.</p>${''}
      <div class="row2b"><button data-test="hi">Test high</button><button data-test="med">Test medium</button><button data-test="low">Test low</button></div>
      <h4>Timing</h4>${sl('hiRep', 'High priority repeats every', 1, 15, 1, ' s')}${sl('medRep', 'Medium priority repeats every', 2, 30, 1, ' s')}${sl('lowRep', 'Low priority repeats every', 5, 60, 5, ' s')}${sl('silence', 'Silence button mutes for', 1, 5, 1, ' min')}${sl('apneaDelay', 'Apnea alarm after', 5, 60, 5, ' s')}
      <h4>Alarm types</h4>${Object.keys(AL_NAMES).map(card).join('')}
      <div class="row2b" style="grid-template-columns:1fr;margin-top:12px"><button id="asReset">Restore defaults</button></div>`;
    const B = $('asBody');
    B.querySelectorAll('input[type=range]').forEach(r => { const k = r.id.slice(3); r.addEventListener('input', () => { AS[k] = +r.value; $('ao_' + k).textContent = r.value + ({ vol: '%', beep: '%', silence: ' min' }[k] || ' s'); saveAS(); }); r.addEventListener('change', () => { if (k === 'apneaDelay') renderAS(); }); });
    B.querySelectorAll('[data-test]').forEach(b => b.addEventListener('click', () => { Snd.ensure(); TONES[b.dataset.test](); }));
    B.querySelectorAll('.card').forEach(c => {
      const k = c.dataset.k;
      c.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { AS.t[k].pri = b.dataset.p; saveAS(); renderAS(); }));
      c.querySelector('.tog').addEventListener('click', () => { AS.t[k].on = AS.t[k].on ? 0 : 1; saveAS(); renderAS(); });
      c.querySelectorAll('input.num').forEach(i => i.addEventListener('change', () => { const v = parseFloat(i.value); if (!isNaN(v)) { AS.t[k][i.dataset.w] = v; saveAS(); } else i.value = AS.t[k][i.dataset.w]; }));
    });
    $('asReset').addEventListener('click', () => { AS = clone(AL_DEF); saveAS(); renderAS(); M.banner('Alarm settings restored'); });
  }
  $('mAlSet').addEventListener('click', () => { $('codeCard').classList.add('hide'); renderAS(); $('alSet').classList.remove('hide'); });
  $('asClose').addEventListener('click', () => $('alSet').classList.add('hide'));

  let tick = 0;
  setInterval(() => {
    if (!M.sch) return;
    tick++;
    if (tick % 5 === 0) sample();
    if (!$('trend').classList.contains('hide') && tick % 5 === 0) X.drawTrends();
    if (!AL.on || $('mon').classList.contains('hide')) return;
    const s = M.live(); const peds = s.age && s.age !== 'adult'; const T = AS.t; const L = k => peds ? T[k].p : T[k].a;
    const act = []; const tiles = { tHR: 0, tSp: 0, tCo: 0, tBp: 0 }; let top = null; const rank = { hi: 3, med: 2, low: 1 };
    const raise = (k, txt, tile) => { if (!T[k].on) return; act.push({ k, txt, pri: T[k].pri }); if (tile) tiles[tile] = 1; };
    if (!s.leadsOff && !s.cpr) {
      const rh = s.rhythm; let lethal = false;
      if (rh === 'vf' || rh === 'fvf' || rh === 'tdp' || (rh === 'vt' && s.hr >= 150)) { raise('vfvt', 'VF/VT', 'tHR'); lethal = true; }
      else if (rh === 'asys') { raise('asys', 'ASYSTOLE', 'tHR'); lethal = true; }
      const hr = ECG.hrFrom(M.sch, s);
      if (!lethal && hr != null) { if (hr < L('hrLo')) raise('hrLo', 'HR low ' + hr, 'tHR'); else if (hr > L('hrHi')) raise('hrHi', 'HR high ' + hr, 'tHR'); }
    }
    const perf = ECG.perfusing(s);
    if (!s.spo2Off && perf && !s.cpr && s.spo2 < L('spo2')) raise('spo2', 'SpO2 low ' + Math.round(s.spo2), 'tSp');
    if (!s.co2Off && s.rr > 0 && !s.cpr && perf) {
      AL.apneaSince = 0;
      if (s.etco2 < L('coLo')) raise('coLo', 'EtCO2 low ' + s.etco2, 'tCo'); else if (s.etco2 > L('coHi')) raise('coHi', 'EtCO2 high ' + s.etco2, 'tCo');
      if (s.rr < L('rrLo')) raise('rrLo', 'RR low ' + s.rr, 'tCo'); else if (s.rr > L('rrHi')) raise('rrHi', 'RR high ' + s.rr, 'tCo');
    } else if (!s.co2Off && s.rr === 0 && !s.cpr && perf) {
      if (!AL.apneaSince) AL.apneaSince = Date.now();
      if (Date.now() - AL.apneaSince >= AS.apneaDelay * 1000) raise('apnea', 'Apnea', 'tCo');
    } else AL.apneaSince = 0;
    if (M.nibp && M.nibp.sys && M.nibp.sys < L('sbp')) raise('sbp', 'SBP low ' + M.nibp.sys, 'tBp');
    act.sort((x, y) => rank[y.pri] - rank[x.pri]); top = act[0];
    Object.keys(tiles).forEach(id => $(id).classList.toggle('alarm', !!tiles[id]));
    const lab = $('mAlarm'); lab.textContent = top ? top.txt + (act.length > 1 ? ' +' + (act.length - 1) : '') : ''; lab.classList.toggle('on', !!top);
    lab.style.background = top ? (top.pri === 'hi' ? '#b31212' : top.pri === 'med' ? '#a86a00' : '#2a5a7a') : '';
    const key = act.map(a => a.txt).join(', ');
    if (key && key.replace(/\d+/g, '') !== AL.last.replace(/\d+/g, '')) M.event('alarm', { text: key });
    AL.last = key;
    if (top && Date.now() > AL.silencedUntil && AS.vol > 0) {
      const rep = { hi: AS.hiRep, med: AS.medRep, low: AS.lowRep }[top.pri] * 1000;
      if (Date.now() - AL.lastTone[top.pri] >= rep - 50) { AL.lastTone[top.pri] = Date.now(); TONES[top.pri](); }
    }
  }, 1000);

  // ---------- live 12 / 15-lead view ----------
  const LV = { mode: 0, c: null, lastT: null, prev: {} };
  const L12 = [['I', 'II', 'III', 'aVR', 'aVL', 'aVF'], ['V1', 'V2', 'V3', 'V4', 'V5', 'V6']];
  const L15 = [['I', 'II', 'III', 'aVR', 'aVL'], ['aVF', 'V1', 'V2', 'V3', 'V4'], ['V5', 'V6', 'V4R', 'V8', 'V9']];
  function liveSize() {
    if (!LV.c) return; const c = LV.c, r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    c.width = Math.max(10, r.width * d); c.height = Math.max(10, r.height * d); LV.d = d;
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); LV.prev = {}; LV.lastT = null; liveFrame(true);
  }
  function layout() {
    const cols = LV.mode === 2 ? L15 : L12; const W = LV.c.width, H = LV.c.height; const cw = W / cols.length;
    const cells = []; cols.forEach((col, ci) => { const ch = H / col.length; col.forEach((L, ri) => cells.push({ L, x: ci * cw, y: ri * ch, w: cw, h: ch })); });
    return cells;
  }
  function liveFrame(labelsOnly) {
    if (!LV.mode) { LV.loop = false; return; }
    const c = LV.c, x = c.getContext('2d'), d = LV.d; const cells = layout();
    const now = performance.now() / 1000, t = now - M.t0, win = 4, fs = 100;
    const s = M.live();
    const start = LV.lastT == null ? t - 0.02 : LV.lastT; const n = Math.min(300, Math.max(0, Math.floor((t - start) * fs)));
    x.lineWidth = 1.6 * d; x.strokeStyle = '#3dff6e';
    for (let i = 1; i <= n; i++) {
      const tt = start + i / fs, f = (tt % win) / win;
      cells.forEach(cl => {
        const px = cl.x + 4 * d + f * (cl.w - 8 * d);
        x.fillStyle = '#000'; x.fillRect(px, cl.y + 16 * d, 10 * d, cl.h - 17 * d);
        const v = ECG.ecgSample(M.sch, cl.L, tt, s);
        const pv = LV.prev[cl.L];
        if (v == null) { LV.prev[cl.L] = null; return; }
        const y = cl.y + cl.h * 0.62 - v * cl.h * 0.32;
        if (pv && px > pv[0]) { x.beginPath(); x.moveTo(pv[0], pv[1]); x.lineTo(px, y); x.stroke(); }
        LV.prev[cl.L] = [px, y];
      });
    }
    if (n > 0) LV.lastT = start + n / fs;
    // labels + cell borders
    x.font = `700 ${12 * d}px system-ui`;
    cells.forEach(cl => { x.fillStyle = '#000'; x.fillRect(cl.x, cl.y, 46 * d, 15 * d); x.fillStyle = '#3dff6e'; x.fillText(cl.L, cl.x + 6 * d, cl.y + 12 * d); x.strokeStyle = '#1f272d'; x.lineWidth = 1; x.strokeRect(cl.x + 0.5, cl.y + 0.5, cl.w - 1, cl.h - 1); x.lineWidth = 1.6 * d; x.strokeStyle = '#3dff6e'; });
    if (s.leadsOff) { x.fillStyle = '#ff3b3b'; x.font = `700 ${18 * d}px system-ui`; x.fillText('LEADS OFF', c.width / 2 - 50 * d, c.height / 2); }
    if (!labelsOnly) requestAnimationFrame(() => liveFrame());
  }
  function setLive(mode) {
    LV.mode = mode; const b = $('bLive');
    b.textContent = mode === 1 ? 'Live: 12' : mode === 2 ? 'Live: 15' : 'Live 12/15';
    b.classList.toggle('on', mode > 0);
    if (!mode) { if (LV.c) LV.c.remove(); LV.c = null; return; }
    if (!LV.c) { LV.c = document.createElement('canvas'); LV.c.id = 'cLive'; $('waves').appendChild(LV.c); }
    liveSize(); if (!LV.loop) { LV.loop = true; requestAnimationFrame(() => liveFrame()); }
    M.event(mode === 2 ? '15lead' : '12lead', { pattern: M.p.pattern, live: 1 });
  }
  X.setLive = setLive; window.KX = X;
  $('bLive').addEventListener('click', () => { if (!M.is35()) return; setLive((LV.mode + 1) % 3); });
  window.addEventListener('resize', () => { if (LV.mode) liveSize(); });
  $('layClassic').addEventListener('click', () => { if (LV.mode) setTimeout(liveSize, 50); });
  $('layTouch').addEventListener('click', () => { if (LV.mode) setTimeout(liveSize, 50); });

  // ---------- reset monitor (end scenario) ----------
  X.resetMonitor = function (fromRemote) {
    try { resetCpr(); } catch (e) { }
    if (LV.mode) setLive(0);
    const d = M.dev; d.energy = 360; d.charged = false; d.charging = false; d.sync = false; d.pace.on = false; d.pace.rate = 80; d.pace.ma = 0; d.auto = false; d.lead = 'II';
    M.nibp = null; M.nibpBusy = false; $('vBp').textContent = '---/---'; $('sBp').textContent = 'press NIBP';
    M.overlay('');
    ['tl', 'trend', 'acq', 'alSet', 'hist'].forEach(id => { const e = $(id); if (e) e.classList.add('hide'); });
    $('mon').classList.remove('hide');
    AL.silencedUntil = 0; AL.apneaSince = 0; AL.last = ''; clearAl();
    const idle = K.fromTuple(['No patient', 'nsr', 0, 0, 0, 0, '0/0', '', {}], null);
    Object.assign(idle, { leadsOff: 1, spo2Off: 1, co2Off: 1, scen: '', label: '', age: 'adult' });
    origApply(idle, 0);
    T.scen = ''; T.lastLabel = ''; T.t0 = Date.now(); T.pts = []; T.evs = [];
    M.startedAt = Date.now(); $('mScen').textContent = '';
    M.updDev(); M.sendDev();
    M.resize();
    M.banner('Monitor reset — ready for the next scenario');
    origEvent('reset', {});
  };
  const tools = $('mTrends').parentNode;
  const rb = document.createElement('button'); rb.id = 'mReset'; rb.textContent = 'Reset monitor (end scenario)'; rb.style.gridColumn = '1/-1';
  tools.insertBefore(rb, tools.firstChild);
  rb.addEventListener('click', () => {
    if (rb.dataset.armed !== '1') { rb.dataset.armed = '1'; rb.textContent = 'Tap again to reset — clears vitals, pacer, CPR timer and trends'; rb.style.background = '#7a1010'; setTimeout(() => { rb.dataset.armed = ''; rb.textContent = 'Reset monitor (end scenario)'; rb.style.background = ''; }, 4000); return; }
    rb.dataset.armed = ''; rb.textContent = 'Reset monitor (end scenario)'; rb.style.background = '';
    $('codeCard').classList.add('hide'); X.resetMonitor(false);
  });

  // ---------- student phone control (monitor side) ----------
  const STU_MAP = { analyze: 'bAnalyze', em: 'bEm', ep: 'bEp', charge: 'bCharge', shock: 'bShock', sync: 'bSync', disarm: 'bDis', pace: 'bPace', rm: 'bRm', rp: 'bRp', mm: 'bMm', mp: 'bMp', l12: 'b12', l15: 'b15', live: 'bLive', nibp: 'bNibp', auto: 'bAuto', lead: 'bLead', cpr: 'bCpr', trends: 'bTrend', auto10: 'bAuto10', sil: 'bSil', print: 'bPrint', tx: 'bTx', code: 'bCode', snd: 'bSnd', pacepause: 'bPauseP', alcfg: 'mAlSet' };
  const MANUAL_ONLY = { em: 1, ep: 1, charge: 1, sync: 1, disarm: 1, pace: 1, rm: 1, rp: 1, mm: 1, mp: 1, l12: 1, l15: 1, live: 1, auto: 1, auto10: 1, lead: 1 };
  let stuOK = LS.get('stuCtl', true);
  const stuSec = document.createElement('section'); stuSec.className = 'ms';
  stuSec.innerHTML = '<div class="ml">Student phone control</div><div class="seg"><button id="stuOn">Allowed</button><button id="stuOff">Blocked</button></div>';
  $('alOn').closest('.ms').after(stuSec);
  const setStu = v => { stuOK = v; LS.set('stuCtl', v); $('stuOn').classList.toggle('on', v); $('stuOff').classList.toggle('on', !v); sendStu(); };
  $('stuOn').addEventListener('click', () => setStu(true)); $('stuOff').addEventListener('click', () => setStu(false));
  function stuState() {
    const d = M.dev, aed = $('mon').classList.contains('aed');
    return { wt: (K.M.p && K.M.p.wt) || 0, ageMo: K.M.p && K.M.p.ageMo != null ? K.M.p.ageMo : null, energy: d.energy, charged: d.charged, charging: d.charging, sync: d.sync, pace: d.pace, auto: d.auto, autoInt: d.autoInt || 300, lead: d.lead, mode: aed ? 'aed' : 'manual', cpr: cpr.on, cprText: $('mCpr').textContent, live: LV.mode, m35: M.is35(), snd: !!Snd.on, ov: [['txPop', 'transmission message'], ['stripPr', 'Printed strip'], ['tl', '12-lead printout'], ['trend', 'Code summary / trends'], ['evPanel', 'Event list'], ['alSet', 'Alarm settings']].filter(([o]) => $(o) && !$(o).classList.contains('hide')).map(x => x[1]).join(', '), allowed: stuOK, al: $('mAlarm').classList.contains('on'), ev: window.KFD15 ? KFD15.lists() : null, evRecent: window.KFD15 ? KFD15.recent().slice(0, 6).map(r => r.clk + '  ' + r.name) : [], scen: M.p.scen || '', alarm: $('mAlarm').classList.contains('on') ? $('mAlarm').textContent : '' };
  }
  X.sendStu = () => sendStu();
  function sendStu() { if (M.sch && K.Link && K.Link.role === 'mon') K.Link.send({ type: 'stu', s: stuState() }); }
  X.ctl = function (a) {
    if (!stuOK) { sendStu(); return; }
    if (a === 'home') {
      [['txPop', 'txOk'], ['stripPr', 'stripClose'], ['tl', 'tlClose'], ['trend', 'trClose'], ['evPanel', null], ['alSet', null]].forEach(([o, c]) => { const e = $(o); if (e && !e.classList.contains('hide')) { if (c && $(c)) $(c).click(); else e.classList.add('hide'); } });
      const pop = $('t35Pop'); if (pop && pop.classList.contains('open')) { const pc = pop.querySelector('.pc'); if (pc) pc.click(); }
      setTimeout(sendStu, 60); return;
    }
    if (/^evd:/.test(a) && window.KFD15) { try { const o = JSON.parse(a.slice(4)); KFD15.logDose(String(o.n), o.d == null ? null : o.d, o.w, o.a); } catch (e) { } setTimeout(sendStu, 60); return; }
    if (/^ev:/.test(a) && window.KFD15) { KFD15.log(a.slice(3)); setTimeout(sendStu, 60); return; }
    if ((a === 'pauseOn' || a === 'pauseOff') && window.KFD15) { if ($('mon').classList.contains('aed')) return; KFD15.pause(a === 'pauseOn'); setTimeout(sendStu, 60); return; }
    const id = STU_MAP[a]; if (!id) return;
    if (MANUAL_ONLY[a] && $('mon').classList.contains('aed')) { sendStu(); return; }
    Snd.ensure(); $(id).click();
    setTimeout(sendStu, 60); setTimeout(sendStu, 3200);
  };
  const origBanner = M.banner.bind(M);
  M.banner = function (txt) { origBanner(txt); if (K.Link && K.Link.role === 'mon') K.Link.send({ type: 'banner', text: txt }); };
  setInterval(sendStu, 1000);
  setStu(stuOK);
})();

/* Tap outside a window to close it (and Escape on a keyboard). Windows that fill the whole screen
   (printouts, trends, study guide) have no outside, so they keep their Close button. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);

  const press = id => { const b = $(id); if (b) { b.click(); return true; } return false; };
  // windows with a dimmed backdrop: a tap on the backdrop itself closes them (topmost first)
  const BACKDROP = [
    ['txPop', () => press('txOk')],
    ['pOvl', () => press('pBack') || press('pMon') || $('pOvl').classList.add('hide')],
    ['hist', () => press('histClose')],
    ['alSet', () => press('asClose')],
    ['evPanel', () => press('evClose') || $('evPanel').classList.add('hide')],
    ['codeCard', () => press('ccClose')]
  ];
  // side windows without a backdrop: a tap anywhere outside them closes them (the tap still does its job)
  const SIDE = [
    ['pPanel', ['#pHudBtn'], () => press('pPClose') || $('pPanel').classList.add('hide'), () => !document.body.classList.contains('pPinned')],
    ['ins', ['#fab', '#ccSolo'], () => press('iClose'), () => $('ins').classList.contains('drawer')],
    ['sPop', ['#stu .cbar', '#stu [data-c]', '#stu [data-cat]'], () => { const x = document.querySelector('#sPop [data-x]'); if (x) x.click(); }]
  ];
  document.addEventListener('click', e => {
    for (const [id, close] of BACKDROP) { const el = $(id); if (el && !el.classList.contains('hide') && e.target === el) { close(); e.stopPropagation(); return; } }
  }, true);
  document.addEventListener('pointerdown', e => {
    for (const [id, openers, close, only] of SIDE) {
      const el = $(id); if (!el || el.classList.contains('hide') || (only && !only()) || el.contains(e.target)) continue;
      if (openers.some(sel => e.target.closest && e.target.closest(sel))) continue;
      // don't close for taps inside another window layered above it
      if (e.target.closest && e.target.closest('#evPanel,#pOvl,#txPop,#alSet,#codeCard,#hist')) continue;
      close();
    }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    for (const [id, close] of BACKDROP) { const el = $(id); if (el && !el.classList.contains('hide')) { close(); return; } }
    for (const [id, , close, only] of SIDE) { const el = $(id); if (el && !el.classList.contains('hide') && (!only || only())) { close(); return; } }
    for (const [id, btn] of [['stripPr', 'stripClose'], ['tl', 'tlClose'], ['trend', 'trClose'], ['ecgStudy', 'esClose']]) { const el = $(id); if (el && !el.classList.contains('hide')) { press(btn); return; } }
  });
})();
