/* KFD Sim Monitor — student phone controls.
   The phone mirrors the monitor's layout: Classic (LIFEPAK 15-style keys left and right of the screen)
   or Touchscreen (therapy keys right of the screen, category keys along the bottom). */
(function () {
  'use strict';
  const K = window.KFDSIM; if (!K) return;
  const { Link, LS } = K;
  const $ = id => document.getElementById(id);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const B = (a, label, cls, extra) => `<button data-a="${a}" class="sb ${cls || ''}" ${extra || ''}>${label}</button>`;
  const V = (lab, minus, val, plus, cls) => `<div class="kc ${cls || ''}"><span class="kl">${lab}</span><span class="val ${val}"></span>${B(minus, '−')}${B(plus, '+')}</div>`;
  const LED = '<span class="led"></span>';

  const sec = document.createElement('section'); sec.id = 'stu'; sec.className = 'hide';
  sec.innerHTML = `
  <div class="sh"><span class="dot" id="sDot"></span><b>Student</b><span class="small" id="sStat" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">connecting…</span><span class="sp"></span><span class="small" id="sModel" style="white-space:nowrap;border:1px solid #3d8bff;border-radius:8px;padding:2px 6px"></span><button id="sHome">Home</button></div>
  <div class="sban hide" id="sBan"></div>
  <button class="sb shome hide" id="sHomeMon" data-a="home">Close <span id="sOvName">printout</span> — back to monitor</button>
  <div id="sWait" class="sline" style="text-align:center;padding:30px 12px">Waiting for the monitor…</div>

  <!-- Classic: data keys left of the screen, everything else in two columns on the right -->
  <div id="sL15" class="hide">
    <div class="sread"><div class="sbig xBig"></div><div class="sline xLine1"></div><div class="sline xLine2"></div><div class="salarm hide xAlarm"></div></div>
    <div class="l15">
      <div class="l15L">${B('l12', '12-Lead', 'man')}${B('tx', 'Transmit')}${B('code', 'Code Summary')}${B('print', 'Print')}</div>
      <div class="l15R">
        ${B('analyze', 'Analyze', 'blue')}${V('Energy', 'em', 'xJ', 'ep', 'man')}
        ${B('cpr', 'CPR', 'xCpr')}${B('charge', 'Charge', 'amber man')}
        ${B('sync', 'Sync', 'xSync man')}${B('shock', 'Shock', 'red xShock')}
        ${B('lead', 'Lead', 'xLead man')}${B('disarm', 'Disarm', 'man')}
        ${B('nibp', 'NIBP')}${B('pace', 'Pacer', 'xPace man')}
        ${B('auto', 'Auto 5m', 'xAuto man')}${V('Rate', 'rm', 'xRate', 'rp', 'man')}
        ${B('sil', LED + 'Alarms', 'xSil')}${V('Current', 'mm', 'xMa', 'mp', 'man')}
        <button class="sb" data-ev="1">Event</button><button class="sb man xPause" data-h="pause">Pause</button>
        ${B('trends', 'Trends')}${B('snd', 'Beep', 'xSnd')}
      </div>
    </div>
  </div>

  <!-- Touchscreen: hard keys right of the screen, category keys along the bottom -->
  <div id="sL35" class="hide">
    <div class="l35">
      <div class="sread l35S"><div class="sbig xBig"></div><div class="sline xLine1"></div><div class="sline xLine2"></div><div class="salarm hide xAlarm"></div><div class="sline xLog" style="text-align:left;white-space:pre-line;font-size:13px;margin-top:10px"></div></div>
      <div class="l35R">${V('Energy', 'em', 'xJ', 'ep', 'man')}${B('charge', 'Charge', 'amber man big')}${B('shock', 'Shock', 'red xShock big')}${B('analyze', 'Analyze', 'blue')}${B('disarm', 'Disarm', 'man')}</div>
    </div>
    <div class="cpop hide" id="sPop"></div>
    <div class="cbar">
      <button class="sb" data-cat="print" title="Print strip">⎙</button><button class="sb" data-cat="nibp">NIBP</button><button class="sb man" data-cat="12">12-Lead</button><button class="sb" data-cat="ev">Events</button><button class="sb xAlCat" data-cat="al">${LED}Alarms</button><button class="sb ther" data-cat="th">&#x26A1;&#xFE0E; Therapy</button>
    </div>
  </div>
  <p class="small sfoot">These keys sit where they are on the monitor. Watch the monitor for the rhythm and numbers.</p>`;
  document.body.appendChild(sec);

  const st = document.createElement('style');
  st.textContent = `
#stu{position:fixed;inset:0;display:flex;flex-direction:column;background:#070b0d;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);color:#fff}
#stu .sh{display:flex;align-items:center;gap:8px;min-width:0;padding:8px 12px;border-bottom:1px solid var(--line)}#stu .sh b{font-size:16px}#stu .sh .sp{flex:1}
#stu .sread{margin:10px 12px;padding:10px;border:1px solid #2a343b;border-radius:14px;background:#0c1114;text-align:center}
#stu .sbig{font-size:clamp(26px,9vw,42px);font-weight:900;font-variant-numeric:tabular-nums}
#stu .sbig.charged{color:#fff;background:#b31212;border-radius:10px;animation:fl .6s infinite alternate}
#stu .sline{font-size:14px;color:#cfd8de;margin-top:4px;min-height:1.1em}
#stu .salarm{margin-top:8px;font-weight:800;background:#b31212;border-radius:8px;padding:4px 8px}
#stu .sban{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 52px);z-index:6;box-shadow:0 6px 20px rgba(0,0,0,.6);padding:10px;border:1px solid #3d8bff;border-radius:10px;background:#0b2a55;font-weight:800;text-align:center}
#stu .shome{margin:0 12px 8px;width:auto;background:#0a3f8f;border-color:#3d8bff;font-size:15px;min-height:50px}
#stu .sb{min-height:52px;font-size:15px;font-weight:800;border-radius:12px;width:100%;min-width:0;padding:0 4px;line-height:1.1}
#stu .sb.big{min-height:64px;font-size:18px}
#stu .sb.blue,#stu .sb.on{background:#0a3f8f;border-color:#3d8bff}
#stu .sb.amber{background:#5a3b00;border-color:#a06b00}
#stu .sb.red{background:#5a0f0f;border-color:#b52020}#stu .sb.red.ready{background:#ff3b3b;animation:fl .6s infinite alternate}
#stu .kc{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto 1fr;gap:2px 4px;border:1px solid #2a343b;border-radius:12px;padding:3px 4px 4px;background:#0b1013;min-height:52px}
#stu .kc .kl{grid-column:1/-1;font-size:10px;font-weight:700;text-align:center;color:#cfd8de;letter-spacing:.04em;text-transform:uppercase}
#stu .kc .val{grid-column:1/-1;font-size:15px;font-weight:900;text-align:center;font-variant-numeric:tabular-nums}
#stu .kc .sb{min-height:34px;font-size:20px;border-radius:9px}
#stu .led{display:inline-block;width:11px;height:11px;border-radius:50%;background:#3a1010;border:1px solid #6b2020;margin-right:6px;vertical-align:middle}
#stu .alarming .led{background:#ff2020;border-color:#ff8080;box-shadow:0 0 8px #ff2020;animation:ledb .45s infinite alternate}
@keyframes ledb{from{opacity:1}to{opacity:.15}}
/* Classic */
#stu .l15{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,2fr);gap:10px;padding:0 12px}
#stu .l15L{display:flex;flex-direction:column;justify-content:center;gap:10px;border-right:1px solid var(--line);padding-right:10px}
#stu .l15L .sb{font-size:13px}
#stu .l15R{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#stu .l15R .sb{min-height:50px;font-size:14px}
/* Touchscreen */
#stu .l35{display:grid;grid-template-columns:minmax(0,1fr) 112px;gap:8px;padding:0 12px 0 0}
#stu .l35S{margin-right:0}
#stu .l35R{display:flex;flex-direction:column;gap:8px;padding:10px 0;border-left:1px solid var(--line);padding-left:8px}
#stu .cbar{display:grid;grid-template-columns:.6fr 1fr 1.05fr 1fr 1.05fr 1.2fr;gap:5px;padding:10px 8px;position:sticky;bottom:0;background:#05080a;border-top:1px solid var(--line);margin-top:10px}
#stu .cbar .sb{min-height:50px;font-size:11px;letter-spacing:.02em;text-transform:uppercase;padding:0 2px}
#stu .cbar [data-cat="print"]{font-size:20px}
#stu .cbar .ther{background:#e3d42b;color:#111;border-color:#e3d42b}
#stu .cbar .sb.open{box-shadow:inset 0 0 0 3px #3d8bff}
#stu .cpop{margin:10px 8px 0;padding:10px;border:1px solid #3d8bff;border-radius:14px;background:#0c1114}
#stu .cpop .ph{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px}
#stu .cpop .ph .sb{width:auto;min-height:36px;padding:0 12px;font-size:13px}
#stu .cpop .pg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#stu .cpop h5{margin:10px 0 6px;font-size:13px}
#stu .evg{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#stu .evg .sb{font-size:13px;min-height:48px;font-weight:700}
#stu .evs{display:flex;gap:6px;margin:4px 0 2px}#stu .evs input{flex:1;min-height:44px;font:inherit;font-size:16px;padding:0 10px;border-radius:10px;border:1px solid #3d8bff;background:#0b1013;color:#fff}#stu .evs .sb{width:auto;padding:0 12px;min-height:44px;font-size:13px}
#stu .evg .sb small{display:block;font-weight:400;font-size:10.5px;color:#9fb0ba}#stu .evnone{color:#9fb0ba;font-size:13px;margin:8px 2px}
/* AED mode and model differences, like the monitor */
#stu.aed .man,#stu.aed .xPause,#stu.aed .onlyMan{display:none!important}
#stu:not(.m35) .only35{display:none!important}
#stu.blocked #sL15,#stu.blocked #sL35{opacity:.35;pointer-events:none}
#stu .sfoot{padding:10px 14px 20px;text-align:center}`;
  document.head.appendChild(st);

  let S = null, banT = null, cat = null;
  const setAll = (sel, fn) => $$('#stu ' + sel).forEach(fn);

  // ---------- Touchscreen category menus (same contents as the monitor) ----------
  const CATS = {
    nibp: ['NIBP', () => B('nibp', 'Start NIBP') + B('auto', 'Auto 5m', 'xAuto man') + B('auto10', 'Auto 10m', 'xAuto10 man'), true],
    12: ['12-Lead', () => B('l12', 'Acquire 12-lead') + B('l15', 'Acquire 15-lead') + B('live', 'Live 12/15', 'xLive') + B('tx', 'Transmit') + B('lead', 'Change ECG lead', 'xLead'), true],
    ev: ['Events', () => `<button class="sb" data-ev="1">Drugs &amp; events</button>` + B('code', 'Code summary') + B('trends', 'Trends'), true],
    al: ['Alarms', () => B('sil', LED + 'Silence alarms', 'xSil') + B('alcfg', 'Alarm settings') + B('snd', 'Beep', 'xSnd'), false],
    th: ['Therapy', () => B('cpr', 'CPR', 'xCpr') + B('sync', 'Sync', 'xSync man') + B('pace', 'Pacer', 'xPace man') + `<button class="sb man xPause" data-h="pause">Pause (hold)</button>` + V('Pacing rate', 'rm', 'xRate', 'rp', 'man') + V('Current', 'mm', 'xMa', 'mp', 'man'), false]
  };
  function openCat(k) {
    const p = $('sPop');
    if (cat === k || !k) { cat = null; p.classList.add('hide'); $$('#stu .cbar .sb').forEach(b => b.classList.remove('open')); return; }
    cat = k; const [title, html] = CATS[k]; $('sL35').insertBefore(p, $('sL35').querySelector('.cbar'));
    p.innerHTML = `<div class="ph"><span>${title}</span><button class="sb" data-x="1">Close</button></div><div class="pg">${html()}</div>`;
    p.dataset.close = CATS[k][2] ? '1' : '';
    p.classList.remove('hide'); $$('#stu .cbar .sb').forEach(b => b.classList.toggle('open', b.dataset.cat === k));
    render(); p.scrollIntoView({ block: 'nearest' });
  }
  function openEvents() {
    const p = $('sPop'); cat = 'evlist'; const ev = (S && S.ev) || { drugs: [], acts: [], custom: [] };
    const az = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true }); const srt = a => [...(a || [])].sort(az); const note = ev.notes || {};
    const dz = ev.dose || {};
    const g = (t, arr) => arr && arr.length ? `<h5>${t}</h5><div class="evg">${srt(arr).map(n => `<button class="sb" ${dz[n] ? `data-dose="${esc(n)}"` : `data-a="ev:${esc(n)}"`}>${esc(n)}${note[n] ? `<small>${esc(note[n])}</small>` : ''}</button>`).join('')}</div>` : '';
    p.innerHTML = `<div class="ph"><span>Event — tap when given</span><button class="sb" data-x="1">Close</button></div><div class="evs"><input id="sEvQ" type="search" autocomplete="off" placeholder="Search (e.g. epi, amio, cric)"><button class="sb" id="sEvQx">Clear</button></div><div class="evnone hide" id="sEvNone">No match.</div>${g('Drugs and fluids (A–Z)', ev.drugs)}${g('Airway (A–Z)', ev.air || [])}${g('Interventions (A–Z)', (ev.acts || []).filter(x => !(ev.air || []).includes(x)))}${g('Added on the monitor', ev.custom)}<h5>Logged</h5><div class="sline xLog" style="text-align:left;white-space:pre-line"></div>`;
    p.dataset.close = '1'; p.classList.remove('hide');
    const q = $('sEvQ'); const fl = () => { const t = q.value.trim().toLowerCase(); let any = 0; p.querySelectorAll('.evg').forEach(gr => { let n = 0; gr.querySelectorAll('.sb').forEach(b => { const ok = !t || b.textContent.toLowerCase().includes(t); b.classList.toggle('hide', !ok); if (ok) n++; }); gr.classList.toggle('hide', !n); const h = gr.previousElementSibling; if (h && h.tagName === 'H5') h.classList.toggle('hide', !n); any += n; }); $('sEvNone').classList.toggle('hide', !t || any > 0); };
    q.addEventListener('input', fl); $('sEvQx').addEventListener('click', () => { q.value = ''; fl(); });
    // in Classic the list opens under the keys
    if (S && !S.m35) $('sL15').appendChild(p); else $('sL35').insertBefore(p, $('sL35').querySelector('.cbar'));
    render(); p.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  // ---------- dose calculation box (weight-based drugs) ----------
  function openDose(name) {
    const ev = (S && S.ev) || {}; const r = (ev.dose || {})[name] || { u: 'mg' }; const wt = r.age ? 1 : S && S.wt; const nt = (ev.notes || {})[name] || '';
    const am = S && S.ageMo != null ? +S.ageMo : null; const aTxt = mo => mo < 24 ? Math.round(mo) + ' months' : Math.floor(mo / 12) + ' years';
    let d = $('sDose'); if (!d) { d = document.createElement('div'); d.id = 'sDose'; document.body.appendChild(d);
      const st = document.createElement('style'); st.textContent = `#sDose{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:14px}#sDose.hide{display:none}#sDose .box{background:#0c1114;color:#fff;border:1px solid #3d8bff;border-radius:14px;width:min(420px,100%);padding:16px}#sDose h3{margin:0 0 4px;font-size:18px}#sDose .dn{font-weight:800;color:#ffd23d;font-size:16px}#sDose .nt{color:#9fb0ba;font-size:13px}#sDose label{display:block;font-weight:700;font-size:14px;margin:12px 0 6px}#sDose .row{display:flex;gap:8px;align-items:center}#sDose input{flex:1;min-height:50px;font:inherit;font-size:20px;padding:0 12px;border-radius:10px;border:1px solid #3d8bff;background:#05080a;color:#fff}#sDose .u{font-weight:800;min-width:44px}#sDose .bt{display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-top:14px}#sDose .bt button{min-height:48px;font-weight:800}#sDose .er{color:#ff8a8a;font-size:13px;min-height:18px;margin-top:6px}`; document.head.appendChild(st); }
    d.className = '';
    d.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="sdH"><h3 id="sdH">Dose calculation</h3><div class="dn">${esc(name)}</div><div class="nt">${esc([nt, r.note].filter(Boolean).join(' · '))}</div>
      ${r.age ? (am != null ? `<div style="margin-top:10px">Patient age: <b>${aTxt(am)}</b></div>` : `<label for="sdA">Patient age (years; 0.5 = 6 months)</label><div class="row"><input id="sdA" type="number" inputmode="decimal" min="0" step="any"><span class="u">yrs</span></div>`)
        : wt ? `<div style="margin-top:10px">Patient weight: <b>${wt} kg</b></div>` : `<label for="sdW">Patient weight (kg)</label><div class="row"><input id="sdW" type="number" inputmode="decimal" min="0" step="any"><span class="u">kg</span></div>`}
      <label for="sdD">Dose you are giving</label><div class="row"><input id="sdD" type="number" inputmode="decimal" min="0" step="any"><span class="u">${esc(r.u)}</span></div><div class="er" id="sdE"></div>
      <div class="bt"><button class="sb" id="sdGo" style="background:#0a3f8f;border-color:#3d8bff">Give and log</button><button class="sb" id="sdSkip">Skip</button><button class="sb" id="sdX">Cancel</button></div></div>`;
    const D = $('sdD'), W = $('sdW'), A = $('sdA'); setTimeout(() => (W || A || D).focus(), 0);
    const close = () => { d.className = 'hide'; };
    const done = v => { send('evd:' + JSON.stringify({ n: name, d: v, w: W ? +W.value || null : null, a: A && A.value !== '' ? +A.value * 12 : null })); close(); const p = $('sPop'); if (p && p.dataset.close) { p.classList.add('hide'); cat = null; } };
    $('sdGo').onclick = () => { const v = D.value.trim(); if (W && !(+W.value > 0)) { $('sdE').textContent = 'Enter the patient weight.'; return; } if (A && !(A.value !== '' && +A.value >= 0)) { $('sdE').textContent = 'Enter the patient age.'; return; } if (v === '' || isNaN(+v) || +v < 0) { $('sdE').textContent = 'Enter the dose, or tap Skip.'; return; } done(+v); };
    $('sdSkip').onclick = () => done(null); $('sdX').onclick = close;
    d.onclick = e => { if (e.target === d) close(); };
  }

  // ---------- state from the monitor ----------
  function render() {
    if (!S) return;
    const root = $('stu');
    $('sWait').classList.add('hide');
    root.classList.toggle('m35', !!S.m35); root.classList.toggle('aed', S.mode === 'aed'); root.classList.toggle('blocked', !S.allowed);
    $('sL15').classList.toggle('hide', !!S.m35); $('sL35').classList.toggle('hide', !S.m35);
    $('sModel').textContent = S.m35 ? (innerWidth < 400 ? 'Touch' : 'Touchscreen') : 'Classic';
    const p = S.pace || {};
    setAll('.xBig', e => { e.textContent = S.charging ? 'Charging ' + S.energy + ' J…' : S.charged ? S.energy + ' J CHARGED' : (S.mode === 'aed' ? 'AED mode' : (S.energy || '---') + ' J'); e.classList.toggle('charged', !!S.charged); });
    setAll('.xLine1', e => e.textContent = !S.allowed ? 'The instructor has paused student control' : (S.mode === 'aed' ? 'AED mode — Analyze, Shock, CPR' : [S.sync ? 'SYNC on' : '', p.on ? `Pacing ${p.rate} ppm ${p.ma} mA` : ''].filter(Boolean).join(' · ') || 'Manual mode'));
    setAll('.xLine2', e => e.textContent = S.cprText || '');
    setAll('.xAlarm', e => { e.textContent = S.alarm ? 'ALARM: ' + S.alarm : ''; e.classList.toggle('hide', !S.alarm); });
    setAll('.xJ', e => e.textContent = (S.energy || '---') + ' J');
    setAll('.xRate', e => e.textContent = (p.rate || 80) + ' ppm');
    setAll('.xMa', e => e.textContent = (p.ma || 0) + ' mA');
    setAll('.xShock', e => e.classList.toggle('ready', !!S.charged));
    setAll('.xSync', e => { e.classList.toggle('on', !!S.sync); e.textContent = S.sync ? 'Sync ON' : 'Sync'; });
    setAll('.xPace', e => e.classList.toggle('on', !!p.on));
    setAll('.xCpr', e => { e.classList.toggle('on', !!S.cpr); e.textContent = S.cpr ? 'Pause CPR' : 'CPR'; });
    setAll('.xLive', e => { e.classList.toggle('on', S.live > 0); e.textContent = S.live === 1 ? 'Live: 12 (tap for 15)' : S.live === 2 ? 'Live: 15 (tap to close)' : 'Live 12/15'; });
    setAll('.xAuto', e => e.classList.toggle('on', !!S.auto && S.autoInt !== 600));
    setAll('.xAuto10', e => e.classList.toggle('on', !!S.auto && S.autoInt === 600));
    setAll('.xLead', e => e.textContent = (e.closest('.cpop') ? 'Change ECG lead: ' : 'Lead ') + (S.lead || 'II'));
    setAll('.xSnd', e => e.classList.toggle('on', !!S.snd));
    setAll('.xSil, .xAlCat', e => e.classList.toggle('alarming', !!S.al));
    setAll('.xLog', e => e.textContent = (S.evRecent || []).length ? 'Logged:\n' + S.evRecent.join('\n') : '');
    $('sHomeMon').classList.toggle('hide', !S.ov); $('sOvName').textContent = S.ov || 'printout';
  }
  function onMsg(m) {
    if (m.type === 'stu') {
      const was = S && S.m35; S = m.s;
      if (was != null && was !== !!S.m35 && cat) openCat(null);
      render();
    }
    else if (m.type === 'banner') { const b = $('sBan'); b.textContent = m.text; b.classList.remove('hide'); clearTimeout(banT); banT = setTimeout(() => b.classList.add('hide'), 3500); try { navigator.vibrate && navigator.vibrate(60); } catch (e) { } }
  }
  function status(s, d) {
    const map = { on: ['on', 'connected'], wait: ['wait', 'connecting…'], err: ['', 'link error' + (d ? ' (' + d + ')' : '')], nopeer: ['', 'offline'], taken: ['', 'code in use'] };
    const mm = map[s] || ['', s]; $('sDot').className = 'dot ' + mm[0]; $('sStat').textContent = (Link.code ? Link.code + ' · ' : '') + mm[1];
  }
  function start() {
    const code = ($('codeStu').value || '').trim().toUpperCase();
    if (code.length !== 4) { $('codeStu').focus(); $('codeStu').style.borderColor = '#ff3b3b'; return; }
    LS.set('lastStu', code);
    ['home', 'mon', 'ins', 'bank', 'tl'].forEach(id => $(id).classList.add('hide'));
    $('stu').classList.remove('hide');
    Link.onMsg = onMsg; Link.onStatus = status; Link.connect(code); Link.role = 'stu';
  }
  $('goStu').addEventListener('click', start);
  $('codeStu').addEventListener('keydown', e => { if (e.key === 'Enter') start(); });
  $('codeStu').value = LS.get('lastStu', '') || '';
  $('sHome').addEventListener('click', () => { location.href = location.pathname; });

  // ---------- taps ----------
  const send = a => { Link.send({ type: 'ctl', a }); try { navigator.vibrate && navigator.vibrate(25); } catch (x) { } };
  sec.addEventListener('click', e => {
    const x = e.target.closest('[data-x]'); if (x) { const p = $('sPop'); p.classList.add('hide'); cat = null; $$('#stu .cbar .sb').forEach(b => b.classList.remove('open')); if (!S || S.m35) $('sL35').insertBefore(p, $('sL35').querySelector('.cbar')); return; }
    const c = e.target.closest('[data-cat]'); if (c) { if (c.dataset.cat === 'print') { send('print'); return; } openCat(c.dataset.cat); return; }
    if (e.target.closest('[data-ev]')) { openEvents(); return; }
    const dzb = e.target.closest('[data-dose]'); if (dzb) { openDose(dzb.dataset.dose); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    send(b.dataset.a);
    const p = b.closest('.cpop'); if (p && p.dataset.close && b.dataset.a !== 'live') setTimeout(() => { p.classList.add('hide'); cat = null; $$('#stu .cbar .sb').forEach(q => q.classList.remove('open')); if (!S || S.m35) $('sL35').insertBefore(p, $('sL35').querySelector('.cbar')); }, 150);
  });
  // Pause is held, like the real key
  let held = null;
  sec.addEventListener('pointerdown', e => { const h = e.target.closest('[data-h="pause"]'); if (!h) return; e.preventDefault(); held = h; h.classList.add('on'); send('pauseOn'); });
  const release = () => { if (!held) return; held.classList.remove('on'); held = null; send('pauseOff'); };
  ['pointerup', 'pointercancel'].forEach(t => sec.addEventListener(t, release));
  sec.addEventListener('pointerleave', release, true);
})();
