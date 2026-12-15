/* KFD Sim Monitor — student phone controls */
(function () {
  'use strict';
  const K = window.KFDSIM; if (!K) return;
  const { Link, LS } = K;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const sec = document.createElement('section'); sec.id = 'stu'; sec.className = 'hide';
  sec.innerHTML = `
  <div class="sh"><span class="dot" id="sDot"></span><b>Student controls</b><span class="small" id="sStat">connecting…</span><span class="sp"></span><button id="sHome">Home</button></div>
  <div class="sread">
    <div class="sbig" id="sEnergy">--- J</div>
    <div class="sline" id="sLine1">Waiting for the monitor…</div>
    <div class="sline" id="sLine2"></div>
    <div class="salarm hide" id="sAlarm"></div>
  </div>
  <div class="sban hide" id="sBan"></div>
  <button class="sb shome hide" id="sHomeMon" data-a="home">Close <span id="sOvName">printout</span> — back to monitor</button>
  <div class="stabs" id="sTabs"><button data-g="0" class="on">Defib</button><button data-g="1">CPR</button><button data-g="2" id="sTabPace">Pacer</button><button data-g="3" id="sTabEcg">ECG &amp; BP</button><button data-g="4">Events</button></div>
  <div class="spages">
    <div class="sg on" data-g="0">
      <button data-a="analyze" class="sb blue">Analyze</button>
      <div class="sgrid3 man"><button data-a="em" class="sb">Energy −</button><div class="sval" id="sJ">--- J</div><button data-a="ep" class="sb">Energy +</button></div>
      <button data-a="charge" class="sb amber big man">Charge</button>
      <button data-a="shock" class="sb red big" id="sShock">Shock</button>
      <div class="sgrid2 man"><button data-a="sync" class="sb" id="sSync">Sync</button><button data-a="disarm" class="sb">Disarm</button></div>
    </div>
    <div class="sg" data-g="1">
      <button data-a="cpr" class="sb big" id="sCpr">Start CPR</button>
      <div class="sline" id="sCprT" style="text-align:center"></div>
      <button data-a="sil" class="sb" id="sSil"><span class="led"></span>Silence alarms</button>
      <div class="sgrid2"><button data-a="trends" class="sb">Trends on monitor</button><button data-a="code" class="sb">Code summary</button></div>
    </div>
    <div class="sg" data-g="2">
      <button data-a="pace" class="sb big" id="sPace">Pacer</button>
      <div class="sgrid3"><button data-a="rm" class="sb">Rate −</button><div class="sval" id="sRate">80 ppm</div><button data-a="rp" class="sb">Rate +</button></div>
      <div class="sgrid3"><button data-a="mm" class="sb">mA −</button><div class="sval" id="sMa">0 mA</div><button data-a="mp" class="sb">mA +</button></div>
      <button class="sb" id="sPause">Pause (hold)</button>
    </div>
    <div class="sg" data-g="3">
      <div class="sgrid2"><button data-a="l12" class="sb">12-Lead</button><button data-a="l15" class="sb">15-Lead</button></div>
      <button data-a="live" class="sb" id="sLive">Live 12/15</button>
      <div class="sgrid2"><button data-a="nibp" class="sb">NIBP</button><button data-a="auto" class="sb" id="sAuto">Auto 5m</button></div>
      <button data-a="auto10" class="sb" id="sAuto10">Auto 10m</button>
      <button data-a="lead" class="sb" id="sLead">Lead: II</button>
      <div class="sgrid2 stx"><button data-a="tx" class="sb">Transmit</button><button data-a="print" class="sb">Print strip</button></div>
      <button data-a="home" class="sb">Close printout — back to monitor</button>
    </div>
    <div class="sg" data-g="4">
      <div class="sline" style="text-align:center">Tap a drug or event when it is given — it is time-stamped on the monitor.</div>
      <div id="sEvList"></div>
      <div class="sline" style="text-align:left;margin-top:6px"><b>Logged</b></div>
      <div id="sEvRec" class="sline" style="text-align:left;white-space:pre-line;font-variant-numeric:tabular-nums"></div>
    </div>
  </div>
  <p class="small sfoot">Every button acts on the monitor screen. Watch the monitor for the rhythm and numbers.</p>`;
  document.body.appendChild(sec);
  const st = document.createElement('style');
  st.textContent = `
#stu{position:fixed;inset:0;display:flex;flex-direction:column;background:#070b0d;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#stu .sh{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line)}#stu .sh b{font-size:16px}#stu .sh .sp{flex:1}
#stu .sread{margin:12px;padding:12px;border:1px solid #2a343b;border-radius:14px;background:#0c1114;text-align:center}
#stu .sbig{font-size:clamp(30px,10vw,46px);font-weight:900;font-variant-numeric:tabular-nums}
#stu .sbig.charged{color:#fff;background:#b31212;border-radius:10px;animation:fl .6s infinite alternate}
#stu .sline{font-size:15px;color:#cfd8de;margin-top:4px;min-height:1.2em}
#stu .salarm{margin-top:8px;font-weight:800;background:#b31212;border-radius:8px;padding:4px 8px}
#stu .sban{margin:0 12px 10px;padding:10px;border:1px solid #3d8bff;border-radius:10px;background:#0b2a55;font-weight:800;text-align:center}
#stu .stabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:0 12px}
#stu .stabs button{min-height:44px;font-weight:800;font-size:14px;padding:0 4px}
#stu .stabs button.on{background:var(--acc);border-color:var(--acc)}
#stu .spages{padding:12px}
#stu .sg{display:none;flex-direction:column;gap:10px}#stu .sg.on{display:flex}
#stu .sb{min-height:58px;font-size:18px;font-weight:800;border-radius:14px;width:100%}
#stu .sb.big{min-height:76px;font-size:22px}
#stu .sb.blue,#stu .sb.on{background:#0a3f8f;border-color:#3d8bff}
#stu .sb.amber{background:#5a3b00;border-color:#a06b00}
#stu .sb.red{background:#5a0f0f;border-color:#b52020}#stu .sb.red.ready{background:#ff3b3b;animation:fl .6s infinite alternate}
#stu .sgrid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#stu .sgrid3{display:grid;grid-template-columns:1fr minmax(84px,1fr) 1fr;gap:10px;align-items:center}
#stu .sval{text-align:center;font-size:20px;font-weight:900;font-variant-numeric:tabular-nums}
#stu.lp15 [data-a="l15"],#stu.lp15 #sLive{display:none!important}
#stu.aed .man,#stu.aed #sTabPace,#stu.aed [data-g="3"].sg .sgrid2:first-child,#stu.aed #sLive,#stu.aed #sAuto,#stu.aed #sLead{display:none!important}
#stu .stabs{grid-template-columns:repeat(5,minmax(0,1fr))!important}
#stu.aed .stabs{grid-template-columns:repeat(4,minmax(0,1fr))!important}
#stu .stabs button{font-size:13px!important}
#stu .shome{margin:0 12px 10px;width:auto;background:#0a3f8f;border-color:#3d8bff;font-size:16px;min-height:52px}
#stu.aed #sPause,#stu.lp15 #sAuto10,#stu.aed #sAuto10{display:none!important}
#stu #sEvList h5{margin:12px 0 6px;font-size:14px;color:#fff}
#stu #sEvList .eg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#stu #sEvList .eg button{min-height:52px;font-size:14px;font-weight:700;border-radius:12px;line-height:1.15;padding:4px 6px}
#stu #sSil .led{width:12px;height:12px}
#stu #sSil.alarming{border-color:#ff3b3b}
#stu #sSil.alarming .led{background:#ff2020;border-color:#ff8080;box-shadow:0 0 8px #ff2020;animation:ledb .45s infinite alternate}
#stu #sPause.on{background:#0a3f8f;border-color:#3d8bff}
#stu.blocked .spages,#stu.blocked .stabs{opacity:.35;pointer-events:none}
#stu .sfoot{padding:0 14px 20px;text-align:center}`;
  document.head.appendChild(st);

  let S = null, banT = null, lastEv = '';
  function render() {
    const root = $('stu');
    if (!S) return;
    root.classList.toggle('aed', S.mode === 'aed'); root.classList.toggle('blocked', !S.allowed); root.classList.toggle('lp15', S.m35 === false);
    const e = $('sEnergy');
    e.textContent = S.charging ? 'Charging ' + S.energy + ' J…' : S.charged ? S.energy + ' J CHARGED' : (S.mode === 'aed' ? 'AED mode' : (S.energy || '---') + ' J');
    e.classList.toggle('charged', !!S.charged);
    $('sJ').textContent = (S.energy || '---') + ' J';
    $('sShock').classList.toggle('ready', !!S.charged);
    $('sSync').classList.toggle('on', !!S.sync); $('sSync').textContent = S.sync ? 'Sync ON' : 'Sync';
    const p = S.pace || {};
    $('sPace').classList.toggle('on', !!p.on); $('sPace').textContent = 'Pacer';
    $('sRate').textContent = (p.rate || 80) + ' ppm'; $('sMa').textContent = (p.ma || 0) + ' mA';
    $('sCpr').classList.toggle('on', !!S.cpr); $('sCpr').textContent = S.cpr ? 'Pause CPR' : 'Start CPR'; $('sCprT').textContent = S.cprText || '';
    $('sLive').classList.toggle('on', S.live > 0); $('sLive').textContent = S.live === 1 ? 'Live: 12 (tap for 15)' : S.live === 2 ? 'Live: 15 (tap to close)' : 'Live 12/15';
    $('sAuto').classList.toggle('on', !!S.auto && S.autoInt !== 600); $('sAuto10').classList.toggle('on', !!S.auto && S.autoInt === 600); $('sLead').textContent = 'Lead: ' + (S.lead || 'II');
    $('sLine1').textContent = !S.allowed ? 'The instructor has paused student control' : (S.mode === 'aed' ? 'AED mode — Analyze, Shock, CPR' : [S.sync ? 'SYNC on' : '', p.on ? `Pacing ${p.rate} ppm ${p.ma} mA` : ''].filter(Boolean).join(' · ') || 'Manual mode');
    $('sLine2').textContent = S.cprText || '';
    $('sSil').classList.toggle('alarming', !!S.al);
    $('sHomeMon').classList.toggle('hide', !S.ov); $('sOvName').textContent = S.ov || 'printout';
    const evKey = JSON.stringify(S.ev || null);
    if (S.ev && evKey !== lastEv) { lastEv = evKey; const g = (t, arr) => arr.length ? `<h5>${t}</h5><div class="eg">${arr.map(n => `<button data-a="ev:${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''; $('sEvList').innerHTML = g('ACLS drugs', S.ev.drugs) + g('Interventions', S.ev.acts) + g('Added on the monitor', S.ev.custom || []); }
    $('sEvRec').textContent = (S.evRecent || []).join('\n') || 'Nothing yet.';
    const al = $('sAlarm'); al.textContent = S.alarm ? 'ALARM: ' + S.alarm : ''; al.classList.toggle('hide', !S.alarm);
  }
  function onMsg(m) {
    if (m.type === 'stu') { S = m.s; render(); }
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
  $('sTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const g = b.dataset.g; document.querySelectorAll('#sTabs button').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('#stu .sg').forEach(x => x.classList.toggle('on', x.dataset.g === g)); });
  const pz = $('sPause'); const pzOn = e => { e.preventDefault(); pz.classList.add('on'); Link.send({ type: 'ctl', a: 'pauseOn' }); }; const pzOff = () => { if (!pz.classList.contains('on')) return; pz.classList.remove('on'); Link.send({ type: 'ctl', a: 'pauseOff' }); };
  pz.addEventListener('pointerdown', pzOn); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => pz.addEventListener(t, pzOff));
  sec.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; Link.send({ type: 'ctl', a: b.dataset.a }); try { navigator.vibrate && navigator.vibrate(25); } catch (x) { } });
})();
