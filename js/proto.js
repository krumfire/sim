/* KFD Sim Monitor — protocol page links.
   Turns protocol page references (p45, p.45, p40–41) anywhere in the app into links. Tapping one opens a window
   showing that page of the 2026 KFD EMS Treatment Protocols (bundled page images, the same pages as
   krumfire.github.io/protocols), with Prev/Next and a link to open the full protocols app. */
(function () {
  'use strict';
  const TOTAL = 186, SITE = 'https://krumfire.github.io/protocols/';
  const TITLES = self.KFD_PROTO_TITLES || {};
  const pad = n => String(n).padStart(3, '0');
  const url = n => SITE + '#read=' + n;
  const $ = id => document.getElementById(id);

  const st = document.createElement('style');
  st.textContent = `
a.proto{color:#6fb1ff;text-decoration:underline;text-underline-offset:2px;cursor:pointer;white-space:nowrap}
a.proto:hover{color:#a9d0ff}
@media print{a.proto{color:inherit;text-decoration:none}}
#protoPop{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom))}
#protoPop.hide{display:none}
#protoPop .pp{background:#0c1114;color:#fff;border:1px solid #3d8bff;border-radius:14px;width:min(860px,100%);height:min(96vh,1200px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.7)}
#protoPop .ph{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #26323a}
#protoPop .ph .t{flex:1;min-width:0}#protoPop .ph b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#protoPop .ph span{color:#9fb0ba;font-size:13px}
#protoPop .pb{flex:1;overflow:auto;background:#fff;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y pinch-zoom}
#protoPop .pb img{display:block;width:100%;height:auto;margin:0 auto}
#protoPop.zoom .pb img{width:170%;max-width:none}
#protoPop .pb .miss{color:#222;padding:30px;font-size:15px;line-height:1.5;text-align:center}
#protoPop .pf{display:flex;gap:8px;flex-wrap:wrap;padding:10px 12px;border-top:1px solid #26323a;align-items:center}
#protoPop .pf button,#protoPop .pf a{min-height:44px;padding:0 14px;font-weight:800;display:inline-flex;align-items:center;border-radius:10px}
#protoPop .pf a{background:#0a3f8f;border:1px solid #3d8bff;color:#fff;text-decoration:none;margin-left:auto}
#protoPop .pf .pg{color:#9fb0ba;font-size:14px;font-variant-numeric:tabular-nums}`;
  document.head.appendChild(st);

  const pop = document.createElement('div'); pop.id = 'protoPop'; pop.className = 'hide';
  pop.innerHTML = `<div class="pp" role="dialog" aria-modal="true" aria-labelledby="ppT">
    <div class="ph"><div class="t"><b id="ppT">KFD Protocols</b><span id="ppS"></span></div><button id="ppClose">Close</button></div>
    <div class="pb" id="ppB"></div>
    <div class="pf"><button id="ppPrev" aria-label="Previous page">‹ Prev</button><span class="pg" id="ppN"></span><button id="ppNext" aria-label="Next page">Next ›</button><button id="ppZoom" aria-pressed="false">Zoom</button><a id="ppOpen" href="${SITE}" target="_blank" rel="noopener">Open in KFD Protocols</a></div></div>`;
  document.body.appendChild(pop);
  let cur = 1;

  function show(n) {
    cur = Math.min(TOTAL, Math.max(1, n | 0));
    const t = TITLES[cur] || 'KFD EMS Treatment Protocols';
    $('ppT').textContent = t; $('ppS').textContent = 'Page ' + cur + ' · 2026 KFD EMS Treatment Protocols';
    $('ppN').textContent = cur + ' / ' + TOTAL; $('ppOpen').href = url(cur);
    $('ppPrev').disabled = cur <= 1; $('ppNext').disabled = cur >= TOTAL;
    const b = $('ppB'); b.innerHTML = ''; b.scrollTop = 0;
    const img = new Image(); img.alt = 'KFD protocol page ' + cur + ': ' + t; img.decoding = 'async';
    let tried = 0;
    img.onerror = () => {
      if (tried++ === 0) { img.src = SITE + 'images/p-' + pad(cur) + '.jpg'; return; }
      b.innerHTML = `<div class="miss">This page couldn't be loaded here.<br><a href="${url(cur)}" target="_blank" rel="noopener" style="color:#0a4fb5;font-weight:800">Open page ${cur} in KFD Protocols</a></div>`;
    };
    img.src = 'protocols/p-' + pad(cur) + '.jpg';
    b.appendChild(img);
  }
  function open(n) { pop.classList.remove('hide'); pop.classList.remove('zoom'); $('ppZoom').setAttribute('aria-pressed', 'false'); show(n); setTimeout(() => $('ppClose').focus(), 0); }
  function close() { pop.classList.add('hide'); }
  $('ppClose').addEventListener('click', close);
  $('ppPrev').addEventListener('click', () => show(cur - 1));
  $('ppNext').addEventListener('click', () => show(cur + 1));
  $('ppZoom').addEventListener('click', () => { const z = pop.classList.toggle('zoom'); $('ppZoom').setAttribute('aria-pressed', String(z)); });
  pop.addEventListener('click', e => { if (e.target === pop) close(); });
  document.addEventListener('keydown', e => {
    if (pop.classList.contains('hide')) return;
    if (e.key === 'Escape') { close(); e.stopPropagation(); } else if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
  }, true);
  // a tap on any protocol link opens the window (capture, so other handlers don't swallow it)
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.proto'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); open(+a.dataset.p);
  }, true);

  // ---- turn page references into links ----
  const RE = /\bp\.?\s?(\d{1,3})(?:\s?[–-]\s?(\d{1,3}))?\b/g;
  const SKIP = 'a,button,input,textarea,select,script,style,svg,canvas,code,[data-noproto],#protoPop,#mon,#stu .stat';
  function linkText(node) {
    const s = node.nodeValue; if (!s || s.indexOf('p') < 0) return;
    RE.lastIndex = 0; if (!RE.test(s)) return; RE.lastIndex = 0;
    const el = node.parentElement; if (!el || el.closest(SKIP)) return;
    const frag = document.createDocumentFragment(); let last = 0, m, hit = false;
    while ((m = RE.exec(s))) {
      const a1 = +m[1], a2 = m[2] ? +m[2] : null;
      if (a1 < 1 || a1 > TOTAL || (a2 != null && (a2 < a1 || a2 > TOTAL))) continue;
      hit = true;
      frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const a = document.createElement('a'); a.className = 'proto'; a.href = url(a1); a.dataset.p = a1; a.target = '_blank'; a.rel = 'noopener';
      a.title = 'Open protocol page ' + a1 + (TITLES[a1] ? ': ' + TITLES[a1] : '');
      a.textContent = m[0]; frag.appendChild(a); last = m.index + m[0].length;
    }
    if (!hit) return;
    frag.appendChild(document.createTextNode(s.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { linkText(root); return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = []; let n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(linkText);
  }
  let queued = new Set(), timer = 0;
  const flush = () => { timer = 0; const q = [...queued]; queued = new Set(); q.forEach(n => { if (n.isConnected) scan(n); }); };
  new MutationObserver(ms => {
    ms.forEach(m => { if (m.type === 'characterData') queued.add(m.target); else m.addedNodes.forEach(n => queued.add(n)); });
    if (!timer) timer = setTimeout(flush, 60);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  scan(document.body);
  window.KFDProto = { open, close, url, scan };
})();
