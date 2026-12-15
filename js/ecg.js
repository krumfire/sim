/* KFD Sim Monitor — physiologic waveform engine
   Generates ECG (12 leads + V4R/V8/V9), SpO2 pleth and capnography from a patient state. */
(function (G) {
  'use strict';
  const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V4R', 'V8', 'V9'];
  // baseline morphology per lead: P, Q, R, S, T (mV)
  const BASE = {
    I: [0.10, -0.05, 0.70, -0.10, 0.25], II: [0.15, -0.05, 1.10, -0.15, 0.30], III: [0.05, -0.03, 0.50, -0.15, 0.10],
    aVR: [-0.12, 0, 0.10, -0.80, -0.25], aVL: [0.05, -0.03, 0.40, -0.20, 0.10], aVF: [0.10, -0.04, 0.80, -0.15, 0.20],
    V1: [0.08, 0, 0.15, -1.00, 0.05], V2: [0.08, 0, 0.30, -1.30, 0.35], V3: [0.08, 0, 0.60, -0.80, 0.40],
    V4: [0.08, -0.03, 1.20, -0.40, 0.40], V5: [0.08, -0.05, 1.30, -0.20, 0.35], V6: [0.08, -0.05, 1.00, -0.10, 0.30],
    V4R: [0.05, 0, 0.20, -0.60, 0.10], V8: [0.05, -0.03, 0.30, -0.30, 0.10], V9: [0.05, -0.03, 0.25, -0.25, 0.08]
  };
  // 12-lead patterns: st = ST offset (mV), plus morphology overrides
  const P = {
    normal: { name: 'Normal 12-lead', st: {} },
    inf: { name: 'Inferior STEMI', st: { II: .25, III: .32, aVF: .28, I: -.06, aVL: -.15, V2: -.05 }, tm: { II: 1.6, III: 2, aVF: 1.8 }, read: '***ACUTE MI SUSPECTED*** Inferior injury' },
    rvi: { name: 'Inferior STEMI with RV involvement', st: { II: .25, III: .35, aVF: .3, I: -.06, aVL: -.18, V1: .1, V4R: .16 }, tm: { II: 1.6, III: 2, aVF: 1.8, V4R: 1.5 }, read: '***ACUTE MI SUSPECTED*** Inferior injury, consider RV involvement' },
    infpost: { name: 'Inferoposterior STEMI', st: { II: .22, III: .28, aVF: .25, aVL: -.12, V1: -.15, V2: -.22, V3: -.18, V8: .15, V9: .18 }, rm: { V1: 3, V2: 2.2 }, tm: { II: 1.5, III: 1.8, aVF: 1.6, V1: 3, V2: 1.4 }, read: '***ACUTE MI SUSPECTED*** Inferior and posterior injury' },
    post: { name: 'Isolated posterior STEMI', st: { V1: -.18, V2: -.25, V3: -.2, V8: .15, V9: .16 }, rm: { V1: 3.5, V2: 2.4 }, tm: { V1: 3, V2: 1.5 }, read: 'ST depression V1-V3, consider posterior injury' },
    ant: { name: 'Anterior STEMI', st: { V1: .15, V2: .35, V3: .4, V4: .3, I: .08, aVL: .08, III: -.08, aVF: -.06 }, tm: { V2: 2, V3: 2, V4: 1.8 }, read: '***ACUTE MI SUSPECTED*** Anterior injury' },
    antlat: { name: 'Anterolateral STEMI (proximal LAD)', st: { V1: .12, V2: .35, V3: .38, V4: .32, V5: .22, V6: .15, I: .15, aVL: .18, II: -.05, III: -.15, aVF: -.1 }, tm: { V2: 2, V3: 2, V4: 1.8, V5: 1.5, I: 1.4, aVL: 1.6 }, read: '***ACUTE MI SUSPECTED*** Anterolateral injury' },
    lat: { name: 'Lateral STEMI', st: { I: .18, aVL: .22, V5: .18, V6: .18, III: -.18, aVF: -.1 }, tm: { I: 1.6, aVL: 1.8, V5: 1.5, V6: 1.5 }, read: '***ACUTE MI SUSPECTED*** Lateral injury' },
    dewinter: { name: 'de Winter T-waves (proximal LAD occlusion)', st: { V1: -.05, V2: -.12, V3: -.15, V4: -.15, V5: -.1, V6: -.06, aVR: .1 }, tm: { V2: 3.2, V3: 3.4, V4: 3, V5: 2.4 }, read: 'Abnormal ECG – ST depression with prominent T waves (no STEMI statement)' },
    wellens: { name: 'Wellens pattern (type A/B)', st: {}, tm: { V2: -2.2, V3: -2.4, V4: -1.4 }, read: 'Abnormal T waves anterior leads' },
    stemiaVR: { name: 'Diffuse ST depression with STE aVR', st: { I: -.12, II: -.15, aVF: -.12, V3: -.1, V4: -.18, V5: -.2, V6: -.18, aVR: .15, V1: .05 }, read: 'Diffuse ST depression, ST elevation aVR' },
    nstemi: { name: 'Lateral ST depression (ischemia)', st: { V4: -.12, V5: -.15, V6: -.12, I: -.08, aVL: -.08 }, tm: { V5: -.6, V6: -.6 }, read: 'ST depression lateral leads' },
    pericard: { name: 'Pericarditis', st: { I: .12, II: .15, aVF: .1, V2: .12, V3: .15, V4: .15, V5: .14, V6: .12, aVR: -.12, V1: -.02 }, pr: { II: -.06, aVF: -.05, V5: -.05, aVR: .06 }, read: 'Diffuse ST elevation, PR depression' },
    hyperk: { name: 'Hyperkalemia', st: {}, tm: { V2: 3.5, V3: 3.5, V4: 3, II: 3, aVF: 2.8, I: 2, V5: 2.6 }, wide: 1, flatP: 1, read: 'Wide QRS, peaked T waves' },
    tca: { name: 'Sodium-channel blockade (TCA)', st: {}, wide: 1, rm: { aVR: 4 }, sm: { I: 2.5, aVL: 2 }, read: 'Wide QRS, terminal R in aVR' },
    wpw: { name: 'Wolff-Parkinson-White', st: {}, delta: 1, read: 'Short PR, delta wave – pre-excitation' },
    lbbb: { name: 'Left bundle branch block', st: { V1: .2, V2: .25, V3: .2, I: -.08, aVL: -.08, V6: -.1 }, lbbb: 1, read: 'Left bundle branch block' },
    rbbb: { name: 'Right bundle branch block', st: {}, rbbb: 1, read: 'Right bundle branch block' },
    hcm: { name: 'Hypertrophic cardiomyopathy / LVH', st: { V5: -.06, V6: -.06, I: -.04, aVL: -.04 }, rm: { V5: 2.3, V6: 2.4, I: 1.6, aVL: 2.2 }, sm: { V1: 2.2, V2: 2 }, qm: { I: 6, aVL: 8, V5: 6, V6: 6 }, tm: { V4: -1.4, V5: -1.6, V6: -1.6, I: -1, aVL: -1.2 }, read: 'LVH with repolarization abnormality, septal Q waves' },
    lvh: { name: 'Left ventricular hypertrophy', st: { V5: -.05, V6: -.06 }, rm: { V5: 2.2, V6: 2.2, aVL: 1.8 }, sm: { V1: 2, V2: 2.1 }, tm: { V5: -.8, V6: -.9 }, read: 'Left ventricular hypertrophy' },
    brugada: { name: 'Brugada type 1', st: { V1: .3, V2: .28 }, tm: { V1: -2.5, V2: -2 }, rbbb: .4, read: 'Coved ST elevation V1-V2' },
    peds: { name: 'Normal pediatric', st: {}, rm: { V1: 3 }, sm: { V1: .5 }, tm: { V1: -3, V2: -1 }, read: 'Normal for age' },
    longqt: { name: 'Prolonged QT', st: {}, qt: 1.5, read: 'Prolonged QT interval' },
    se: { name: 'Sinus with early repolarization', st: { V2: .1, V3: .12, V4: .12, V5: .08 }, read: 'Early repolarization' }
  };
  const RH = {
    nsr: 'Sinus rhythm', sb: 'Sinus bradycardia', st: 'Sinus tachycardia', afib: 'Atrial fibrillation', aflut: 'Atrial flutter',
    svt: 'SVT', vt: 'Ventricular tachycardia', tdp: 'Torsades de pointes', vf: 'Ventricular fibrillation (coarse)', fvf: 'Ventricular fibrillation (fine)',
    asys: 'Asystole', avb1: '1st-degree AV block', wenck: '2nd-degree type I (Wenckebach)', mob2: '2nd-degree type II', avb3: '3rd-degree AV block',
    junc: 'Junctional', idio: 'Idioventricular', agonal: 'Agonal', pvc: 'Sinus with PVCs', wpwaf: 'AF with WPW (pre-excited)', hyk: 'Hyperkalemic wide brady',
    paced: 'Paced rhythm', stemi: 'Sinus (see 12-lead)'
  };
  const PULSELESS_ONLY = { vf: 1, fvf: 1, asys: 1, agonal: 1 };

  let seed = 1;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  const g = (x, c, s) => Math.exp(-((x - c) * (x - c)) / (2 * s * s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ss = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- beat scheduling ----------
  function Scheduler(stateRef) {
    this.s = stateRef; this.beats = []; this.t = 0; this.nextV = 0.3; this.nextA = 0.2; this.cycle = 0; this.wPR = 0.16;
    this.breaths = []; this.nextBr = 0.5; this.lastV = []; this.paceNext = 0;
  }
  Scheduler.prototype.rr = function (hr) { return 60 / Math.max(hr || 1, 1); };
  Scheduler.prototype.advance = function (t, keep) {
    const s = this.s();
    const rh = s.rhythm || 'nsr';
    let hr = s.hr || 0;
    // never let a stale slow rate park the next beat far in the future
    const cap = this.t + 60 / Math.max(hr || 0, 20) * 1.05 + 0.05;
    if (this.nextV > cap && !(s.pace && s.pace.on)) this.nextV = cap;
    // pacing (transcutaneous) overrides when on and captured
    const pacing = s.pace && s.pace.on;
    const capture = pacing && s.pace.ma >= (s.capTh == null ? 60 : s.capTh) && !PULSELESS_ONLY[rh] && s.capTh !== -1;
    while (this.nextV <= t) {
      const t0 = this.nextV;
      if (pacing) {
        const pr = this.rr(s.pace.rate);
        // demand pacing: spike only if intrinsic rate slower than pacer
        const intrinsicFaster = !PULSELESS_ONLY[rh] && hr > s.pace.rate + 5 && rh !== 'vt' && rh !== 'vf';
        if (intrinsicFaster) { this.pushIntrinsic(t0, rh, hr, s); this.nextV = t0 + this.rrFor(rh, hr); }
        else {
          this.beats.push({ t0, k: capture ? 'paced' : 'spike', v: capture ? 1 : 0, perf: capture && s.sbp > 0 && s.pacePerf !== 0 });
          if (!capture) this.pushUnderlying(t0, rh, hr, s);
          this.nextV = t0 + pr;
        }
      } else {
        this.pushIntrinsic(t0, rh, hr, s);
        this.nextV = t0 + this.rrFor(rh, hr);
      }
    }
    // independent atrial activity (3rd-degree block)
    if (rh === 'avb3' && !pacing) {
      while (this.nextA <= t) { this.beats.push({ t0: this.nextA, k: 'p', v: 0 }); this.nextA += 60 / (s.arate || 78); }
    } else this.nextA = t;
    // breaths for capnography
    const rr = s.rr || 0;
    while (this.nextBr <= t) {
      if (rr > 0) { const per = 60 / rr; this.breaths.push({ t0: this.nextBr, per }); this.nextBr += per * (0.92 + rnd() * 0.16); }
      else this.nextBr = t + 0.5;
    }
    const cut = t - 3.5;
    while (!keep && this.beats.length && this.beats[0].t0 < cut) this.beats.shift();
    while (this.breaths.length > 2 && this.breaths[0].t0 + this.breaths[0].per < cut) this.breaths.shift();
    this.t = t;
  };
  Scheduler.prototype.pushUnderlying = function (t0, rh, hr, s) {
    // during non-capture pacing still show patient's own slow rhythm occasionally
    if (PULSELESS_ONLY[rh]) return;
    if (rnd() < Math.min(1, (hr || 0) / Math.max(1, s.pace.rate))) this.pushIntrinsic(t0 + 0.25, rh, hr, s);
  };
  Scheduler.prototype.rrFor = function (rh, hr) {
    const base = this.rr(hr);
    switch (rh) {
      case 'afib': return base * (0.62 + rnd() * 0.76);
      case 'wpwaf': return base * (0.55 + rnd() * 0.9);
      case 'agonal': return base * (0.7 + rnd() * 0.8);
      case 'vf': case 'fvf': case 'asys': return 0.5;
      case 'tdp': return base * (0.9 + rnd() * 0.2);
      default: return base * (0.985 + rnd() * 0.03);
    }
  };
  Scheduler.prototype.pushIntrinsic = function (t0, rh, hr, s) {
    const B = this.beats, perf = s.sbp > 0;
    switch (rh) {
      case 'vf': case 'fvf': case 'asys': return;
      case 'avb1': B.push({ t0, k: 'n', pr: 0.30, v: 1, perf }); return;
      case 'wenck': {
        const prs = [0.18, 0.28, 0.36]; const i = this.cycle % 4; this.cycle++;
        if (i === 3) B.push({ t0, k: 'p', v: 0 }); else B.push({ t0, k: 'n', pr: prs[i], v: 1, perf });
        return;
      }
      case 'mob2': { const i = this.cycle % (s.ratio || 3); this.cycle++; if (i === (s.ratio || 3) - 1) B.push({ t0, k: 'p', v: 0 }); else B.push({ t0, k: 'n', pr: 0.18, v: 1, perf, wide: s.wide }); return; }
      case 'avb3': B.push({ t0, k: (hr < 45 ? 'esc' : 'jn'), v: 1, perf, noP: 1 }); return;
      case 'junc': B.push({ t0, k: 'jn', v: 1, perf, noP: 1 }); return;
      case 'idio': B.push({ t0, k: 'esc', v: 1, perf, noP: 1 }); return;
      case 'agonal': B.push({ t0, k: 'agonal', v: 1, perf: 0, noP: 1 }); return;
      case 'svt': B.push({ t0, k: 'n', v: 1, perf, noP: 1, pr: 0.04 }); return;
      case 'afib': case 'aflut': B.push({ t0, k: 'n', v: 1, perf, noP: 1, pr: 0.06 }); return;
      case 'wpwaf': B.push({ t0, k: 'pre', v: 1, perf, noP: 1, var: rnd() }); return;
      case 'vt': B.push({ t0, k: 'vt', v: 1, perf }); return;
      case 'tdp': B.push({ t0, k: 'tdp', v: 1, perf, ph: t0 }); return;
      case 'hyk': B.push({ t0, k: 'hyk', v: 1, perf, noP: 1 }); return;
      case 'paced': B.push({ t0, k: 'ipaced', v: 1, perf }); return;
      case 'pvc': {
        this.cycle++;
        if (this.cycle % 5 === 0) { B.push({ t0: t0 - 0.18, k: 'pvc', v: 1, perf }); this.nextV += 0.25; }
        else B.push({ t0, k: 'n', v: 1, perf });
        return;
      }
      default: B.push({ t0, k: 'n', v: 1, perf, pr: s.pattern === 'wpw' ? 0.10 : 0.16 });
    }
  };

  // ---------- morphology ----------
  function leadParams(lead, pat) {
    const b = BASE[lead] || BASE.II; const p = P[pat] || P.normal;
    let [Pa, Qa, Ra, Sa, Ta] = b;
    if (p.rm && p.rm[lead]) Ra *= p.rm[lead];
    if (p.sm && p.sm[lead]) Sa *= p.sm[lead];
    if (p.qm && p.qm[lead]) Qa *= p.qm[lead];
    if (p.tm && p.tm[lead] != null) Ta = Math.max(Math.abs(Ta), 0.15) * p.tm[lead];
    if (p.flatP) Pa *= 0.3;
    return { Pa, Qa, Ra, Sa, Ta, st: (p.st && p.st[lead]) || 0, prd: (p.pr && p.pr[lead]) || 0, p };
  }
  function beatValue(b, x, lead, s) {
    // x = time since beat onset (s)
    if (x < -0.05 || x > 1.3) return 0;
    const pat = s.pattern || 'normal';
    const L = leadParams(lead, pat);
    const hr = Math.max(40, Math.min(200, s.hr || 70));
    const qtScale = Math.sqrt(60 / hr) * ((L.p.qt) || 1);
    let v = 0;
    const amp = (lead === 'II' || lead === 'I' || lead === 'aVF') ? 1 : 1;
    switch (b.k) {
      case 'p': return L.Pa * g(x, 0.05, 0.022);
      case 'spike': return (x >= 0 && x < 0.012) ? 1.8 : (x >= 0.012 && x < 0.022 ? -0.3 : 0);
      case 'paced': case 'ipaced': {
        if (x >= 0 && x < 0.012) v += (b.k === 'paced' ? 1.8 : 0.9);
        const sign = (lead === 'aVR' || lead === 'V1' || lead === 'V2') ? -1 : 1;
        v += sign * (1.1 * g(x, 0.07, 0.035) - 0.4 * g(x, 0.13, 0.03));
        v += -sign * 0.45 * g(x, 0.36 * qtScale + 0.05, 0.07);
        return v * amp;
      }
      case 'vt': {
        const sign = (lead === 'aVR' || lead === 'V1') ? -1 : 1;
        const w = 60 / Math.max(hr, 100);
        return sign * (1.3 * g(x, w * 0.22, w * 0.11) - 0.9 * g(x, w * 0.55, w * 0.13));
      }
      case 'tdp': {
        const w = 60 / Math.max(hr, 150);
        const mod = Math.sin((b.ph || 0) * 1.4);
        return (1.5 * mod) * (g(x, w * 0.25, w * 0.12) - 0.8 * g(x, w * 0.6, w * 0.13));
      }
      case 'agonal': return 0.6 * g(x, 0.12, 0.07) - 0.3 * g(x, 0.3, 0.1);
      case 'hyk': {
        const sign = (lead === 'aVR') ? -1 : 1;
        return sign * (0.7 * g(x, 0.1, 0.05) - 0.5 * g(x, 0.2, 0.05) + 0.9 * g(x, 0.38, 0.07));
      }
      case 'esc': case 'pvc': {
        const sign = (lead === 'aVR' || lead === 'V1' || lead === 'V2') ? -1 : 1;
        v = sign * (1.2 * g(x, 0.07, 0.035) - 0.5 * g(x, 0.14, 0.03)) - sign * 0.45 * g(x, 0.38 * qtScale + 0.06, 0.075);
        return v;
      }
      case 'pre': {
        const w = 0.05 + (b.var || 0.5) * 0.04, sign = (lead === 'aVR') ? -1 : 1;
        return sign * ((0.9 + (b.var || 0) * 0.6) * g(x, 0.05, w) - 0.3 * g(x, 0.14, 0.04)) - sign * 0.2 * g(x, 0.3, 0.06);
      }
    }
    // normal / junctional conducted complex
    const pr = b.noP ? 0.04 : (b.pr || 0.16);
    const wide = (b.wide || L.p.wide || L.p.lbbb) ? 1 : 0;
    const qrs = wide ? 0.14 : (L.p.rbbb ? 0.12 : 0.085);
    if (!b.noP) v += L.Pa * g(x, 0.05, 0.022);
    if (L.prd && x > 0.09 && x < pr) v += L.prd * ss(0.09, 0.11, x) * (1 - ss(pr - 0.02, pr, x));
    const q0 = pr;
    if (L.p.delta) v += 0.35 * Math.max(0, Math.min(1, (x - (q0 - 0.04)) / 0.05)) * (1 - ss(q0 + 0.02, q0 + 0.05, x));
    if (L.p.lbbb) {
      const lft = { I: 1, aVL: 1, V5: 1, V6: 1 }[lead], rt = { V1: 1, V2: 1, V3: 1, aVR: 1 }[lead];
      if (lft) v += 1.1 * g(x, q0 + 0.05, 0.022) + 0.9 * g(x, q0 + 0.1, 0.022);
      else if (rt) v += -1.4 * g(x, q0 + 0.07, 0.035);
      else v += L.Ra * 0.7 * g(x, q0 + 0.06, 0.03) + L.Sa * g(x, q0 + 0.11, 0.02);
    } else {
      v += L.Qa * g(x, q0 + 0.012, 0.008);
      v += L.Ra * g(x, q0 + qrs * 0.42, qrs * 0.16);
      v += L.Sa * g(x, q0 + qrs * 0.78, qrs * 0.13);
      if (L.p.rbbb && (lead === 'V1' || lead === 'V2')) v += 0.7 * L.p.rbbb * g(x, q0 + qrs * 0.95, 0.018);
      if (L.p.rbbb && (lead === 'I' || lead === 'V6')) v += -0.35 * L.p.rbbb * g(x, q0 + qrs * 0.95, 0.02);
    }
    const j = q0 + qrs;
    const tpk = j + 0.17 * qtScale;
    if (L.st) v += L.st * ss(j - 0.01, j + 0.02, x) * (1 - ss(tpk, tpk + 0.1 * qtScale, x));
    const tsig = (L.p.wide && (L.p === P.hyperk)) ? 0.035 : 0.05 * qtScale;
    let Ta = L.Ta;
    if (wide && !L.p.tm) Ta = -Math.sign(L.Ra + L.Sa || 1) * Math.abs(Ta) * 1.3;
    v += Ta * g(x, tpk, tsig);
    return v;
  }
  function baseline(lead, t, s) {
    const rh = s.rhythm;
    let v = 0;
    const lm = { II: 1, III: 0.8, aVF: 0.9, V1: 1, I: 0.4, aVL: 0.3, aVR: -0.6 }[lead];
    if (rh === 'afib' || rh === 'wpwaf') v += 0.04 * (lm || 0.5) * (Math.sin(t * 2 * Math.PI * 6.1) + 0.6 * Math.sin(t * 2 * Math.PI * 7.7 + 1) + 0.4 * Math.sin(t * 2 * Math.PI * 4.9 + 2));
    if (rh === 'aflut') { const ph = (t * 5) % 1; v += 0.18 * (lm == null ? 0.3 : lm) * (ph < 0.8 ? -ph / 0.8 + 0.5 : (ph - 0.8) / 0.2 - 0.5); }
    if (rh === 'vf' || rh === 'fvf') {
      const a = rh === 'vf' ? 0.55 : 0.14;
      const m = 0.6 + 0.4 * Math.sin(t * 0.7);
      v += a * m * (Math.sin(t * 2 * Math.PI * 4.6) + 0.7 * Math.sin(t * 2 * Math.PI * 6.3 + 1.3) + 0.45 * Math.sin(t * 2 * Math.PI * 3.1 + 0.4) + 0.3 * Math.sin(t * 2 * Math.PI * 8.2 + 2.2)) / 1.8;
    }
    if (rh === 'asys') v += 0.015 * Math.sin(t * 0.9) + 0.008 * Math.sin(t * 3.7);
    return v;
  }
  function ecgSample(sch, lead, t, s) {
    if (s.leadsOff) return null;
    let v = baseline(lead, t, s);
    const bs = sch.beats;
    for (let i = bs.length - 1; i >= 0; i--) { const x = t - bs[i].t0; if (x > 1.3) break; if (x >= -0.05) v += beatValue(bs[i], x, lead, s); }
    if (s.cpr) v += 1.1 * Math.sin(t * 2 * Math.PI * 1.85) + 0.35 * Math.sin(t * 2 * Math.PI * 3.7 + 0.6);
    v += (rnd() - 0.5) * 0.018;
    return v;
  }
  function plethSample(sch, t, s) {
    if (s.spo2Off) return null;
    let v = 0; const bs = sch.beats; const amp = clamp((s.sbp || 0) / 110, 0.15, 1.2);
    for (let i = bs.length - 1; i >= 0; i--) {
      const b = bs[i]; const x = t - b.t0 - (b.k === 'n' ? (b.noP ? 0.25 : 0.4) : 0.3);
      if (x > 1.2) break; if (!b.v || !b.perf || x < 0) continue;
      v += amp * (Math.min(1, x / 0.12) * Math.exp(-Math.max(0, x - 0.12) * 3.2) + 0.18 * g(x, 0.38, 0.05));
    }
    if (s.cpr) v += 0.5 * Math.max(0, Math.sin(t * 2 * Math.PI * 1.85));
    return v;
  }
  function co2Sample(sch, t, s) {
    if (s.co2Off) return null;
    const et = s.etco2 || 0;
    let v = 0; const br = sch.breaths;
    for (let i = br.length - 1; i >= 0; i--) {
      const b = br[i]; const x = t - b.t0; if (x < 0) continue; if (x > b.per) continue;
      const exp = Math.min(b.per * 0.62, 3.2), rise = s.cap === 'shark' ? exp * 0.55 : 0.12;
      if (x < exp) {
        const up = s.cap === 'shark' ? Math.pow(Math.min(1, x / rise), 0.6) : Math.min(1, x / rise);
        v = et * up * (0.93 + 0.07 * Math.min(1, x / exp));
      } else v = et * Math.max(0, 1 - (x - exp) / 0.12);
      if (s.cap === 'curare' && x > exp * 0.5 && x < exp * 0.65) v *= 0.7;
      break;
    }
    if (s.cpr && et > 0) v += Math.max(0, 1.5 * Math.sin(t * 2 * Math.PI * 1.85));
    return v;
  }
  function hrFrom(sch, s) {
    if (s.leadsOff) return null;
    const rh = s.rhythm;
    if (s.cpr) return null;
    if (rh === 'vf' || rh === 'fvf' || rh === 'asys') return null;
    const vb = sch.beats.filter(b => b.v && b.k !== 'p' && b.k !== 'spike');
    if (vb.length < 3) return s.pace && s.pace.on ? null : (s.hr || null);
    const n = Math.min(6, vb.length - 1); let sum = 0;
    for (let i = vb.length - n; i < vb.length; i++) sum += vb[i].t0 - vb[i - 1].t0;
    return Math.round(60 / (sum / n));
  }
  function perfusing(s) {
    if (PULSELESS_ONLY[s.rhythm]) return false;
    if (s.pace && s.pace.on) return s.pace.ma >= (s.capTh == null ? 60 : s.capTh) && s.capTh !== -1 && s.sbp > 0;
    return (s.sbp || 0) > 0;
  }

  // impedance respiration: chest rise and fall with each breath
  function respSample(sch, t, s) {
    if (s.leadsOff) return null;
    let v = 0; const br = sch.breaths;
    for (let i = br.length - 1; i >= 0; i--) {
      const b = br[i]; const x = t - b.t0; if (x < 0) continue;
      const insp = Math.min(b.per * 0.38, 1.5);
      if (x < insp) v = 0.5 - 0.5 * Math.cos(Math.PI * x / insp);
      else v = Math.exp(-(x - insp) * 4 / Math.max(0.6, b.per - insp));
      if (s.cap === 'shark') v *= 0.8;
      break;
    }
    const hr = Math.max(30, s.hr || 0); if (s.hr) v += 0.035 * Math.sin(t * 2 * Math.PI * hr / 60);
    if (s.cpr) v += 0.45 * Math.sin(t * 2 * Math.PI * 1.85);
    return v + (rnd() - 0.5) * 0.02;
  }
  // ---------- invasive pressures ----------
  function perfBeat(b) { return b.v && b.perf && b.k !== 'p' && b.k !== 'spike'; }
  function artSample(sch, t, s) {
    const sbp = s.sbp || 0, dbp = s.dbp || 0; let v = null;
    if (sbp > 0) {
      const bs = sch.beats; let shp = 0;
      for (let i = bs.length - 1; i >= 0; i--) {
        const b = bs[i]; const x = t - b.t0 - (b.k === 'n' ? (b.noP ? 0.12 : 0.24) : 0.12);
        if (x > 2) break; if (!perfBeat(b) || x < 0) continue;
        let y;
        if (x < 0.09) y = Math.sin((x / 0.09) * Math.PI / 2);
        else if (x < 0.3) y = 1 - 0.42 * ((x - 0.09) / 0.21);
        else if (x < 0.34) y = 0.58 - 0.06 * Math.sin(((x - 0.3) / 0.04) * Math.PI);
        else if (x < 0.4) y = 0.58 + 0.05 * Math.sin(((x - 0.34) / 0.06) * Math.PI);
        else { const rr = 60 / Math.max(30, s.hr || 70), f = Math.max(0, 1 - (x - 0.4) / Math.max(0.15, rr - 0.44)); y = 0.58 * (Math.exp(2.2 * f) - 1) / (Math.exp(2.2) - 1); }
        shp = Math.max(shp, y);
      }
      v = dbp + (sbp - dbp) * shp;
    } else v = 6 + 1.5 * Math.sin(t * 0.8);
    if (s.cpr) v = Math.max(v, 12 + 48 * Math.pow(Math.max(0, Math.sin(t * 2 * Math.PI * 1.85)), 1.6));
    return v + (rnd() - 0.5) * 0.6;
  }
  function cvpSample(sch, t, s) {
    const c = s.cvp == null ? 8 : s.cvp; let v = c;
    const bs = sch.beats;
    for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; const x = t - b.t0; if (x > 1.2) break; if (!b.v || x < 0) continue; if (b.k === 'n' && !b.noP) v += 1.6 * g(x, 0.12, 0.04); if (b.k !== 'p' && b.k !== 'spike') v += 0.9 * g(x, 0.32, 0.04) + 1.2 * g(x, 0.62, 0.07); }
    const rr = Math.max(4, s.rr || 12); v -= 1.2 * Math.sin(t * 2 * Math.PI * rr / 60);
    if (s.cpr) v += 10 * Math.max(0, Math.sin(t * 2 * Math.PI * 1.85));
    return v + (rnd() - 0.5) * 0.3;
  }
  function icpSample(sch, t, s) {
    const c = s.icp == null ? 10 : s.icp; let v = c; const k = 1 + c / 25;
    const bs = sch.beats;
    for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; const x = t - b.t0 - 0.25; if (x > 1.2) break; if (!perfBeat(b) || x < 0) continue; v += k * (2.2 * g(x, 0.06, 0.03) + (c > 20 ? 2.6 : 1.4) * g(x, 0.16, 0.04) + 0.9 * g(x, 0.3, 0.04)); }
    const rr = Math.max(4, s.rr || 12); v += 0.8 * Math.sin(t * 2 * Math.PI * rr / 60);
    return v + (rnd() - 0.5) * 0.3;
  }
  // ST deviation (mm) at J+40 ms for one lead; null when not measurable
  const NO_ST = { vf: 1, fvf: 1, asys: 1, vt: 1, tdp: 1, agonal: 1, pvt: 1 };
  function stDev(s, lead) {
    if (NO_ST[s.rhythm] || (s.pace && s.pace.on)) return null;
    const pat = P[s.pattern] || P.normal;
    const b = { k: 'n', t0: 0, v: 1, perf: 1, pr: 0.16, wide: s.wide };
    const wide = (s.wide || pat.wide || pat.lbbb) ? 1 : 0; const qrs = wide ? 0.14 : (pat.rbbb ? 0.12 : 0.085);
    const j = 0.16 + qrs; const base = beatValue(b, 0.13, lead, s);
    return Math.round((beatValue(b, j + 0.04, lead, s) - base) * 100) / 10;
  }
  // build a static 10-second 12-lead
  function twelveLead(s, leads) {
    const st = Object.assign({}, s, { cpr: 0, leadsOff: 0 });
    if (st.pace) st.pace = Object.assign({}, st.pace);
    const sch = new Scheduler(() => st);
    const fs = 250, dur = 10.2; const out = {};
    sch.advance(dur, true);
    const all = sch.beats.slice();
    leads.forEach(L => {
      const arr = new Float32Array(Math.round(fs * 10));
      for (let i = 0; i < arr.length; i++) {
        const t = 0.1 + i / fs; let v = baseline(L, t, st);
        for (let k = 0; k < all.length; k++) { const x = t - all[k].t0; if (x >= -0.05 && x <= 1.3) v += beatValue(all[k], x, L, st); }
        v += (rnd() - 0.5) * 0.012; arr[i] = v;
      }
      out[L] = arr;
    });
    out._beats = all;
    return out;
  }
  G.ECG = { respSample, artSample, cvpSample, icpSample, stDev, LEADS, PATTERNS: P, RHYTHMS: RH, Scheduler, ecgSample, plethSample, co2Sample, hrFrom, perfusing, twelveLead, PULSELESS_ONLY };
})(window);
