/* KFD Sim Monitor — 12-lead study guide.
   Builds every teaching 12/15-lead (findings circled, Identify / Interpret / Treat) and prints the ticked ones
   as a Krum Fire Department handout: cover page, letterhead on every page, one ECG per landscape page. */
(function () {
  'use strict';
  const K = window.KFDSIM, T = window.TEACH; if (!K || !K.TL || !T) return;
  const TL = K.TL, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F15 = { rvi: 1, infpost: 1, post: 1 };
  const STATE = { peds: { rhythm: 'st', hr: 118, age: 'child' }, tca: { rhythm: 'st', hr: 118 }, hyperk: { rhythm: 'nsr', hr: 64 }, longqt: { rhythm: 'sb', hr: 58 } };
  const KEYS = Object.keys(T.patterns);
  const LOGO = 'icons/kfd-patch-hd.png';
  const DISC = 'For training use only. Simulated tracings from the KFD Sim Monitor — not a clinical reference. Treatment per the 2026 Krum EMS Treatment Protocols.';
  const today = () => new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  const st = document.createElement('style');
  st.textContent = `
#ecgStudy{position:fixed;inset:0;z-index:45;background:#e9edf0;color:#111;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
#ecgStudy .esh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:max(10px,env(safe-area-inset-top)) 14px 10px;background:#0c1114;color:#fff;border-bottom:1px solid #2a343b}
#ecgStudy .esh h2{margin:0;font-size:19px}#ecgStudy .esh .sp{flex:1}#ecgStudy .esh button{min-height:44px;padding:0 14px;font-weight:800}
#ecgStudy .esh .pr{background:#0a3f8f;border-color:#3d8bff}#ecgStudy .esh button:disabled{opacity:.5}
#ecgStudy .esh select{min-height:44px;border-radius:10px;padding:0 10px;font:inherit;background:#0b1013;color:#fff;border:1px solid #2a343b}
#ecgStudy .esh .cov{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700}#ecgStudy .esh .cov input{width:18px;height:18px}
#ecgStudy .esi{max-width:1100px;margin:14px auto;padding:0 12px}
#ecgStudy .intro{background:#fff;border-radius:10px;padding:16px 18px;margin-bottom:14px;line-height:1.45;box-shadow:0 1px 4px rgba(0,0,0,.08)}
#ecgStudy .intro .ih{display:flex;gap:14px;align-items:center}#ecgStudy .intro img{height:74px;width:auto}
#ecgStudy .intro h1{font-size:22px;margin:0}#ecgStudy .intro .sub{color:#555;font-size:14px}
#ecgStudy .toc{columns:2;font-size:14px;margin:10px 0 0;padding-left:22px}#ecgStudy .toc a{color:#0a4fb5;text-decoration:none}
#ecgStudy .ck{display:inline-flex;align-items:center;gap:6px;cursor:pointer}#ecgStudy .ck input{width:20px;height:20px;accent-color:#0a4fb5;flex:none}
/* one printable page */
#ecgStudy .pg{background:#fff;border-radius:6px;margin-bottom:18px;padding:14px 18px 10px;box-shadow:0 1px 6px rgba(0,0,0,.12);display:flex;flex-direction:column}
#ecgStudy .phd{display:flex;align-items:center;gap:12px;border-bottom:2.5px solid #b5121b;padding-bottom:6px;margin-bottom:8px}
#ecgStudy .phd img{height:46px;width:auto;flex:none}
#ecgStudy .phd .pht{flex:1;line-height:1.2}#ecgStudy .phd .pht b{display:block;font-size:17px;letter-spacing:.02em;color:#111}#ecgStudy .phd .pht span{font-size:12.5px;color:#444}
#ecgStudy .phd .phr{text-align:right;font-size:12px;color:#444;line-height:1.3}#ecgStudy .phd .phr b{font-size:13px;color:#111}
#ecgStudy .ent h2{margin:0 0 6px;font-size:19px;display:flex;align-items:center;gap:8px}
#ecgStudy .ent h2 .tag{font-size:11px;font-weight:800;color:#0a4fb5;border:1px solid #9cbcf0;border-radius:4px;padding:1px 6px;letter-spacing:.04em}
#ecgStudy .ent h2 .sp{flex:1}
#ecgStudy .ckh{font-size:13px;font-weight:700;color:#0a4fb5;border:1px solid #bcd3f5;border-radius:8px;padding:4px 10px;background:#f3f8ff}
#ecgStudy .ent .ecg{width:100%;height:auto;display:block;border:1px solid #c9c9c9}
#ecgStudy .ent .tx{display:grid;grid-template-columns:1fr 1.25fr;gap:4px 26px;margin-top:8px;font-size:14px;line-height:1.38}
#ecgStudy .ent .tx h3{font-size:12.5px;margin:4px 0 3px;color:#0a4fb5;text-transform:uppercase;letter-spacing:.06em}
#ecgStudy .ent ol,#ecgStudy .ent ul{margin:2px 0;padding-left:0;list-style:none}
#ecgStudy .ent li{margin:4px 0;display:flex;gap:8px}
#ecgStudy .ent .num{flex:none;width:1.55em;height:1.55em;border-radius:50%;background:#e00000;color:#fff;font-weight:800;display:grid;place-items:center;font-size:.82em}
#ecgStudy .ent .dot2{flex:none;width:.45em;height:.45em;border-radius:50%;background:#0a4fb5;margin-top:.55em}
#ecgStudy .ent .lds{font-weight:800}#ecgStudy .ent .ref{font-size:12px;color:#555;margin-top:6px}
#ecgStudy .qbox{display:none;margin-top:8px;border:1px solid #bbb;border-radius:6px;padding:8px 12px;font-size:13px;color:#333}
#ecgStudy .qbox .ln{border-bottom:1px solid #999;height:22px;margin-top:4px}
#ecgStudy .pft{margin-top:auto;padding-top:6px;border-top:1px solid #ddd;display:flex;justify-content:space-between;gap:12px;font-size:10.5px;color:#666}
#ecgStudy .ent.quiz .ans{display:none}#ecgStudy .ent.quiz .qbox{display:block}
#ecgStudy .qt{display:none}#ecgStudy .ent.quiz .qt{display:inline}
#ecgStudy .ent.noprint .ckh{background:#fff;color:#666;border-color:#ccc}
#ecgStudy .cover{display:none}
#ecgStudy .busy{padding:30px;text-align:center;font-size:16px}
@media (max-width:760px){#ecgStudy .ent .tx{grid-template-columns:1fr}#ecgStudy .toc{columns:1}#ecgStudy .phd .phr{display:none}#ecgStudy .phd .pht span{font-size:11px}}
/* ---------- print ---------- */
@media print{
  @page{size:letter landscape;margin:0.45in 0.5in}
  html,body{background:#fff!important}
  body.studyOpen>*:not(#ecgStudy){display:none!important}
  #ecgStudy{position:static;overflow:visible;background:#fff;font-size:10pt}
  #ecgStudy .esh,#ecgStudy .intro,#ecgStudy .ckh,#ecgStudy .ent.noprint{display:none!important}
  #ecgStudy .esi{max-width:none;margin:0;padding:0}
  #ecgStudy .pg{box-shadow:none;border-radius:0;margin:0;padding:0;height:7.55in;overflow:hidden;break-after:page;page-break-after:always;break-inside:avoid}
  #ecgStudy .pg.last{break-after:auto;page-break-after:auto}
  #ecgStudy .phd{padding-bottom:4pt;margin-bottom:6pt}#ecgStudy .phd img{height:0.55in}
  #ecgStudy .phd .pht b{font-size:13pt}#ecgStudy .phd .pht span{font-size:9pt}#ecgStudy .phd .phr{font-size:8.5pt}#ecgStudy .phd .phr b{font-size:9.5pt}
  #ecgStudy .ent h2{font-size:13pt;margin:0 0 4pt}#ecgStudy .ent h2 .tag{font-size:7.5pt}
  #ecgStudy .ent .ecg{width:auto;max-width:100%;max-height:4.05in;margin:0 auto;border-color:#bbb}
  #ecgStudy .ent .tx{font-size:8.8pt;line-height:1.3;gap:0 22pt;margin-top:5pt}
  #ecgStudy .ent .tx h3{font-size:8pt;margin:2pt 0 1pt}#ecgStudy .ent li{margin:1.5pt 0}#ecgStudy .ent .ref{font-size:7.5pt;margin-top:3pt}
  #ecgStudy .qbox{font-size:9pt}#ecgStudy .qbox .ln{height:16pt}
  #ecgStudy .pft{font-size:7pt}
  #ecgStudy .cover.on{display:flex}
  #ecgStudy .cover{flex-direction:column;align-items:center;text-align:center}
}
/* cover page (print only) */
#ecgStudy .cover .clogo{height:2.4in;width:auto;margin:0.25in 0 0.12in}
#ecgStudy .cover h1{font-size:24pt;margin:0;letter-spacing:.04em}
#ecgStudy .cover .ct{font-size:17pt;font-weight:800;margin:4pt 0 2pt;color:#b5121b}
#ecgStudy .cover .cs{font-size:10.5pt;color:#444}
#ecgStudy .cover .rule{width:60%;border-top:2.5px solid #b5121b;margin:10pt 0}
#ecgStudy .cover .clist{columns:2;text-align:left;font-size:9.5pt;line-height:1.45;width:85%;margin:0;padding-left:20pt}
#ecgStudy .cover .cname{display:flex;gap:30pt;font-size:10.5pt;margin-top:12pt}#ecgStudy .cover .cname span{border-bottom:1px solid #777;min-width:2.4in;display:inline-block}
#ecgStudy .cover .pft{width:100%}`;
  document.head.appendChild(st);

  const sec = document.createElement('section'); sec.id = 'ecgStudy'; sec.className = 'hide';
  sec.innerHTML = `<div class="esh"><h2>ECG Study Guide</h2><span class="sp"></span>
    <select id="esMode"><option value="ans">With answers</option><option value="quiz">Quiz (tracings only)</option></select>
    <label class="cov"><input type="checkbox" id="esCover" checked>Cover page</label>
    <button id="esAll">Select all</button><button id="esNone">Select none</button><button class="pr" id="esPrint">Print / Save as PDF</button><button id="esClose">Close</button></div>
    <div class="esi" id="esBody"><div class="busy">Building tracings…</div></div>`;
  document.body.appendChild(sec);

  // home-screen card
  const roles = document.querySelector('#home .roles');
  if (roles) { const d = document.createElement('div'); d.className = 'role'; d.innerHTML = `<h2>ECG Study Guide</h2><p>All ${KEYS.length} teaching ECGs with the findings circled and what to identify, interpret and treat under KFD protocol. Pick the ones you want and print them or save them as a PDF.</p><div class="row"><button class="go" id="goStudy">Open Study Guide</button></div>`; roles.appendChild(d); }

  const header = (right) => `<div class="phd"><img src="${LOGO}" alt="Krum Fire Department patch"><div class="pht"><b>KRUM FIRE DEPARTMENT · EMS</b><span>ECG Study Guide — 2026 KFD EMS Treatment Protocols</span></div><div class="phr">${right}</div></div>`;
  const footer = (left) => `<div class="pft"><span>${esc(DISC)}</span><span class="pno">${left || ''}</span></div>`;

  let built = false;
  function build() {
    const body = $('esBody');
    body.innerHTML = `<div class="intro"><div class="ih"><img src="${LOGO}" alt="Krum Fire Department patch"><div><h1>KFD ECG Study Guide</h1><div class="sub">Simulated 12-leads (15-leads where right-sided or posterior leads matter). Red circles mark the findings; numbers match the Identify list. Treatment per the 2026 KFD EMS Treatment Protocols.</div></div></div>
      <div style="margin-top:10px;font-size:14px;color:#333"><b>Tick the ECGs to print</b>, then Print / Save as PDF. In the print window choose <i>Save as PDF</i> as the destination for a file; leave margins on <i>Default</i> and turn on <i>Background graphics</i> for the red ECG grid.</div>
      <ol class="toc">${KEYS.map(k => `<li><label class="ck"><input type="checkbox" data-k="${k}" checked> <a href="#es_${k}">${esc(T.patterns[k].title)}</a></label></li>`).join('')}</ol></div>
      <div class="pg cover on" id="esCov"></div>`;
    const saved = { s: TL.s, fifteen: TL.fifteen, teach: TL.teach, want15: TL.want15 };
    const tlWasHidden = $('tl').classList.contains('hide');
    let i = 0;
    const step = () => {
      const k = KEYS[i]; const tp = T.patterns[k];
      TL.s = Object.assign({ rhythm: 'nsr', hr: 76, pattern: k, age: 'adult' }, STATE[k] || {}, { pattern: k });
      TL.fifteen = !!F15[k]; TL.want15 = TL.fifteen; TL.teach = true;
      try { TL.render(); } catch (e) { console.error(e); }
      const img = $('c12').toDataURL('image/jpeg', 0.8);
      const tmp = document.createElement('div'); tmp.innerHTML = $('tlPanel').innerHTML; const h2 = tmp.querySelector('h2'); if (h2) h2.remove();
      tmp.querySelectorAll('.lp15n').forEach(n => n.remove());
      const hs = Array.from(tmp.children); const cut = hs.findIndex(e => e.tagName === 'H3' && /Interpret/.test(e.textContent));
      const left = document.createElement('div'), right = document.createElement('div');
      hs.forEach((e, j) => (cut >= 0 && j >= cut ? right : left).appendChild(e));
      const div = document.createElement('div'); div.className = 'pg ent'; div.id = 'es_' + k; div.dataset.k = k;
      div.innerHTML = header(`<b class="pnum">ECG ${i + 1}</b><br>${esc(today())}`) +
        `<h2><span class="ans">${esc(tp.title)}</span><span class="qt">Unknown ECG <span class="qnum">${i + 1}</span></span><span class="tag">${TL.fifteen ? '15-LEAD' : (STATE[k] && STATE[k].age === 'child' ? 'PEDIATRIC 12-LEAD' : '12-LEAD')}</span><span class="sp"></span><label class="ck ckh"><input type="checkbox" data-k="${k}" checked>Print</label></h2>
        <img class="ecg" alt="${esc(tp.title)} ${TL.fifteen ? '15' : '12'}-lead" src="${img}">
        <div class="tx ans"><div>${left.innerHTML}</div><div>${right.innerHTML}</div></div>
        <div class="qbox"><b>Identify</b> the findings, <b>interpret</b> the ECG, and list the <b>KFD treatment</b>.<div class="ln"></div><div class="ln"></div><div class="ln"></div></div>` + footer('');
      body.appendChild(div);
      i++;
      if (i < KEYS.length) setTimeout(step, 0);
      else {
        Object.assign(TL, saved); if (tlWasHidden) $('tl').classList.add('hide');
        if (saved.s) { try { TL.render(); } catch (e) { } }
        built = true; applyMode(); syncSel();
      }
    };
    setTimeout(step, 30);
  }
  function selected() { return KEYS.filter(k => { const c = sec.querySelector(`.ent input[data-k="${k}"]`); return c ? c.checked : true; }); }
  function renumber() {
    const sel = selected(); const quiz = $('esMode').value === 'quiz'; const cover = $('esCover').checked;
    const total = sel.length + (cover ? 1 : 0);
    sel.forEach((k, j) => { const e = $('es_' + k); if (!e) return; const p = j + 1 + (cover ? 1 : 0);
      e.querySelector('.pnum').textContent = `ECG ${j + 1} of ${sel.length}`; e.querySelector('.qnum').textContent = j + 1;
      e.querySelector('.pno').textContent = `Page ${p} of ${total}`; });
    const all = sec.querySelectorAll('.pg'); all.forEach(p => p.classList.remove('last'));
    const printed = Array.from(all).filter(p => (p.id === 'esCov' ? cover : !p.classList.contains('noprint')));
    if (printed.length) printed[printed.length - 1].classList.add('last');
    const cv = $('esCov'); if (!cv) return; cv.classList.toggle('on', cover);
    cv.innerHTML = `<img class="clogo" src="${LOGO}" alt="Krum Fire Department patch"><h1>KRUM FIRE DEPARTMENT</h1><div class="ct">${quiz ? 'ECG Quiz' : 'ECG Study Guide'}</div>
      <div class="cs">EMS Division · Based on the 2026 Krum EMS Treatment Protocols · ${esc(today())}</div><div class="rule"></div>
      <ol class="clist">${sel.map((k, j) => `<li>${quiz ? 'Unknown ECG ' + (j + 1) : esc(T.patterns[k].title)}${F15[k] ? ' (15-lead)' : ''}</li>`).join('')}</ol>
      ${quiz ? '<div class="cname">Name <span></span> Date <span></span></div>' : ''}` + footer(`Page 1 of ${total}`);
  }
  function syncSel(src) {
    if (src) sec.querySelectorAll(`input[data-k="${src.dataset.k}"]`).forEach(c => { c.checked = src.checked; });
    const sel = selected(); KEYS.forEach(k => { const e = $('es_' + k); if (e) e.classList.toggle('noprint', !sel.includes(k)); });
    $('esPrint').textContent = `Print / Save as PDF (${sel.length})`; $('esPrint').disabled = !sel.length;
    renumber();
  }
  sec.addEventListener('change', e => { if (e.target.matches('input[data-k]')) syncSel(e.target); });
  const setAll = v => { sec.querySelectorAll('input[data-k]').forEach(c => { c.checked = v; }); syncSel(); };
  $('esAll').addEventListener('click', () => setAll(true)); $('esNone').addEventListener('click', () => setAll(false));
  function applyMode() { const q = $('esMode').value === 'quiz'; sec.querySelectorAll('.ent').forEach(e => e.classList.toggle('quiz', q)); if (built) renumber(); }
  function open() { sec.classList.remove('hide'); document.body.classList.add('studyOpen'); if (!built) build(); }
  function close() { sec.classList.add('hide'); document.body.classList.remove('studyOpen'); }
  $('esMode').addEventListener('change', applyMode);
  $('esCover').addEventListener('change', () => built && renumber());
  $('esPrint').addEventListener('click', () => { if (!built) return; const t = document.title; document.title = ($('esMode').value === 'quiz' ? 'KFD ECG Quiz' : 'KFD ECG Study Guide') + ' ' + new Date().toISOString().slice(0, 10); window.print(); setTimeout(() => { document.title = t; }, 1000); });
  $('esClose').addEventListener('click', close);
  $('goStudy') && $('goStudy').addEventListener('click', open);
  if (location.hash === '#study') setTimeout(open, 0);
  window.KFDStudy = { open, close, built: () => built };
})();
