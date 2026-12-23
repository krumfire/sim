/* KFD Sim Monitor — app shell: link, monitor, 12-lead, instructor, scenario bank */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SC = (window.SC || []);
  const CATS = window.SC_CATS || {};
  const LS = { get(k, d) { try { const v = localStorage.getItem('kfdsim.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('kfdsim.' + k, JSON.stringify(v)); } catch (e) { } } };
  const pad2 = n => String(n).padStart(2, '0');
  const mmss = s => { s = Math.max(0, Math.floor(s)); return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60); };

  // ---------------- default patient ----------------
  const DEF = { rhythm: 'nsr', hr: 78, spo2: 98, rr: 14, etco2: 38, sbp: 128, dbp: 78, pattern: 'normal', cap: '', cpr: 0, leadsOff: 0, spo2Off: 0, co2Off: 0, capTh: 60, pacePerf: 1, arate: 78, ratio: 3, label: '', scen: '', cvp: 8, icp: 10, tF: 98.6 };
  const NUM = ['hr', 'spo2', 'rr', 'etco2', 'sbp', 'dbp'];
  // patient age in months from a scenario's patient line ("54 M", "9-month-old F", "~2-week-old infant")
  function ptAgeMo(pt) {
    pt = String(pt || ''); let m;
    if ((m = pt.match(/(\d+(?:\.\d+)?)-month-old/))) return +m[1];
    if ((m = pt.match(/(\d+(?:\.\d+)?)-week-old/))) return Math.round(+m[1] / 4.35 * 10) / 10;
    if ((m = pt.match(/(\d+(?:\.\d+)?)-year-old/))) return +m[1] * 12;
    if ((m = pt.match(/^\s*(\d+)\s*[MF]\b/))) return +m[1] * 12;
    return null;
  }
  // dose check text for a weight-based drug event
  function doseTxt(m) {
    if (!m || !m.dc) return '';
    const w = m.ageMo != null && !m.wt ? ` for age ${m.ageMo < 24 ? Math.round(m.ageMo) + ' mo' : Math.floor(m.ageMo / 12) + ' y'}${m.ageGiven ? ' (age entered by crew)' : ''}` : m.wt ? ` for ${m.wt} kg${m.wtGiven ? ' (weight entered by crew)' : ''}` : '';
    if (m.skipped) return ` — dose not calculated${m.correct != null ? ` (correct ${m.correct} ${m.unit}${w})` : ''}`;
    return ` — ${m.dose} ${m.unit}${w} ` + (m.ok === true ? (m.upto ? '✓ within protocol' : '✓ correct') : m.ok === false ? (m.upto ? `✗ over the limit: up to ${m.correct} ${m.unit} (${m.how})` : `✗ correct dose ${m.correct} ${m.unit} (${m.how})`) : '');
  }
  window.KFD_doseTxt = doseTxt;
  function fromTuple(tp, sc) {
    const o = tp[8] || {}; const bp = String(tp[6] || '0/0').split('/');
    return Object.assign({}, DEF, {
      label: tp[0], rhythm: tp[1], hr: +tp[2] || 0, spo2: +tp[3] || 0, rr: +tp[4] || 0, etco2: +tp[5] || 0, sbp: +bp[0] || 0, dbp: +bp[1] || 0,
      pattern: o.pat || (sc && sc.age !== 'adult' ? 'peds' : 'normal'), cap: o.cap || '', cpr: o.cpr ? 1 : 0, capTh: o.capTh == null ? 60 : o.capTh, pacePerf: o.pp === 0 ? 0 : 1,
      arate: o.arate || 78, ratio: o.ratio || 3, co2Off: o.co2Off ? 1 : 0, spo2Off: o.spo2Off ? 1 : 0, leadsOff: 0, wide: o.wide ? 1 : 0, noRead: o.noRead ? 1 : 0,
      scen: sc ? sc.id + ' · ' + sc.t : '', age: sc ? sc.age : 'adult', tF: o.tF || 98.6,
      wt: sc ? (+(String(sc.pt || '').match(/~?\s*(\d+(?:\.\d+)?)\s*kg/) || [])[1] || sc.wt || 0) : 0,
      ageMo: sc ? ptAgeMo(sc.pt) : null
    });
  }

  // ---------------- link ----------------
  const Link = {
    role: null, code: null, peer: null, conns: [], bc: null, onMsg: null, onStatus: null, solo: false,
    status(s, detail) { this.state = s; this.onStatus && this.onStatus(s, detail); },
    send(m) {
      if (this.solo) { setTimeout(() => this.local && this.local(m), 0); return; }
      const str = JSON.stringify(m);
      this.conns.forEach(c => { try { if (c.open) c.send(str); } catch (e) { } });
      try { this.bc && this.bc.postMessage(str); } catch (e) { }
    },
    recv(raw) { let m; try { m = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return; } if (this.state !== 'on') this.status('on'); this.onMsg && this.onMsg(m); },
    openBC(code) { try { this.bc = new BroadcastChannel('kfdsim-' + code); this.bc.onmessage = e => this.recv(e.data); } catch (e) { } },
    startMonitor(code) {
      this.role = 'mon'; this.code = code; this.openBC(code); this.status('wait');
      if (!window.Peer) { this.status('nopeer'); return; }
      const mk = () => {
        try { this.peer = new Peer('kfdsim-' + code.toLowerCase(), { debug: 0 }); } catch (e) { this.status('nopeer'); return; }
        this.peer.on('open', () => this.status('wait'));
        this.peer.on('connection', c => {
          c.on('open', () => { this.conns = this.conns.filter(x => x.open); this.conns.push(c); this.status('on'); this.onMsg && this.onMsg({ type: 'hello' }); });
          c.on('data', d => this.recv(d));
          c.on('close', () => { this.conns = this.conns.filter(x => x !== c); if (!this.conns.length) this.status('wait'); });
        });
        this.peer.on('disconnected', () => { try { this.peer.reconnect(); } catch (e) { } });
        this.peer.on('error', e => {
          if (e && e.type === 'unavailable-id') { this.status('taken'); return; }
          if (!this.conns.length && this.state !== 'on') this.status('err', e && e.type);
          clearTimeout(this._rt); this._rt = setTimeout(() => { try { if (this.peer.destroyed) mk(); else if (this.peer.disconnected) this.peer.reconnect(); } catch (x) { } }, 5000);
        });
      };
      mk();
    },
    connect(code) {
      this.role = 'ins'; this.code = code; this.openBC(code); this.status('wait');
      this.send({ type: 'hello' });
      if (!window.Peer) { this.status('nopeer'); return; }
      const go = () => {
        if (!this.peer || this.peer.destroyed) this.peer = new Peer({ debug: 0 });
        const doConn = () => {
          const c = this.peer.connect('kfdsim-' + code.toLowerCase(), { reliable: true });
          c.on('open', () => { this.conns = [c]; this.status('on'); this.send({ type: 'hello' }); });
          c.on('data', d => this.recv(d));
          c.on('close', () => { this.conns = []; this.status('wait'); setTimeout(go, 2500); });
        };
        if (this.peer.open) doConn(); else this.peer.on('open', doConn);
        this.peer.on('error', e => { if (this.state !== 'on') this.status('err', e && e.type); clearTimeout(this._rt); this._rt = setTimeout(() => { if (this.state === 'on') return; try { if (this.peer.destroyed || e.type !== 'peer-unavailable') { try { this.peer.destroy(); } catch (x) { } this.peer = null; } } catch (x) { } go(); }, 4000); });
      };
      try { go(); } catch (e) { this.status('nopeer'); }
    }
  };

  // ---------------- audio ----------------
  const Snd = {
    ctx: null, on: LS.get('snd', true),
    ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    tone(f, d, v, type) { if (!this.ctx) return; const o = this.ctx.createOscillator(), gn = this.ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f; gn.gain.value = v || 0.06; o.connect(gn); gn.connect(this.ctx.destination); const t = this.ctx.currentTime; gn.gain.setValueAtTime(v || 0.06, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d + 0.02); },
    beep(spo2) { if (!this.on) return; this.tone(400 + Math.max(0, (spo2 || 85) - 80) * 22, 0.09, 0.05, 'triangle'); },
    charge() { if (!this.ctx) return; const o = this.ctx.createOscillator(), gn = this.ctx.createGain(); o.type = 'sawtooth'; gn.gain.value = 0.03; o.connect(gn); gn.connect(this.ctx.destination); const t = this.ctx.currentTime; o.frequency.setValueAtTime(300, t); o.frequency.linearRampToValueAtTime(1200, t + 3); o.start(t); o.stop(t + 3); this._c = o; },
    ready() { this.tone(1000, 0.25, 0.05, 'square'); },
    shock() { this.tone(120, 0.35, 0.12, 'square'); }
  };

  // ---------------- routing ----------------
  const sections = ['home', 'mon', 'ins', 'bank', 'tl'];
  function show(id) { sections.forEach(s => $(s).classList.toggle('hide', s !== id)); }

  // ================= MONITOR =================
  const M = {
    p: Object.assign({}, DEF), target: null, ramp: null, sch: null, t0: 0, lastT: 0,
    dev: { energy: 360, charged: false, charging: false, sync: false, pace: { on: false, rate: 80, ma: 0 }, auto: false, lead: 'II' },
    nibp: null, nibpBusy: false, startedAt: Date.now(), ch: {}, beatsSeen: 0, shockArt: 0, ovl: '', running: false,
    init(solo) {
      show('mon'); Snd.ensure();
      if (!this.sch) this.sch = new ECG.Scheduler(() => this.live());
      this.bind(); this.resize(); this.running = true; this.t0 = performance.now() / 1000; this.lastT = 0;
      window.addEventListener('resize', () => this.resize());
      requestAnimationFrame(() => this.frame());
      setInterval(() => this.tick1s(), 1000);
      if (solo) { $('fab').classList.remove('hide'); $('roomBig').textContent = 'SOLO'; $('mDot').className = 'dot on'; }
    },
    live() { const s = this.p; s.pace = this.dev.pace; return s; },
    resize() {
      Array.from(document.querySelectorAll('#waves canvas.wch')).map(c => c.id).forEach(id => {
        const c = $(id), r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
        c.width = Math.max(10, Math.round(r.width * d)); c.height = Math.max(10, Math.round(r.height * d));
        const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
        this.ch[id] = { c, x, d, last: null, lastX: 0 };
      });
    },
    apply(p, ramp) {
      p = Object.assign({}, DEF, p);
      const prevR = this.p.rhythm;
      if (ramp > 0) {
        this.ramp = { from: {}, to: {}, t0: performance.now() / 1000, dur: ramp };
        NUM.forEach(k => { this.ramp.from[k] = this.p[k]; this.ramp.to[k] = p[k]; });
        if (prevR !== p.rhythm || !this.p.hr) this.ramp.from.hr = p.hr; // rhythm change: rate jumps
        const keep = {}; NUM.forEach(k => keep[k] = this.p[k]);
        this.p = Object.assign({}, p, keep);
      } else { this.ramp = null; this.p = p; }
      if (prevR !== p.rhythm && this.sch) { this.sch.nextV = Math.min(this.sch.nextV, this.sch.t + 0.15); }
      $('mScen').textContent = p.scen ? '  ' + p.scen : '';
      if (p.age && p.age !== 'adult' && this.dev.energy === 360) { this.dev.energy = 0; this.updDev(); }
      this.sendDev();
    },
    stepRamp(now) {
      const r = this.ramp; if (!r) return;
      const f = Math.min(1, (now - r.t0) / r.dur);
      NUM.forEach(k => this.p[k] = Math.round(r.from[k] + (r.to[k] - r.from[k]) * f));
      if (f >= 1) this.ramp = null;
    },
    frame() {
      if (!this.running) return;
      const now = performance.now() / 1000, t = now - this.t0;
      this.stepRamp(now);
      const s = this.live();
      this.sch.advance(t + 0.05);
      const vb = this.sch.beats.filter(b => b.v && b.k !== 'p' && b.k !== 'spike');
      if (vb.length) {
        const lb = vb[vb.length - 1];
        if (lb.t0 <= t && lb !== this._lb) { this._lb = lb; if (!s.leadsOff && !s.cpr && lb.k !== 'agonal') { Snd.beep(ECG.perfusing(s) ? s.spo2 : 0); this._sm = t; } }
      }
      const shockFn = (lead) => (tt) => { if (tt < this.shockArt) return (tt < this.shockArt - 0.5 ? 2.5 * Math.sin(tt * 90) : 0); return ECG.ecgSample(this.sch, lead, tt, s); };
      const perfS = ECG.perfusing(s) ? s : Object.assign({}, s, { sbp: 0 });
      (this.slots || [{ id: 'cEcg', kind: 'ecg' }, { id: 'cSp', kind: 'pleth' }, { id: 'cCo', kind: 'co2' }]).forEach(sl => {
        if (sl.kind === 'ecg') this.draw(sl.id, t, 6, shockFn(sl.lead || this.dev.lead), 'var(--ecg)', '#3dff6e', -1.6, 2.2);
        else if (sl.kind === 'pleth') this.draw(sl.id, t, 6, (tt) => ECG.plethSample(this.sch, tt, perfS), '#38d6ff', '#38d6ff', -0.1, 1.5);
        else if (sl.kind === 'co2') this.draw(sl.id, t, 12, (tt) => ECG.co2Sample(this.sch, tt, s), '#ffd23d', '#ffd23d', 0, 60);
        else if (sl.kind === 'resp') this.draw(sl.id, t, 12, (tt) => ECG.respSample(this.sch, tt, s), '', '#ff69b4', -0.35, 1.35);
        else if (sl.kind === 'art') this.draw(sl.id, t, 6, sl.on ? (tt) => ECG.artSample(this.sch, tt, perfS.sbp ? s : Object.assign({}, s, { sbp: 0 })) : () => null, '', '#ff4d4d', 0, sl.hi || 160);
        else if (sl.kind === 'cvp') this.draw(sl.id, t, 6, sl.on ? (tt) => ECG.cvpSample(this.sch, tt, s) : () => null, '', '#5ab0ff', 0, sl.hi || 20);
        else if (sl.kind === 'icp') this.draw(sl.id, t, 6, sl.on ? (tt) => ECG.icpSample(this.sch, tt, s) : () => null, '', '#d98cff', 0, sl.hi || 30);
      });
      if (this.onFrame) this.onFrame(t, s);
      this.numerics(s);
      requestAnimationFrame(() => this.frame());
    },
    draw(id, t, win, fn, _c, color, lo, hi) {
      const C = this.ch[id]; if (!C) return; const { c, x, d } = C; const W = c.width, H = c.height;
      if (id === 'cCo') hi = Math.max(50, (this.p.etco2 || 0) * 1.25);
      const fs = 120; const start = C.lastT == null ? t - 0.05 : C.lastT; const n = Math.min(400, Math.max(0, Math.floor((t - start) * fs)));
      if (n <= 0) return;
      x.lineWidth = 2.2 * d; x.strokeStyle = color; x.lineJoin = 'round';
      for (let i = 1; i <= n; i++) {
        const tt = start + i / fs; const px = ((tt % win) / win) * W;
        const eraseW = 14 * d; x.fillStyle = '#000'; x.fillRect(px, 0, eraseW, H);
        if (px + eraseW > W) x.fillRect(0, 0, px + eraseW - W, H);
        let v = fn(tt);
        if (v == null) { if (id === 'cEcg' && Math.floor(tt * 2) % 2 === 0 && i === n) { } C.last = null; continue; }
        const y = H - 6 * d - ((v - lo) / (hi - lo)) * (H - 22 * d);
        if (C.last && px > C.last[0]) { x.beginPath(); x.moveTo(C.last[0], C.last[1]); x.lineTo(px, y); x.stroke(); }
        C.last = [px, y];
      }
      // sync markers
      if (id === 'cEcg' && this.dev.sync && this._lb && Math.abs(this._lb.t0 + 0.2 - t) < 0.03) { const px = (((this._lb.t0 + 0.2) % win) / win) * W; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(px - 6 * d, 4 * d); x.lineTo(px + 6 * d, 4 * d); x.lineTo(px, 14 * d); x.fill(); }
      if (id === 'cEcg' && this.p.leadsOff) { x.fillStyle = '#000'; x.fillRect(W * 0.3, H * 0.4, W * 0.4, 40 * d); x.fillStyle = '#ff3b3b'; x.font = `${18 * d}px system-ui`; x.fillText('LEADS OFF', W * 0.42, H * 0.4 + 26 * d); }
      C.lastT = start + n / fs;
    },
    numerics(s) {
      const hr = ECG.hrFrom(this.sch, s);
      $('vHR').textContent = hr == null ? '---' : hr;
      $('sHR').textContent = s.cpr ? 'CPR artifact' : (s.leadsOff ? 'Leads off' : '');
      const perf = ECG.perfusing(s);
      $('vSp').textContent = (!s.spo2Off && perf && !s.cpr) ? Math.round(s.spo2) : '---';
      $('sSp').textContent = s.spo2Off ? 'No sensor' : (!perf ? 'No pulse found' : '');
      $('vCo').textContent = s.co2Off ? '---' : ((s.rr > 0 || s.cpr) ? Math.round(s.etco2) : 0);
      $('sCo').textContent = s.co2Off ? 'No CO2 line' : 'RR ' + (s.rr ? Math.round(s.rr) : '---');
      if (this.dev.pace.on) $('mPace').textContent = `PACING ${this.dev.pace.rate} ppm ${this.dev.pace.ma} mA`; else $('mPace').textContent = '';
      $('mClock').textContent = mmss((Date.now() - this.startedAt) / 1000);
    },
    tick1s() {
      if (this.dev.auto && !this.nibpBusy) { this._autoN = (this._autoN || 0) + 1; if (this._autoN >= (this.dev.autoInt || 300)) { this._autoN = 0; this.doNibp(true); } }
      if (this.nibp) $('sBp').textContent = (this.nibp.map ? 'MAP ' + this.nibp.map + '  ' : '') + mmss((Date.now() - this.nibp.at) / 1000) + ' ago';
    },
    doNibp(auto) {
      if (this.nibpBusy) return; this.nibpBusy = true; $('vBp').textContent = '...'; $('sBp').textContent = 'Inflating';
      Link.send({ type: 'event', ev: 'nibp', auto: !!auto });
      setTimeout(() => {
        const s = this.live(); const perf = ECG.perfusing(s) && !s.cpr;
        this.nibpBusy = false;
        if (!perf || s.sbp < 30) { $('vBp').textContent = '---/---'; this.nibp = { at: Date.now() }; $('sBp').textContent = 'Unable to measure'; return; }
        const sy = Math.round(s.sbp + (Math.random() * 6 - 3)), di = Math.round(s.dbp + (Math.random() * 4 - 2));
        this.nibp = { sys: sy, dia: di, map: Math.round(di + (sy - di) / 3), at: Date.now() };
        $('vBp').textContent = sy + '/' + di;
      }, 9000);
    },
    updDev() {
      const d = this.dev;
      $('vJ').textContent = d.energy ? d.energy + ' J' : 'Set J';
      $('vRate').textContent = d.pace.rate + ' ppm'; $('vMa').textContent = d.pace.ma + ' mA';
      $('bSync').classList.toggle('on', d.sync); $('bPace').classList.toggle('on', d.pace.on); $('bAuto').classList.toggle('on', d.auto && (d.autoInt || 300) === 300); $('bAuto10').classList.toggle('on', d.auto && d.autoInt === 600); $('bSnd').classList.toggle('on', Snd.on);
      $('bShock').classList.toggle('ready', d.charged); $('leadLab').textContent = d.lead;
    },
    sendDev() { Link.send({ type: 'dev', dev: this.dev, label: this.p.label }); },
    event(ev, extra) { Link.send(Object.assign({ type: 'event', ev, rhythm: this.p.rhythm, label: this.p.label, hr: this.p.hr, pattern: this.p.pattern }, extra || {})); },
    is35() { return $('mon').classList.contains('touch'); },
    energySteps() { return this.p.age && this.p.age !== 'adult' ? (this.is35() ? [1, 2] : [2]).concat([4, 5, 7, 10, 15, 20, 30, 50, 70, 85, 100, 120, 150, 200]) : [100, 120, 150, 200, 300, 360]; },
    bind() {
      if (this._b) return; this._b = 1; const d = this.dev; const B = (id, f) => $(id).addEventListener('click', () => { Snd.ensure(); f(); this.updDev(); this.sendDev(); });
      B('bEp', () => { const st = this.energySteps(); const i = st.findIndex(v => v > d.energy); d.energy = i < 0 ? st[st.length - 1] : st[i]; d.charged = false; });
      B('bEm', () => { const st = this.energySteps(); const r = st.filter(v => v < d.energy); d.energy = r.length ? r[r.length - 1] : st[0]; d.charged = false; });
      B('bCharge', () => { if (!d.energy) d.energy = this.energySteps()[0]; if (d.charging) return; d.charging = true; d.charged = false; Snd.charge(); this.banner('Charging ' + d.energy + ' J'); setTimeout(() => { d.charging = false; d.charged = true; Snd.ready(); this.banner(d.energy + ' J available — press SHOCK'); this.updDev(); this.sendDev(); }, 3000); });
      B('bShock', () => {
        if (!d.charged) { this.banner('Charge first'); return; }
        const fire = () => { d.charged = false; Snd.shock(); this.shockArt = (performance.now() / 1000 - this.t0) + 0.7; this.event('shock', { energy: d.energy, sync: d.sync }); this.banner((d.sync ? 'Synchronized ' : '') + 'Shock delivered ' + d.energy + ' J'); this.updDev(); this.sendDev(); };
        if (d.sync) { const s = this.live(); if (ECG.PULSELESS_ONLY[s.rhythm] || s.rhythm === 'vf') { this.banner('Sync: no R wave detected — hold SHOCK'); return; } setTimeout(fire, 300); } else fire();
      });
      B('bSync', () => { d.sync = !d.sync; this.event('sync', { on: d.sync }); });
      B('bDis', () => { d.charged = false; d.charging = false; this.banner('Energy removed'); });
      B('bPace', () => { d.pace.on = !d.pace.on; if (d.pace.on && this.p.age && this.p.age !== 'adult' && d.pace.rate === 80) d.pace.rate = 100; this.event('pace', { on: d.pace.on, rate: d.pace.rate, ma: d.pace.ma }); });
      B('bRp', () => { d.pace.rate = Math.min(180, d.pace.rate + 5); this.event('pace', { on: d.pace.on, rate: d.pace.rate, ma: d.pace.ma }); });
      B('bRm', () => { d.pace.rate = Math.max(40, d.pace.rate - 5); this.event('pace', { on: d.pace.on, rate: d.pace.rate, ma: d.pace.ma }); });
      B('bMp', () => { d.pace.ma = Math.min(200, d.pace.ma + 10); this.event('pace', { on: d.pace.on, rate: d.pace.rate, ma: d.pace.ma }); });
      B('bMm', () => { d.pace.ma = Math.max(0, d.pace.ma - 10); this.event('pace', { on: d.pace.on, rate: d.pace.rate, ma: d.pace.ma }); });
      B('bNibp', () => this.doNibp(false));
      B('bAuto', () => { d.auto = !(d.auto && (d.autoInt || 300) === 300); d.autoInt = 300; this._autoN = 0; if (d.auto) this.doNibp(true); });
      B('bAuto10', () => { d.auto = !(d.auto && d.autoInt === 600); d.autoInt = 600; this._autoN = 0; if (d.auto) this.doNibp(true); });
      B('bLead', () => { const L = ['II', 'I', 'III', 'aVF', 'aVL', 'V1', 'V5']; d.lead = L[(L.indexOf(d.lead) + 1) % L.length]; Object.values(this.ch).forEach(c => c.last = null); });
      B('bSnd', () => { Snd.on = !Snd.on; LS.set('snd', Snd.on); });
      B('b12', () => this.acquire12(false));
      B('b15', () => this.acquire12(true));
      $('mMenu').addEventListener('click', () => { $('codeCard').classList.remove('hide'); });
      const setLay = (l) => { $('mon').classList.toggle('touch', l === 'touch'); document.body.classList.toggle('lp15', l !== 'touch'); $('layNote').textContent = l === 'touch' ? 'Touchscreen (similar to LIFEPAK 35) features: 5 waveform channels, 12- and 15-lead with ST map, live 12/15-lead view, pressures P1–P3 and temperatures T1–T3, analyze during CPR (AED), energy 1–360 J' : 'Classic (similar to LIFEPAK 15) features: 3 waveform channels, 12-lead only (no 15-lead, live view or ST map), pressures P1–P2 and temperature T1, CPR must pause to analyze, energy 2–360 J'; if (l !== 'touch' && window.KX && KX.setLive) KX.setLive(0); if (this.dev) { const st = this.energySteps(); if (!st.includes(this.dev.energy) && this.dev.energy < st[0]) this.dev.energy = st[0]; } if (window.KX && KX.sendStu) KX.sendStu(); $('layClassic').classList.toggle('on', l !== 'touch'); $('layTouch').classList.toggle('on', l === 'touch'); LS.set('layout', l); requestAnimationFrame(() => this.resize()); };
      $('layClassic').addEventListener('click', () => setLay('classic'));
      $('layTouch').addEventListener('click', () => setLay('touch'));
      setLay(LS.get('layout', 'classic'));
      $('ccClose').addEventListener('click', () => $('codeCard').classList.add('hide'));
      $('ccSolo').addEventListener('click', () => { $('codeCard').classList.add('hide'); Ins.openDrawer(); });
      this.updDev();
    },
    banner(txt) { let b = this._ban; if (!b) { b = this._ban = document.createElement('div'); b.className = 'banner'; $('mon').appendChild(b); } b.textContent = txt; b.style.display = ''; clearTimeout(this._bt); this._bt = setTimeout(() => b.style.display = 'none', 3500); },
    acquire12(f15) {
      if (f15 && !this.is35()) { this.banner('15-lead not available on Classic — acquiring 12-lead'); f15 = false; }
      const s = this.live();
      if (s.leadsOff) { this.banner('Attach 12-lead electrodes'); return; }
      $('acq').firstElementChild.textContent = f15 ? 'Acquiring 15-lead…' : 'Acquiring 12-lead…';
      $('acq').classList.remove('hide'); let n = 10; $('acqT').textContent = 'Hold still · ' + n + ' s';
      const iv = setInterval(() => { n--; $('acqT').textContent = (this.p.cpr ? 'Noisy data — stop CPR · ' : 'Hold still · ') + n + ' s'; if (n <= 0) { clearInterval(iv); $('acq').classList.add('hide'); TL.open(this.live(), !!f15); this.event(f15 ? '15lead' : '12lead', { pattern: this.p.pattern }); } }, 1000);
    },
    overlay(text) { const o = $('ovl'), w = $('waves'); if (w && o.parentElement !== w) w.appendChild(o); if (!text) { o.classList.add('hide'); return; } o.textContent = text; o.classList.remove('hide'); }
  };

  // ================= 12-LEAD PRINTOUT =================
  const TL = {
    s: null, fifteen: false,
    open(s, f15, teach) { this.s = JSON.parse(JSON.stringify(s)); this.want15 = !!f15; this.fifteen = !!f15 && M.is35(); this.teach = !!teach; $('tl').classList.remove('hide'); this.render(); },
    render() {
      const s = this.s, c = $('c12'); const pat = ECG.PATTERNS[s.pattern] || ECG.PATTERNS.normal;
      const cols = this.fifteen ? 5 : 4, seg = this.fifteen ? 2 : 2.5;
      const leads = this.fifteen ? ['I', 'aVR', 'V1', 'V4', 'V4R', 'II', 'aVL', 'V2', 'V5', 'V8', 'III', 'aVF', 'V3', 'V6', 'V9'] : ['I', 'aVR', 'V1', 'V4', 'II', 'aVL', 'V2', 'V5', 'III', 'aVF', 'V3', 'V6'];
      const data = ECG.twelveLead(s, Array.from(new Set(leads.concat(['II'])))); const cells = {};
      const W = 1500, mm = W / 260, H = Math.round(mm * 140); const d = 2;
      c.width = W * d; c.height = H * d; c.style.aspectRatio = W + '/' + H;
      const x = c.getContext('2d'); x.scale(d, d); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      for (let i = 0; i * mm <= W; i++) { x.strokeStyle = i % 5 ? '#f6c9c9' : '#eb9a9a'; x.lineWidth = i % 5 ? 0.5 : 1; x.beginPath(); x.moveTo(i * mm, 0); x.lineTo(i * mm, H); x.stroke(); }
      for (let i = 0; i * mm <= H; i++) { x.strokeStyle = i % 5 ? '#f6c9c9' : '#eb9a9a'; x.lineWidth = i % 5 ? 0.5 : 1; x.beginPath(); x.moveTo(0, i * mm); x.lineTo(W, i * mm); x.stroke(); }
      const colW = seg * 25 * mm, rowH = 30 * mm, x0 = 5 * mm, mv = 10 * mm, fs = 250;
      x.strokeStyle = '#111'; x.lineWidth = 1.3; x.fillStyle = '#111'; x.font = '600 15px system-ui';
      const plot = (arr, sx, sy, len, off) => { x.beginPath(); for (let i = 0; i < len; i++) { const v = arr[off + i]; const px = sx + (i / fs) * 25 * mm, py = sy - v * mv; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); };
      leads.forEach((L, i) => {
        const col = i % cols, row = Math.floor(i / cols); const sx = x0 + col * colW, sy = 18 * mm + row * rowH;
        if (col === 0) { x.beginPath(); x.moveTo(sx - 4 * mm, sy); x.lineTo(sx - 3 * mm, sy); x.lineTo(sx - 3 * mm, sy - mv); x.lineTo(sx - 1 * mm, sy - mv); x.lineTo(sx - 1 * mm, sy); x.lineTo(sx, sy); x.stroke(); }
        if (col) { x.save(); x.lineWidth = 1.6; x.beginPath(); x.moveTo(sx, sy - 4 * mm); x.lineTo(sx, sy + 4 * mm); x.stroke(); x.restore(); }
        plot(data[L], sx, sy, Math.round(seg * fs), col * Math.round(seg * fs)); x.fillText(L, sx + 3, sy - 12 * mm);
        cells[L] = { sx, sy, col };
      });
      const ry = 18 * mm + 3 * rowH; plot(data.II, x0, ry, 10 * fs, 0); x.fillText('II', x0 + 2, ry - 12 * mm);
      x.font = '12px system-ui'; x.fillText('25 mm/s   10 mm/mV   0.05–150 Hz', W - 260, H - 8);
      const hr = s.pace && s.pace.on ? s.pace.rate : s.hr;
      $('tlInfo').textContent = `Vent rate ${hr || '--'} bpm`;
      $('tlRead').textContent = s.noRead ? '' : (pat.read || (s.rhythm && s.rhythm !== 'nsr' ? ECG.RHYTHMS[s.rhythm] : 'Sinus rhythm'));
      $('tlT').textContent = this.fifteen ? '15-Lead ECG (adds V4R, V8, V9)' : '12-Lead ECG';
      if (this.fifteen && !s.noRead) { const ext = { rvi: 'ST elevation V4R — right ventricular involvement', infpost: 'ST elevation V8-V9 — posterior injury', post: 'ST elevation V8-V9 — posterior injury' }[s.pattern]; if (ext) $('tlRead').textContent += ' · ' + ext; }
      $('tl15').textContent = this.fifteen ? 'Show 12-lead' : 'Show 15-lead';
      $('tl').classList.toggle('teach', !!this.teach); $('tlTeach').classList.toggle('on', !!this.teach); $('tlPanel').classList.toggle('hide', !this.teach);
      if (this.teach) this.drawTeach(x, data, cells, { mm, mv, fs, seg });
    },
    drawTeach(x, data, cells, g) {
      const T = window.TEACH || { patterns: {}, rhythms: {} }; const s = this.s;
      const tp = T.patterns[s.pattern] || T.patterns.normal; const rt = T.rhythms[s.rhythm];
      const hr = Math.max(40, Math.min(200, s.hr || 70)); const qt = Math.sqrt(60 / hr) * ((ECG.PATTERNS[s.pattern] || {}).qt || 1);
      const wide = (ECG.PATTERNS[s.pattern] || {}).wide || (ECG.PATTERNS[s.pattern] || {}).lbbb;
      const okK = { n: 1, jn: 1, pre: 1 };
      const marked = [], used = {};
      (tp.marks || []).forEach(mk => {
        mk.leads.forEach(L => {
          const c = cells[L]; if (!c) return;
          const t0c = 0.1 + c.col * g.seg, t1c = t0c + g.seg;
          const u = used[L] || (used[L] = []);
          const fits = (b, lo, len) => okK[b.k] && b.t0 >= t0c + lo && b.t0 + len <= t1c && !u.includes(b);
          const b = (data._beats || []).find(b => fits(b, 0.02, 0.75)) || (data._beats || []).find(b => fits(b, 0, 0.45));
          if (!b) return; u.push(b);
          const pr = b.noP ? 0.04 : (b.pr || 0.16), qrs = wide ? 0.14 : 0.085, j = b.t0 + pr + qrs;
          const at = { st: [j + 0.075, 0.13, 5], t: [j + 0.17 * qt, 0.12, 8], qrs: [b.t0 + pr + qrs * 0.5, 0.085, 12], q: [b.t0 + pr + 0.012, 0.04, 5], pr: [b.t0 + (b.noP ? 0.02 : pr * 0.62), Math.max(0.05, pr * 0.4), 4], delta: [b.t0 + pr - 0.012, 0.06, 6] }[mk.at] || [j, 0.1, 8];
          const tc = at[0], idx = Math.round((tc - 0.1) * g.fs), v = data[L][Math.max(0, Math.min(data[L].length - 1, idx))] || 0;
          const cx = c.sx + (tc - t0c) * 25 * g.mm, cy = c.sy - v * g.mv, rx = at[1] * 25 * g.mm, ry = at[2] * g.mm * 0.5 + 2.5 * g.mm;
          const top = 8 * g.mm, cyc = Math.max(cy, top + ry - 6 * g.mm + 6);
          x.save(); x.strokeStyle = '#e00000'; x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cyc, rx, ry, 0, 0, Math.PI * 2); x.stroke(); x.restore();
          marked.push({ n: mk.n, x: cx + rx * 0.72, y: Math.max(12, cyc - ry * 0.85) });
        });
      });
      marked.forEach(m => { x.save(); x.fillStyle = '#e00000'; x.beginPath(); x.arc(m.x, m.y, 11, 0, Math.PI * 2); x.fill(); x.fillStyle = '#fff'; x.font = '800 14px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(m.n), m.x, m.y + 1); x.restore(); });
      const refs = (tp.ref || []).map(p => 'p.' + p + ((window.SC_PAGES || {})[p] ? ' ' + window.SC_PAGES[p] : '')).join(' · ');
      const rhy = (rt && rt.id && s.rhythm !== 'nsr' && s.rhythm !== 'stemi') ? rt : null;
      $('tlPanel').innerHTML = `<h2>${esc(tp.title)}</h2>
        <h3>Identify</h3><ol>${(tp.marks || []).map(m => `<li><span class="num">${m.n}</span><span><span class="lds">${esc(m.leads.join(', '))}:</span> ${esc(m.what)}</span></li>`).join('') || '<li><span class="dot2"></span><span>No acute ST/T findings to circle.</span></li>'}
        ${rhy ? `<li><span class="dot2"></span><span><span class="lds">Rhythm:</span> ${esc(rhy.id)}</span></li>` : ''}</ol>
        ${!this.fifteen && (tp.marks || []).some(m => m.leads.some(L => ['V4R', 'V8', 'V9'].includes(L))) ? `<p class="lp15n">12-lead only on Classic: to see V4R, move the V4 electrode to the right 5th intercostal space; to see V8–V9, move V5–V6 to the posterior positions, then acquire another 12-lead and write the moved leads on the printout.</p>` : ''}
        <h3>Interpret</h3><p style="margin:4px 0">${esc(tp.interp)}</p>
        <h3>Treat (KFD protocols)</h3><ul>${(tp.treat || []).map(t => `<li><span class="dot2"></span><span>${esc(t)}</span></li>`).join('')}${rhy && rhy.tx ? `<li><span class="dot2"></span><span><b>Rhythm:</b> ${esc(rhy.tx)}</span></li>` : ''}</ul>
        <div class="ref">KFD 2026: ${esc(refs)}</div>`;
    }
  };
  $('tlTeach').addEventListener('click', () => { TL.teach = !TL.teach; TL.render(); });
  $('tl15').addEventListener('click', () => { if (!M.is35()) return; TL.fifteen = !TL.fifteen; TL.render(); if (TL.fifteen) M.event('15lead', {}); });
  $('tlTx').addEventListener('click', () => { M.event('transmit', { pattern: TL.s && TL.s.pattern, f15: TL.fifteen }); M.banner((TL.fifteen ? '15' : '12') + '-lead transmitted'); });
  $('tlClose').addEventListener('click', () => { $('tl').classList.add('hide'); });

  // ================= INSTRUCTOR =================
  const Ins = {
    cur: null, curState: -1, ramp: LS.get('ramp', 10), filt: { cat: '', age: '', q: '' }, live: Object.assign({}, DEF), logs: [], dev: null, drawer: false,
    init(drawer) {
      this.drawer = !!drawer;
      $('ins').classList.toggle('drawer', this.drawer); $('iClose').classList.toggle('hide', !this.drawer); $('iHome').classList.toggle('hide', this.drawer);
      if (!this.drawer) show('ins'); else $('ins').classList.remove('hide');
      if (!this._b) { this.bindTabs(); this._b = 1; this.renderList(); this.renderLive(); }
    },
    openDrawer() { this.init(true); },
    bindTabs() {
      document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => this.tab(b.dataset.t)));
      $('iClose').addEventListener('click', () => $('ins').classList.add('hide'));
      $('iHome').addEventListener('click', () => location.reload());
    },
    tab(t) { document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); $('pSc').classList.toggle('hide', t !== 'sc'); $('pLive').classList.toggle('hide', t !== 'live'); $('pLog').classList.toggle('hide', t !== 'log'); if (t === 'live') this.renderLive(); },
    status(s, d) {
      const map = { on: ['on', 'connected'], wait: ['wait', 'connecting…'], err: ['', 'link error' + (d ? ' (' + d + ')' : '')], nopeer: ['', 'offline — use solo'], taken: ['', 'code in use'] };
      const m = map[s] || ['', s]; $('iDot').className = 'dot ' + m[0]; $('iStat').textContent = (Link.code ? Link.code + ' · ' : '') + m[1];
    },
    send(p, ramp) { this.live = Object.assign({}, p); Link.send({ type: 'patient', p, ramp: ramp == null ? this.ramp : ramp }); },
    filtered() {
      const q = this.filt.q.trim().toLowerCase();
      return SC.filter(s => (!this.filt.cat || s.cat === this.filt.cat) && (!this.filt.age || s.age === this.filt.age) && (!q || (s.id + ' ' + s.t + ' ' + s.disp + ' ' + (s.tags || '')).toLowerCase().includes(q)));
    },
    renderList() {
      const P = $('pSc');
      const cats = Object.keys(CATS);
      P.innerHTML = `<input id="sq" placeholder="Search ${SC.length} scenarios" style="width:100%;margin-bottom:8px" value="${esc(this.filt.q)}">
      <div class="chips" id="cchips"><button data-c="" class="${!this.filt.cat ? 'on' : ''}">All</button>${cats.map(c => `<button data-c="${c}" class="${this.filt.cat === c ? 'on' : ''}">${esc(CATS[c])}</button>`).join('')}</div>
      <div class="chips" id="achips">${[['', 'All ages'], ['adult', 'Adult'], ['peds', 'Pediatric'], ['neo', 'Neonate']].map(a => `<button data-a="${a[0]}" class="${this.filt.age === a[0] ? 'on' : ''}">${a[1]}</button>`).join('')}<button id="rnd">Random</button></div>
      <ul class="sl" id="slist"></ul>`;
      const fill = () => { const L = this.filtered(); $('slist').innerHTML = L.map(s => `<li data-id="${s.id}"><div class="t">${esc(s.id)} · ${esc(s.t)}</div><div class="m"><span class="tag">${esc(CATS[s.cat] || s.cat)}</span><span class="tag">${esc(s.age)}</span><span class="tag">${'●'.repeat(s.lvl || 1)}</span>${esc(s.pt || '')}</div></li>`).join('') || '<li class="small">No matches</li>'; };
      fill();
      $('sq').addEventListener('input', e => { this.filt.q = e.target.value; fill(); });
      $('cchips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; this.filt.cat = b.dataset.c; this.renderList(); });
      $('achips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'rnd') { const L = this.filtered(); if (L.length) this.openScen(L[Math.floor(Math.random() * L.length)].id); return; } this.filt.age = b.dataset.a; this.renderList(); });
      $('slist').addEventListener('click', e => { const li = e.target.closest('li[data-id]'); if (li) this.openScen(li.dataset.id); });
    },
    openScen(id) {
      const s = SC.find(x => x.id === id); if (!s) return; this.cur = s; this.curState = -1; this.prompt = null;
      const P = $('pSc');
      P.innerHTML = `<div class="row2" style="margin-top:0"><button id="back">‹ All scenarios</button><button id="prt">Print card</button></div><div class="row2"><button class="resetM">End scenario &amp; reset monitor</button></div>
      <div class="det">${scenarioHTML(s, true)}</div>`;
      $('back').addEventListener('click', () => this.renderList());
      $('prt').addEventListener('click', () => { Bank.open([s.id]); setTimeout(() => window.print(), 300); });
      P.querySelectorAll('[data-si]').forEach(b => b.addEventListener('click', () => this.goState(+b.dataset.si)));
      this.bindReset(P);
      P.scrollTop = 0;
    },
    goState(i, ramp) {
      const s = this.cur; if (!s) return; const tp = s.st[i]; if (!tp) return;
      this.curState = i; const p = fromTuple(tp, s);
      this.send(p, ramp == null ? (i === 0 ? 0 : this.ramp) : ramp);
      document.querySelectorAll('[data-si]').forEach(b => b.classList.toggle('cur', +b.dataset.si === i));
      const o = tp[8] || {}; const rev = [];
      if (o.g != null) rev.push('BGL ' + o.g + ' mg/dL'); if (o.tF != null) rev.push('Temp ' + o.tF + '°F'); if (o.co != null) rev.push('SpCO ' + o.co + '%');
      const rb = $('revBox'); if (rb) rb.innerHTML = rev.length ? rev.map(r => `<button class="revb">${esc(r)}</button>`).join('') : '<span class="small">No point-of-care values for this state.</span>';
      document.querySelectorAll('.revb').forEach(b => b.addEventListener('click', () => Link.send({ type: 'overlay', text: b.textContent })));
      this.log('Sent state: ' + tp[0]);
    },
    renderLive() {
      const P = $('pLive'); const p = this.live;
      const rh = ECG.RHYTHMS, pats = ECG.PATTERNS;
      const pv = k => p[k] == null ? (k === 't2' || k === 't3' ? (p.tF == null ? 98.6 : p.tF) : ({ cvp: 8, icp: 10, tF: 98.6 }[k])) : p[k];
      const sl = (k, lab, min, max, step) => `<div class="ctl"><label for="r_${k}">${lab}</label><input type="range" id="r_${k}" min="${min}" max="${max}" step="${step || 1}" value="${pv(k)}"><output id="o_${k}">${pv(k)}</output></div>`;
      P.innerHTML = `<div class="row2" style="margin-top:0"><button class="resetM">End scenario &amp; reset monitor</button></div>${this.cur ? `<div class="small">Scenario: <b>${esc(this.cur.id)} · ${esc(this.cur.t)}</b></div><div class="stl" style="margin-top:6px">${this.cur.st.map((tp, i) => `<button data-si2="${i}" class="${i === this.curState ? 'cur' : ''}"><span>${i + 1}. ${esc(tp[0])}</span><span class="vt">${esc(ECG.RHYTHMS[tp[1]] || tp[1])} ${tp[2]} · ${tp[6]}</span></button>`).join('')}</div>` : '<p class="small">Pick a scenario, or drive the monitor by hand below.</p>'}
      <div class="row2"><label class="small" style="flex:0 0 auto;align-self:center">Change over</label><select id="rampSel">${[0, 5, 10, 30, 60, 120].map(v => `<option value="${v}" ${+this.ramp === v ? 'selected' : ''}>${v ? v + ' s' : 'instant'}</option>`).join('')}</select></div>
      <div class="row2"><select id="rhSel">${Object.keys(rh).map(k => `<option value="${k}" ${p.rhythm === k ? 'selected' : ''}>${rh[k]}</option>`).join('')}</select></div>
      <div class="row2"><select id="patSel">${Object.keys(pats).map(k => `<option value="${k}" ${p.pattern === k ? 'selected' : ''}>12-lead: ${pats[k].name}</option>`).join('')}</select></div>
      ${sl('hr', 'HR', 0, 250)}${sl('spo2', 'SpO2', 50, 100)}${sl('rr', 'Resp', 0, 60)}${sl('etco2', 'EtCO2', 0, 99)}${sl('sbp', 'Systolic', 0, 260)}${sl('dbp', 'Diastolic', 0, 160)}
      <div class="tg" id="tgl">${[['cpr', 'CPR artifact'], ['leadsOff', 'Leads off'], ['spo2Off', 'SpO2 off'], ['co2Off', 'CO2 off']].map(t => `<button data-k="${t[0]}" class="${p[t[0]] ? 'on' : ''}">${t[1]}</button>`).join('')}<button data-k="cap" class="${p.cap === 'shark' ? 'on' : ''}">Shark-fin CO2</button><button id="noPulse">Pulseless (BP 0)</button></div>
      ${sl('capTh', 'Capture mA', 0, 200, 10)}
      <h3 style="font-size:15px;color:#ffffff;margin:14px 0 4px">Lines and probes (shown when connected on the monitor)</h3>
      ${sl('cvp', 'CVP', 0, 30)}${sl('icp', 'ICP', 0, 60)}${sl('tF', 'Temp T1 °F', 80, 108, 0.1)}${sl('t2', 'Temp T2 °F', 80, 108, 0.1)}${sl('t3', 'Temp T3 °F', 80, 108, 0.1)}
      <h3 style="font-size:15px;color:#ffffff;margin:14px 0 4px">Show a value on the monitor</h3>
      <div class="tg" id="revBox"><span class="small">Choose a scenario state to get its values.</span></div>
      <div class="row2"><input id="ovTxt" placeholder="e.g. BGL 38 mg/dL"><button id="ovGo">Show</button><button id="ovClr">Clear</button></div>
      <div class="row2"><button id="push12">Push 12-lead</button><button id="push15">Push 15-lead</button></div>
      <div class="row2"><button id="pushTr">Show trends on monitor</button></div>
      <div class="row2"><button id="pushTeach">Show ECG findings on monitor</button></div>`;
      const push = () => this.send(this.live, +this.ramp);
      this.bindReset(P);
      P.querySelectorAll('[data-si2]').forEach(b => b.addEventListener('click', () => { this.goState(+b.dataset.si2); this.renderLive(); }));
      $('rampSel').addEventListener('change', e => { this.ramp = +e.target.value; LS.set('ramp', this.ramp); });
      $('rhSel').addEventListener('change', e => { this.live.rhythm = e.target.value; if (ECG.PULSELESS_ONLY[e.target.value]) { this.live.sbp = 0; this.live.dbp = 0; } push(); this.renderLive(); });
      $('patSel').addEventListener('change', e => { this.live.pattern = e.target.value; push(); });
      ['hr', 'spo2', 'rr', 'etco2', 'sbp', 'dbp', 'capTh', 'cvp', 'icp', 'tF', 't2', 't3'].forEach(k => { const r = $('r_' + k); r.addEventListener('input', () => { $('o_' + k).textContent = r.value; }); r.addEventListener('change', () => { this.live[k] = +r.value; push(); }); });
      $('tgl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'noPulse') { this.live.sbp = 0; this.live.dbp = 0; push(); this.renderLive(); return; } const k = b.dataset.k; if (k === 'cap') this.live.cap = this.live.cap === 'shark' ? '' : 'shark'; else this.live[k] = this.live[k] ? 0 : 1; push(); this.renderLive(); });
      $('ovGo').addEventListener('click', () => Link.send({ type: 'overlay', text: $('ovTxt').value }));
      $('ovClr').addEventListener('click', () => Link.send({ type: 'overlay', text: '' }));
      $('push12').addEventListener('click', () => Link.send({ type: 'show12' }));
      $('push15').addEventListener('click', () => Link.send({ type: 'show12', f15: 1 }));
      $('pushTr').addEventListener('click', () => Link.send({ type: 'trends' }));
      $('pushTeach').addEventListener('click', () => Link.send({ type: 'teach', s: { pattern: this.live.pattern || 'normal', rhythm: this.live.rhythm, hr: this.live.hr, f15: ['rvi', 'infpost', 'post'].includes(this.live.pattern) } }));
      if (this.cur && this.curState >= 0) { const tp = this.cur.st[this.curState]; const o = tp[8] || {}; const rev = []; if (o.g != null) rev.push('BGL ' + o.g + ' mg/dL'); if (o.tF != null) rev.push('Temp ' + o.tF + '°F'); if (o.co != null) rev.push('SpCO ' + o.co + '%'); if (rev.length) { $('revBox').innerHTML = rev.map(r => `<button class="revb">${esc(r)}</button>`).join(''); document.querySelectorAll('.revb').forEach(b => b.addEventListener('click', () => Link.send({ type: 'overlay', text: b.textContent }))); } }
    },
    bindReset(P) {
      P.querySelectorAll('.resetM').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.armed !== '1') { b.dataset.armed = '1'; const t0 = b.innerHTML; b.textContent = 'Tap again to reset the monitor'; b.style.background = '#7a1010'; setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.innerHTML = t0; b.style.background = ''; } }, 3500); return; }
        Link.send({ type: 'reset' }); this.curState = -1; this.live = Object.assign({}, DEF); this.prompt = null;
        document.querySelectorAll('[data-si],[data-si2]').forEach(x => x.classList.remove('cur'));
        const pr = $('prompt'); if (pr) pr.remove();
        b.dataset.armed = ''; b.textContent = 'Monitor reset ✓'; b.style.background = '';
        this.log('Monitor reset — scenario ended');
      }));
    },
    log(txt, teach) {
      const t = new Date(); this.logs.unshift({ txt: pad2(t.getHours()) + ':' + pad2(t.getMinutes()) + ':' + pad2(t.getSeconds()) + '  ' + txt, teach });
      const L = this.logs.slice(0, 200);
      $('logList').innerHTML = L.map((l, i) => `<div>${esc(l.txt)}${l.teach ? `<br><button class="teachb" data-i="${i}" style="min-height:36px;margin-top:4px;font-size:14px">Show ECG findings on monitor</button>` : ''}</div>`).join('');
      $('logList').querySelectorAll('.teachb').forEach(b => b.addEventListener('click', () => { const e = L[+b.dataset.i]; Link.send({ type: 'teach', s: e.teach }); b.textContent = 'Showing on monitor ✓'; }));
    },
    onEvent(m) {
      const L = { drug: () => 'EVENT: ' + m.name + (m.clk ? ' at ' + m.clk : '') + doseTxt(m), print: () => 'Strip printed (lead ' + m.lead + ')', shock: () => `SHOCK ${m.energy} J${m.sync ? ' (sync)' : ''} — rhythm was ${ECG.RHYTHMS[m.rhythm] || m.rhythm}`, pace: () => `Pacer ${m.on ? 'ON' : 'off'} ${m.rate} ppm ${m.ma} mA`, nibp: () => 'NIBP ' + (m.auto ? 'auto cycle' : 'pressed'), '12lead': () => '12-lead acquired (' + ((ECG.PATTERNS[m.pattern] || {}).name || m.pattern) + ')', '15lead': () => '15-lead acquired (' + ((ECG.PATTERNS[m.pattern] || {}).name || m.pattern || 'view') + ')', transmit: () => (m.f15 ? '15' : '12') + '-lead transmitted', sync: () => 'Sync ' + (m.on ? 'ON' : 'off'), analyze: () => 'ANALYZE — ' + m.result + ' (rhythm ' + (ECG.RHYTHMS[m.rhythm] || m.rhythm) + ')', reset: () => 'Monitor reset', cpr: () => m.lap ? `CPR 2-min cycle complete → cycle ${m.cycle}` : (m.on ? `CPR started (cycle ${m.cycle})` : 'CPR paused / hands off'), alarm: () => 'ALARM: ' + m.text };
      if (m.ev === 'cpr' && !m.lap) this.live.cpr = m.on ? 1 : 0;
      const snap = (m.ev === '12lead' || m.ev === '15lead' || m.ev === 'transmit') ? { pattern: m.pattern || 'normal', rhythm: m.rhythm, hr: m.hr, f15: m.ev === '15lead' || !!m.f15 } : null;
      if (m.ev === 'teach') { this.log('ECG findings shown on monitor'); return; }
      this.log((L[m.ev] || (() => m.ev))(), snap);
      // shock → prompt for the scenario's after-shock state
      if (m.ev === 'shock' && this.cur && this.curState >= 0) {
        const o = this.cur.st[this.curState][8] || {};
        if (o.sh != null) this.showPrompt(`Shock delivered at ${m.energy} J. Go to “${this.cur.st[o.sh][0]}”?`, o.sh);
      }
      if (m.ev === 'pace' && m.on && this.cur && this.curState >= 0) {
        const o = this.cur.st[this.curState][8] || {};
        if (o.pc != null && m.ma >= (o.capTh || 60)) this.showPrompt(`Capture at ${m.ma} mA. Go to “${this.cur.st[o.pc][0]}”?`, o.pc);
      }
    },
    showPrompt(text, si) {
      const P = $('pSc'); let el = $('prompt'); if (el) el.remove();
      el = document.createElement('div'); el.className = 'prompt'; el.id = 'prompt';
      el.innerHTML = `<b>${esc(text)}</b><div class="row2"><button id="pYes">Yes, send it</button><button id="pNo" style="background:#11181c;border-color:#2a343b">Not yet</button></div>`;
      P.prepend(el); this.tab('sc'); P.scrollTop = 0;
      $('pYes').addEventListener('click', () => { el.remove(); this.goState(si); });
      $('pNo').addEventListener('click', () => el.remove());
      try { navigator.vibrate && navigator.vibrate(200); } catch (e) { }
    }
  };

  // ================= SCENARIO RENDER (shared) =================
  function stTable(s, buttons) {
    if (buttons) return `<div class="stl">${s.st.map((tp, i) => { const o = tp[8] || {}; return `<button data-si="${i}"><span><b>${i + 1}. ${esc(tp[0])}</b><br><span class="vt">${esc(tp[7] || '')}</span></span><span class="vt">${esc(ECG.RHYTHMS[tp[1]] || tp[1])} · HR ${tp[2]} · SpO2 ${tp[3] || '--'} · RR ${tp[4]} · CO2 ${tp[5]} · ${tp[6]}${o.g != null ? ' · BGL ' + o.g : ''}${o.tF != null ? ' · ' + o.tF + '°F' : ''}${o.pat && o.pat !== 'normal' ? ' · 12L: ' + esc((ECG.PATTERNS[o.pat] || {}).name || o.pat) : ''}</span></button>`; }).join('')}</div>`;
    return `<div style="overflow-x:auto"><table style="min-width:640px"><tr><th>State</th><th>Rhythm</th><th>HR</th><th>SpO2</th><th>RR</th><th>EtCO2</th><th>BP</th><th>Notes</th></tr>${s.st.map((tp, i) => { const o = tp[8] || {}; const extra = [o.g != null ? 'BGL ' + o.g : '', o.tF != null ? o.tF + '°F' : '', o.co != null ? 'SpCO ' + o.co + '%' : '', o.pat && o.pat !== 'normal' && o.pat !== 'peds' ? '12-lead: ' + ((ECG.PATTERNS[o.pat] || {}).name || o.pat) : ''].filter(Boolean).join(' · '); return `<tr><td>${i + 1}. ${esc(tp[0])}</td><td>${esc(ECG.RHYTHMS[tp[1]] || tp[1])}</td><td>${tp[2]}</td><td>${tp[3] || '--'}</td><td>${tp[4]}</td><td>${tp[5]}</td><td>${esc(tp[6])}</td><td>${esc(tp[7] || '')}${extra ? '<br><i>' + esc(extra) + '</i>' : ''}</td></tr>`; }).join('')}</table></div>`;
  }
  const list = (a, ordered) => a && a.length ? `<${ordered ? 'ol' : 'ul'}>${a.map(x => `<li>${esc(x)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>` : '';
  function scenarioHTML(s, ins) {
    const refs = (s.ref || []).map(p => { const pr = (window.SC_PAGES || {})[p]; return 'p.' + p + (pr ? ' ' + pr : ''); }).join(' · ');
    return `${ins ? '' : `<h2>${esc(s.id)} · ${esc(s.t)}</h2>`}${ins ? `<h3 style="color:#fff;font-size:18px;margin-top:6px">${esc(s.id)} · ${esc(s.t)}</h3>` : ''}
    <div class="meta"><span class="tag">${esc(CATS[s.cat] || s.cat)}</span><span class="tag">${esc(s.age)}</span><span class="tag">Level ${s.lvl || 1}</span> ${esc(s.pt || '')}</div>
    <h${ins ? 3 : 4}>Dispatch (read aloud)</h${ins ? 3 : 4}><p>${esc(s.disp)}</p>
    <h${ins ? 3 : 4}>Scene</h${ins ? 3 : 4}><p>${esc(s.scene)}</p>
    <h${ins ? 3 : 4}>History (give when asked)</h${ins ? 3 : 4}><p>${esc(s.hx)}</p>
    <h${ins ? 3 : 4}>Exam findings</h${ins ? 3 : 4}><p>${esc(s.exam)}</p>
    <h${ins ? 3 : 4}>Patient states ${ins ? '— tap to send to monitor' : ''}</h${ins ? 3 : 4}>${stTable(s, ins)}
    ${s.flow ? `<p class="${ins ? 'small' : ''}"><b>Progression:</b> ${esc(s.flow)}</p>` : ''}
    <h${ins ? 3 : 4}>Expected KFD care</h${ins ? 3 : 4}>${list(s.tx, true)}
    ${s.pit && s.pit.length ? `<h${ins ? 3 : 4}>Watch for</h${ins ? 3 : 4}>${list(s.pit)}` : ''}
    ${s.db && s.db.length ? `<h${ins ? 3 : 4}>Debrief questions</h${ins ? 3 : 4}>${list(s.db)}` : ''}
    ${s.dest ? `<h${ins ? 3 : 4}>Destination</h${ins ? 3 : 4}><p>${esc(s.dest)}</p>` : ''}
    <p class="refs small">KFD 2026 protocols: ${esc(refs)}</p>`;
  }

  // ================= BANK =================
  const Bank = {
    only: null,
    open(only) {
      this.only = only || null; show('bank');
      const cs = $('bcat'); if (!cs.options.length) { cs.innerHTML = '<option value="">All categories</option>' + Object.keys(CATS).map(c => `<option value="${c}">${esc(CATS[c])}</option>`).join(''); }
      this.render();
    },
    render() {
      const q = $('bq').value.trim().toLowerCase(), c = $('bcat').value, a = $('bage').value;
      const L = SC.filter(s => (!this.only || this.only.includes(s.id)) && (!c || s.cat === c) && (!a || s.age === a) && (!q || (s.id + ' ' + s.t + ' ' + s.disp + ' ' + s.hx + ' ' + (s.tx || []).join(' ')).toLowerCase().includes(q)));
      $('bankCount').textContent = L.length + ' of ' + SC.length;
      $('bankList').innerHTML = L.map(s => `<article class="card">${scenarioHTML(s, false)}</article>`).join('');
      $('pcover').innerHTML = L.length > 1 ? `<h1>KFD paramedic scenario bank</h1><p><b>${L.length} scenarios</b> built on the Krum Fire Department EMS Treatment Protocols (effective January 1, 2026; Zachary Baselle, DO, EMS Medical Director). Page numbers refer to the protocol PDF.</p><p>Run any scenario on the KFD Sim Monitor: pick it on the instructor phone and tap each patient state to send it to the monitor. Levels: 1 = new medic, 2 = intermediate, 3 = advanced.</p><table class="pidx"><tr><th>ID</th><th>Scenario</th><th>Category</th><th>Age</th><th>Lvl</th></tr>${L.map(s => `<tr><td>${esc(s.id)}</td><td>${esc(s.t)}</td><td>${esc(CATS[s.cat] || s.cat)}</td><td>${esc(s.age)}</td><td>${s.lvl || 1}</td></tr>`).join('')}</table>` : '';
    }
  };
  ['bq', 'bcat', 'bage'].forEach(id => $(id).addEventListener(id === 'bq' ? 'input' : 'change', () => { Bank.only = null; Bank.render(); }));
  $('bPrint').addEventListener('click', () => window.print());
  $('bHome').addEventListener('click', () => { if (Bank.only && Ins.cur) { Ins.init(Ins.drawer); Ins.openScen(Ins.cur.id); if (Ins.drawer) show('mon'); } else location.reload(); });

  // ================= MESSAGE HANDLING =================
  function monitorMsg(m) {
    if (m.type === 'patient') M.apply(m.p, m.ramp || 0);
    else if (m.type === 'overlay') M.overlay(m.text);
    else if (m.type === 'trends') { window.KFDX && KFDX.showTrends(); }
    else if (m.type === 'reset') { window.KFDX && KFDX.resetMonitor(true); }
    else if (m.type === 'teach') { TL.open(Object.assign({}, M.live(), m.s), !!m.s.f15, true); M.event('teach', { pattern: m.s.pattern }); }
    else if (m.type === 'ctl') { window.KFDX && KFDX.ctl && KFDX.ctl(m.a); }
    else if (m.type === 'show12') { const f = !!m.f15 && M.is35(); if (m.f15 && !f) M.banner('Classic has no 15-lead — showing 12-lead'); TL.open(M.live(), f); M.event(f ? '15lead' : '12lead', { pattern: M.p.pattern, pushed: 1 }); }
    else if (m.type === 'hello') { M.sendDev(); $('codeCard').classList.add('hide'); }
  }
  function insMsg(m) {
    if (m.type === 'event') Ins.onEvent(m);
    else if (m.type === 'dev') Ins.dev = m.dev;
  }
  function genCode() { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }

  // ================= START =================
  function startMonitor() {
    const today = (() => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); })();
    let code = LS.get('code', null);
    if (!code || LS.get('codeDate', '') !== today) { code = genCode(); LS.set('code', code); LS.set('codeDate', today); }
    Link.onMsg = monitorMsg;
    Link.onStatus = (s) => {
      const dot = $('mDot'); dot.className = 'dot ' + (s === 'on' ? 'on' : s === 'wait' ? 'wait' : '');
      $('codeStat').textContent = s === 'on' ? 'Instructor connected' : s === 'nopeer' ? 'Peer link unavailable — use solo controls' : s === 'taken' ? 'Code busy — tap New room code' : s === 'err' ? 'Link error — retrying' : 'Waiting for instructor…';
      if (s === 'taken') LS.set('code', null);
      if (s === 'on') setTimeout(() => $('codeCard').classList.add('hide'), 800);
    };
    M.init(false);
    $('roomBig').textContent = code; $('codeBig').textContent = code; $('codeCard').classList.remove('hide');
    Link.startMonitor(code);
    Ins.drawer = true; // drawer available from menu
    Link.local = null;
  }
  function newRoomCode() {
    const old = Link.code; let c; do { c = genCode(); } while (c === old);
    LS.set('code', c); { const d = new Date(); LS.set('codeDate', d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())); }
    try { Link.conns.forEach(x => { try { x.close(); } catch (e) { } }); } catch (e) { }
    Link.conns = []; clearTimeout(Link._rt);
    try { Link.bc && Link.bc.close(); } catch (e) { } Link.bc = null;
    try { Link.peer && Link.peer.destroy(); } catch (e) { } Link.peer = null;
    $('roomBig').textContent = c; $('codeBig').textContent = c;
    Link.startMonitor(c);
    M.banner('New room code ' + c + ' — reconnect phones');
  }
  $('newCode').addEventListener('click', () => {
    const b = $('newCode');
    if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Tap again — connected phones will need the new code'; b.style.background = '#7a1010'; setTimeout(() => { b.dataset.armed = ''; b.textContent = 'New room code'; b.style.background = ''; }, 4000); return; }
    b.dataset.armed = ''; b.textContent = 'New room code'; b.style.background = '';
    newRoomCode();
  });
  function startIns() {
    const code = ($('codeIn').value || '').trim().toUpperCase(); if (code.length !== 4) { $('codeIn').focus(); $('codeIn').style.borderColor = '#ff3b3b'; return; }
    LS.set('lastIns', code);
    Link.onMsg = insMsg; Link.onStatus = (s, d) => Ins.status(s, d);
    Ins.init(false); $('iTitle').textContent = 'Instructor'; Link.connect(code);
  }
  function startSolo() {
    Link.solo = true; Link.local = (m) => { if (m.type === 'event' || m.type === 'dev') insMsg(m); else monitorMsg(m); };
    M.init(true); $('fab').addEventListener('click', () => Ins.openDrawer());
    Ins.status('on'); $('iStat').textContent = 'solo'; Ins.drawer = true;
  }
  // Solo drawer from the monitor menu (when no phone)
  const origOpen = Ins.openDrawer.bind(Ins);
  Ins.openDrawer = function () { if (!Link.solo && Link.role === 'mon') { Link.local = (m) => { if (m.type === 'event' || m.type === 'dev') insMsg(m); else monitorMsg(m); }; const s0 = Link.send.bind(Link); Link.send = function (m) { s0(m); if (Link.local) setTimeout(() => Link.local(m), 0); }; $('fab').classList.remove('hide'); $('fab').onclick = () => origOpen(); } origOpen(); };

  // version + history
  const VER = window.KFD_VERSION || '';
  $('homeVer').textContent = 'Version ' + VER; $('menuVer').textContent = 'v' + VER;
  function openHist() {
    $('histList').innerHTML = (window.KFD_HISTORY || []).map((r, i) => `<div class="rel"><h3><span>v${esc(r.v)}</span>${esc(r.t)}${i === 0 ? '<span class="cur">current</span>' : ''}</h3><div class="d">${esc(r.d)}</div><ul>${r.n.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
    $('hist').classList.remove('hide');
  }
  $('homeHist').addEventListener('click', openHist);
  $('mHist').addEventListener('click', () => { $('codeCard').classList.add('hide'); openHist(); });
  $('histClose').addEventListener('click', () => $('hist').classList.add('hide'));
  window.KFDSIM_openHist = openHist;
  $('goMon').addEventListener('click', startMonitor);
  $('goIns').addEventListener('click', startIns);
  $('codeIn').addEventListener('keydown', e => { if (e.key === 'Enter') startIns(); });
  $('codeIn').value = LS.get('lastIns', '') || '';
  $('goSolo').addEventListener('click', startSolo);
  $('goBank').addEventListener('click', () => Bank.open());
  const hash = location.hash.replace('#', '');
  if (hash === 'monitor') startMonitor(); else if (hash === 'solo') startSolo(); else if (hash === 'bank') Bank.open();
  if ('serviceWorker' in navigator && location.protocol === 'https:') { navigator.serviceWorker.register('sw.js').catch(() => { }); }
  function startPractice(onEvent) {
    Link.solo = true; Link.local = (m) => { if (m.type === 'event') onEvent(m); else if (m.type !== 'dev') monitorMsg(m); };
    if (!M.running) { M.init(false); $('roomBig').textContent = 'PRACTICE'; $('mDot').className = 'dot on'; } else show('mon');
    $('fab').classList.add('hide');
  }
  window.KFDSIM = { M, Ins, Link, Bank, TL, fromTuple, Snd, LS, startPractice, show };
})();
