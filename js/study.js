/* KFD Sim Monitor — 12-lead study guide.
   Builds every teaching 12/15-lead (findings circled, Identify / Interpret / Treat) on one page
   that can be printed or saved as a PDF, outside of any scenario. */
(function () {
  'use strict';
  const K = window.KFDSIM, T = window.TEACH; if (!K || !K.TL || !T) return;
  const TL = K.TL, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const F15 = { rvi: 1, infpost: 1, post: 1 };
  const STATE = { peds: { rhythm: 'st', hr: 118, age: 'child' }, tca: { rhythm: 'st', hr: 118 }, hyperk: { rhythm: 'nsr', hr: 64 }, longqt: { rhythm: 'sb', hr: 58 } };

  const st = document.createElement('style');
  st.textContent = `
#ecgStudy{position:fixed;inset:0;z-index:45;background:#eef1f3;color:#111;overflow-y:auto;-webkit-overflow-scrolling:touch}
#ecgStudy .esh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:max(10px,env(safe-area-inset-top)) 14px 10px;background:#0c1114;color:#fff;border-bottom:1px solid #2a343b}
#ecgStudy .esh h2{margin:0;font-size:19px}#ecgStudy .esh .sp{flex:1}#ecgStudy .esh button{min-height:44px;padding:0 14px;font-weight:800}
#ecgStudy .esh .pr{background:#0a3f8f;border-color:#3d8bff}
#ecgStudy .esh select{min-height:44px;border-radius:10px;padding:0 10px;font:inherit;background:#0b1013;color:#fff;border:1px solid #2a343b}
#ecgStudy .esi{max-width:1100px;margin:14px auto;padding:0 12px}
#ecgStudy .intro{background:#fff;border-radius:12px;padding:14px 16px;margin-bottom:14px;line-height:1.45}
#ecgStudy .intro h1{font-size:22px;margin:0 0 6px}
#ecgStudy .toc{columns:2;font-size:14px;margin:8px 0 0}#ecgStudy .toc a{color:#0a4fb5;text-decoration:none}
#ecgStudy .ent{background:#fff;border-radius:12px;padding:14px 16px;margin-bottom:16px}
#ecgStudy .ent h2{margin:0 0 8px;font-size:21px}#ecgStudy .ent .n{color:#777;font-weight:600;margin-right:6px}
#ecgStudy .ent img{width:100%;height:auto;display:block;border:1px solid #ddd}
#ecgStudy .ent .tx{display:grid;grid-template-columns:1fr 1fr;gap:6px 22px;margin-top:10px;font-size:14.5px;line-height:1.4}
#ecgStudy .ent .tx h3{font-size:15px;margin:6px 0 4px;color:#0a4fb5}
#ecgStudy .ent ol,#ecgStudy .ent ul{margin:4px 0;padding-left:0;list-style:none}
#ecgStudy .ent li{margin:5px 0;display:flex;gap:8px}
#ecgStudy .ent .num{flex:none;width:1.6em;height:1.6em;border-radius:50%;background:#e00000;color:#fff;font-weight:800;display:grid;place-items:center;font-size:.85em}
#ecgStudy .ent .dot2{flex:none;width:.5em;height:.5em;border-radius:50%;background:#0a4fb5;margin-top:.55em}
#ecgStudy .ent .lds{font-weight:800}#ecgStudy .ent .ref{font-size:12.5px;color:#555;margin-top:8px}
#ecgStudy .ent.quiz .ans{display:none}
#ecgStudy .ent.quiz .qn{display:block;font-size:14px;color:#555;margin-top:8px}
#ecgStudy .qn,#ecgStudy .qt{display:none}
#ecgStudy .ent.quiz .qt{display:inline}
#ecgStudy .busy{padding:30px;text-align:center;font-size:16px}
@media (max-width:760px){#ecgStudy .ent .tx{grid-template-columns:1fr}#ecgStudy .toc{columns:1}}
@media print{
  @page{size:landscape;margin:10mm}
  body.studyOpen>*:not(#ecgStudy){display:none!important}
  body.studyOpen{background:#fff!important}
  #ecgStudy{position:static;overflow:visible;background:#fff}
  #ecgStudy .esh{display:none}
  #ecgStudy .esi{max-width:none;margin:0;padding:0}
  #ecgStudy .intro,#ecgStudy .ent{border-radius:0;padding:0;margin:0}
  #ecgStudy .ent{break-before:page;page-break-before:always;break-inside:avoid}
  #ecgStudy .ent .tx{font-size:10.5px;gap:0 18px;margin-top:4px}#ecgStudy .ent h2{font-size:15px;margin:0 0 4px}#ecgStudy .ent .tx h3{font-size:11.5px;margin:3px 0 2px}#ecgStudy .ent li{margin:2px 0}#ecgStudy .ent .ref{margin-top:3px;font-size:10px}
  #ecgStudy .ent img{max-height:104mm;width:auto;max-width:100%;margin:0 auto}
}`;
  document.head.appendChild(st);

  const sec = document.createElement('section'); sec.id = 'ecgStudy'; sec.className = 'hide';
  sec.innerHTML = `<div class="esh"><h2>12-lead study guide</h2><span class="sp"></span>
    <select id="esMode"><option value="ans">With answers</option><option value="quiz">Quiz (tracings only)</option></select>
    <button class="pr" id="esPrint">Print / Save as PDF</button><button id="esClose">Close</button></div>
    <div class="esi" id="esBody"><div class="busy">Building tracings…</div></div>`;
  document.body.appendChild(sec);

  // home-screen card
  const roles = document.querySelector('#home .roles');
  if (roles) { const d = document.createElement('div'); d.className = 'role'; d.innerHTML = `<h2>12-lead study guide</h2><p>All ${Object.keys(T.patterns).length} teaching ECGs with the findings circled and what to identify, interpret and treat under KFD protocol. Print it or save it as a PDF.</p><div class="row"><button class="go" id="goStudy">Open study guide</button></div>`; roles.appendChild(d); }

  let built = false;
  function build() {
    const keys = Object.keys(T.patterns); const body = $('esBody');
    body.innerHTML = `<div class="intro"><h1>KFD 12-lead study guide</h1><div>Each tracing is a simulated 12-lead (15-lead where right-sided or posterior leads matter) from the KFD Sim Monitor. Red circles mark the findings; the numbers match the Identify list. Treatment follows the 2026 KFD EMS Treatment Protocols (page numbers shown). For study only — not a clinical reference.</div><ol class="toc">${keys.map((k, i) => `<li><a href="#es_${k}">${esc(T.patterns[k].title)}</a></li>`).join('')}</ol></div>`;
    const saved = { s: TL.s, fifteen: TL.fifteen, teach: TL.teach, want15: TL.want15 };
    const tlWasHidden = $('tl').classList.contains('hide');
    let i = 0;
    const step = () => {
      const k = keys[i]; const tp = T.patterns[k];
      TL.s = Object.assign({ rhythm: 'nsr', hr: 76, pattern: k, age: 'adult' }, STATE[k] || {}, { pattern: k });
      TL.fifteen = !!F15[k]; TL.want15 = TL.fifteen; TL.teach = true;
      try { TL.render(); } catch (e) { console.error(e); }
      const img = $('c12').toDataURL('image/jpeg', 0.75);
      const html = $('tlPanel').innerHTML;
      const div = document.createElement('div'); div.className = 'ent'; div.id = 'es_' + k;
      // split the panel into answer columns: Identify | Interpret + Treat
      const tmp = document.createElement('div'); tmp.innerHTML = html; const h2 = tmp.querySelector('h2'); if (h2) h2.remove();
      tmp.querySelectorAll('.lp15n').forEach(n => n.remove());
      const hs = Array.from(tmp.children); const cut = hs.findIndex(e => e.tagName === 'H3' && /Interpret/.test(e.textContent));
      const left = document.createElement('div'), right = document.createElement('div');
      hs.forEach((e, j) => (cut >= 0 && j >= cut ? right : left).appendChild(e));
      div.innerHTML = `<h2><span class="n">${i + 1}.</span><span class="ans">${esc(tp.title)}</span><span class="qt">Unknown ECG</span></h2><img alt="${esc(tp.title)} ${TL.fifteen ? '15' : '12'}-lead" src="${img}"><div class="tx ans"><div>${left.innerHTML}</div><div>${right.innerHTML}</div></div><div class="qn">Identify the findings, interpret, and name the KFD treatment. Answer: #${i + 1} in the answer version.</div>`;
      body.appendChild(div);
      i++;
      if (i < keys.length) setTimeout(step, 0);
      else {
        Object.assign(TL, saved); if (tlWasHidden) $('tl').classList.add('hide');
        if (saved.s) { try { TL.render(); } catch (e) { } }
        built = true; applyMode();
      }
    };
    setTimeout(step, 30);
  }
  function applyMode() { const q = $('esMode').value === 'quiz'; sec.querySelectorAll('.ent').forEach(e => e.classList.toggle('quiz', q)); }
  function open() { sec.classList.remove('hide'); document.body.classList.add('studyOpen'); if (!built) build(); }
  function close() { sec.classList.add('hide'); document.body.classList.remove('studyOpen'); }
  $('esMode').addEventListener('change', applyMode);
  $('esPrint').addEventListener('click', () => { if (!built) return; window.print(); });
  $('esClose').addEventListener('click', close);
  $('goStudy') && $('goStudy').addEventListener('click', open);
  if (location.hash === '#study') setTimeout(open, 0);
  window.KFDStudy = { open, close };
})();
