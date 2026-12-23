/* KFD Sim Monitor — Practice mode.
   The student runs a scenario alone; the patient responds automatically to what is done on the monitor
   (shocks, sync cardioversion, pacing, CPR, 12/15-lead) and to drugs/interventions logged with Event.
   Outcomes are randomized: the same energy or drug can work one time and fail the next.
   Treatment expectations follow the 2026 KFD EMS Treatment Protocols. */
(function () {
  'use strict';
  const K = window.KFDSIM; if (!K || !K.startPractice) return;
  const M = K.M, LS = K.LS;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BANK = self.KFD_PRACTICE || [];
  const roll = p => Math.random() < p;
  const rr = (a, b) => a + Math.random() * (b - a);
  const mmss = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const REF = {
    vf: 'Cardiac arrest p44–47', pea: 'Cardiac arrest p44–47 (reversible causes)', tdp: 'Wide-complex tachycardia p55; arrest p44–47', svt: 'Narrow-complex tachycardia p54', af: 'AFib / flutter p51', vt: 'Wide-complex tachycardia p55',
    brady: 'Bradycardia p52; hyperkalemia p68', stemi: 'ACS p48; arrhythmia reference p50', opioid: 'Airway p31; arrest reversible causes p44–47', hypogly: 'Diabetic p65', anaph: 'Allergic reaction p59', shock: 'Non-traumatic shock p72',
    tpx: 'Needle decompression p110; respiratory distress p34', resp: 'Respiratory distress p34; CPAP p33', hypovf: 'Hypothermia p67; arrest p44–47', wpwaf: 'Narrow tach p54 (no adenosine in WPW); AFib p51', tca: 'Wide-complex tachycardia p55 (no amiodarone for TCA)', stach: 'Narrow tach p54 (adenosine not for febrile/septic); shock p72',
    airway: 'Airway management p30–32; i-gel p38; RSI p40–41; needle cricothyrotomy p109; surgical cricothyrotomy p113'
  };

  // ================= run state =================
  let R = null;
  const now = () => R ? (performance.now() - R.t0) / 1000 : 0;
  const S = () => M.p;
  const adult = () => R.sc.a === 'adult';
  function setP(part, ramp) { M.apply(Object.assign({}, M.p, part), ramp || 0); hud(); }
  function say(txt, quiet) { R.status.unshift({ t: now(), txt }); const last = R.log[R.log.length - 1]; if (!last || last.txt !== txt) R.log.push({ t: now(), kind: 'say', txt }); if (!quiet) M.banner(txt); hud(); }
  function log(kind, txt, data) { R.log.push({ t: now(), kind, txt, data: data || {} }); }
  function err(txt) { if (!R.err.some(e => e.txt === txt)) R.err.push({ t: now(), txt }); log('err', '⚠ ' + txt); }
  function after(sec, fn, key) { R.timers.push({ at: now() + sec, fn, key }); }
  function cancel(key) { R.timers = R.timers.filter(t => t.key !== key); }
  const count = re => R.log.filter(l => l.kind === 'drug' && re.test(l.txt)).length;
  const given = re => count(re) > 0;
  const firstT = re => { const l = R.log.find(l => l.kind === 'drug' && re.test(l.txt)); return l ? l.t : null; };
  const did = kind => R.log.some(l => l.kind === kind);
  const firstKind = kind => { const l = R.log.find(l => l.kind === kind); return l ? l.t : null; };
  const RX = {
    epi: /^Epinephrine (1 mg|0\.01 mg\/kg)$/, epiIM: /^Epinephrine (0\.5 mg IM|0\.01 mg\/kg IM)$/, amio300: /^Amiodarone 300 mg$/, amio150: /^Amiodarone 150 mg$/, amioPed: /^Amiodarone 5 mg\/kg$/, amio: /^Amiodarone/,
    mg: /^Magnesium/, bicarb: /^Sodium bicarbonate/, calcium: /^Calcium/, atropine: /^Atropine/, adenosine: /^Adenosine/, pde: /^Push-dose epi/,
    nalox: /^Naloxone/, dex: /^(Dextrose|D50|Oral glucose)/, oral: /^Oral glucose/, ns: /^(Normal saline|Lactated Ringer)/, lr: /^Lactated Ringer/, asa: /^Aspirin/, ntg: /^Nitroglycerin/, fent: /^Fentanyl/,
    neb: /^Albuterol/, methyl: /^Methylpred/, diph: /^Diphenhydramine/, sed: /^(Midazolam|Etomidate|Ketamine)/, ket: /^Ketamine/,
    access: /^(IO access|IV access)$/, airway: /^(Advanced airway|BVM ventilation|Intubation \(ETT \+ bougie\)|i-gel|Surgical cricothyrotomy|Needle cricothyrotomy)$/, adv: /^(Advanced airway|Intubation \(ETT \+ bougie\)|i-gel|Surgical cricothyrotomy|Needle cricothyrotomy)$/,
    bvm: /^(BVM ventilation|Oxygen|Advanced airway|Intubation \(ETT \+ bougie\)|i-gel|Surgical cricothyrotomy|Needle cricothyrotomy)$/, o2: /^(Oxygen|BVM ventilation|CPAP|Advanced airway|Pre-oxygenation \(NRB \+ NC\))$/,
    ett: /^(Intubation \(ETT \+ bougie\)|Advanced airway)$/, igel: /^i-gel$/, scric: /^Surgical cricothyrotomy$/, ncric: /^Needle cricothyrotomy$/, preox: /^Pre-oxygenation \(NRB \+ NC\)$/, suction: /^Suction$/, opa: /^OPA\/NPA$/, conf: /^Tube confirmed \(waveform EtCO2\)$/,
    induct: /^(Ketamine 2 mg\/kg|Etomidate 0\.3 mg\/kg|Etomidate 10 mg)$/, para: /^(Rocuronium 1 mg\/kg|Vecuronium 0\.1 mg\/kg)$/, midaz: /^Midazolam/, etom: /^Etomidate/, ketRSI: /^Ketamine 2 mg\/kg$/,
    needle: /^Needle decompression$/, cpap: /^CPAP$/, vals: /^Modified Valsalva$/, rewarm: /^Active rewarming$/, olmcp: /^OLMCP consult$/
  };
  const isAct = re => R.log.some(l => (l.kind === 'drug' || l.kind === 'act') && re.test(l.txt));

  // ================= arrest sub-engine =================
  function arrest(kind, rhythm, why) {
    const p = R.sc.p;
    R.ar = { kind, since: now(), cprAcc: 0, shocks: R.ar ? R.ar.shocks : 0, base: p.base != null ? p.base : 0.35 };
    R.pulse = false; R.everArrest = true; if (R.firstArrestT == null) R.firstArrestT = now();
    setP({ rhythm, hr: rhythm === 'vt' || rhythm === 'tdp' ? Math.round(rr(170, 220)) : kind === 'pea' ? Math.max(20, Math.round(S().hr * 0.7) || 30) : 0, sbp: 0, dbp: 0, spo2: 0, spo2Off: 1, rr: 0, etco2: R.cpr ? (p.cprCo2 || 16) : 8 }, 2);
    if (why) say(why);
    log('state', `Pulseless — ${kind === 'shock' ? 'shockable' : 'non-shockable'} (${rhythm})`);
  }
  function rosc(v, why) {
    const p = R.sc.p; const r = Object.assign({ rhythm: 'st', hr: 100, sbp: 96, dbp: 58, spo2: 92, etco2: 40 }, v || p.rosc || p.post || {});
    R.ar = null; R.pulse = true; R.rosc = (R.rosc || 0) + 1; R.roscT = now(); R.outcome = 'ROSC';
    setP({ rhythm: r.rhythm, hr: r.hr, sbp: r.sbp, dbp: r.dbp, spo2: r.spo2, spo2Off: 0, rr: R.adv ? 0 : Math.round(rr(4, 10)), etco2: r.etco2, pattern: (p.pattern || r.pattern || S().pattern) }, 3);
    log('state', 'Organized rhythm with a pulse (ROSC)');
    say(why || 'Organized rhythm on the monitor — check for a pulse', false);
    if (p.rearrest && !given(RX.amio) && roll(p.rearrest)) after(rr(60, 180), () => { if (R.pulse) { arrest('shock', 'vf', 'Re-arrest: VF on the monitor'); R.outcome = 'Re-arrest'; } }, 'rearrest');
  }
  function shockArrest(m) {
    const a = R.ar, p = R.sc.p, s = S(); a.shocks++; R.shockN = (R.shockN || 0) + 1;
    const prevShock = R.log.filter(l => l.kind === 'shock').slice(-2, -1)[0]; if (prevShock && now() - prevShock.t < 90 && !R.stackNoted) { R.stackNoted = 1; log('note', 'Shocks less than 2 minutes apart — give 2 minutes of CPR between rhythm checks'); }
    const shockable = a.kind === 'shock';
    if (!shockable) { err(`Shock delivered to a non-shockable rhythm (${ECG.RHYTHMS[s.rhythm] || s.rhythm})`); return; }
    if (R.sc.x === 'hypovf' && a.shocks > 1) err('More than one shock in a hypothermic arrest (KFD p67: one shock, then OLMCP)');
    let eff = 1;
    if (adult()) { if (m.energy < 200) { eff = 0.5; err(`Low defibrillation energy (${m.energy} J) — KFD adult VF/pVT is 360 J`); } }
    else { const jkg = m.energy / R.sc.wt; const want = a.shocks === 1 ? 2 : 4; if (jkg < want * 0.6) { eff = 0.6; err(`Low pediatric energy (${jkg.toFixed(1)} J/kg) — KFD is 2 J/kg, then 4 J/kg`); } if (jkg > 10) err(`Pediatric energy too high (${jkg.toFixed(1)} J/kg)`); }
    let P = a.base + 0.12 * Math.min(count(RX.epi), 2) + (given(RX.amio300) || given(RX.amioPed) ? 0.18 : 0) + (given(RX.amio150) ? 0.06 : 0) + 0.04 * Math.min(a.shocks - 1, 3);
    if (p.refr && !given(RX.amio)) P = Math.min(P, 0.12);
    if (s.rhythm === 'tdp' && given(RX.mg)) P += 0.2;
    if (R.sc.x === 'hypovf') P = isAct(RX.rewarm) ? 0.15 : 0.06;
    P = Math.min(0.85, P) * eff;
    log('calc', `Shock success chance ${(P * 100).toFixed(0)}%`);
    after(2.5, () => {
      if (!R.ar) return;
      if (roll(P)) { if (roll(0.78)) rosc(); else { R.ar.kind = 'pea'; setP({ rhythm: pick(['nsr', 'junc', 'idio']), hr: Math.round(rr(40, 80)) }, 0); log('state', 'Organized rhythm without a pulse (PEA) after shock'); say('Organized rhythm after the shock — check for a pulse'); } }
      else if (roll(0.12)) { R.ar.kind = 'pea'; setP({ rhythm: 'asys', hr: 0 }, 0); log('state', 'Asystole after shock'); say('Rhythm changed after the shock'); }
      else { log('state', 'Shock did not convert'); say('No change after the shock — resume CPR'); }
    });
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function rhythmCheck() {
    // a 2-minute cycle of CPR just ended (CPR paused after ≥90 s of compressions)
    const a = R.ar, p = R.sc.p; if (!a || a.kind !== 'pea') { if (a) a.cprAcc = 0; return; }
    a.cprAcc = 0;
    const recentEpi = R.log.some(l => l.kind === 'drug' && RX.epi.test(l.txt) && now() - l.t < 330);
    const fixed = causeFixed();
    let P = (p.base || 0.05) + (recentEpi ? 0.08 : 0) + (fixed ? (p.fixedP || 0.5) : 0) + (isAct(RX.adv) ? 0.02 : 0);
    if (p.cause && p.cause !== 'unknown' && !fixed) P = Math.min(P, 0.06);
    if (R.sc.x === 'hypovf') P = isAct(RX.rewarm) ? 0.08 : 0.02;
    log('calc', `Rhythm-check ROSC chance ${(P * 100).toFixed(0)}%`);
    if (roll(P)) rosc(null, 'Organized rhythm at the rhythm check — check for a pulse');
    else if (p.toVF && roll(p.toVF)) { a.kind = 'shock'; setP({ rhythm: 'vf', hr: 0 }, 0); log('state', 'Converted to VF'); say('Rhythm check: rhythm has changed'); }
  }
  function causeFixed() {
    const c = R.sc.p.cause; if (!c) return false;
    return { hyperk: given(RX.calcium), opioid: given(RX.nalox), hypovol: given(RX.ns), hypogly: given(RX.dex), tension: isAct(RX.needle), ccb: given(RX.calcium), hypoxia: isAct(RX.bvm), unknown: count(RX.epi) >= 1 }[c];
  }

  // ================= archetype handlers =================
  // sync / unsync cardioversion success tables by energy (adult); peds use J/kg
  const TBL = { svt: [[50, .5], [100, .75], [120, .8], [150, .85], [200, .92], [300, .95]], af: [[100, .55], [120, .6], [150, .7], [200, .82], [300, .88], [360, .9]], flut: [[50, .7], [100, .85], [200, .95]], vt: [[100, .65], [120, .68], [150, .75], [200, .85], [300, .9], [360, .92]] };
  const tbl = (t, e) => { let p = t[0][1] * (e / t[0][0]); t.forEach(([j, v]) => { if (e >= j) p = v; }); return Math.max(0.05, Math.min(0.97, p)); };
  function convert(post, why) {
    const p = R.sc.p; const v = Object.assign({}, post || p.post);
    R.converted = true; R.outcome = R.outcome && R.outcome !== 'Converted' ? R.outcome + ' → converted' : 'Converted';
    cancel('lose'); cancel('worse');
    setP(Object.assign({ spo2Off: 0 }, v, { rhythm: v.rhythm || 'nsr' }), 4);
    log('state', `Converted to ${ECG.RHYTHMS[v.rhythm || 'nsr'] || v.rhythm}`); say(why || 'Rhythm converted — reassess the patient');
  }
  function cardiovert(m, table, k) {
    const s = S(), p = R.sc.p;
    if (!m.sync) {
      err('Unsynchronized shock on a patient with a pulse — synchronize for cardioversion');
      if (roll(0.25)) { after(2, () => arrest('shock', 'vf', 'The shock fell on the T wave — VF on the monitor')); return; }
    }
    if (p.conscious && !given(RX.sed) && !R.sedNoted) { R.sedNoted = 1; log('note', 'Cardioversion without sedation on a conscious patient'); }
    let e = m.energy; if (!adult()) e = (m.energy / R.sc.wt) * 50; // map J/kg onto the adult table (1 J/kg ≈ 50 J)
    let P = tbl(table, e) * (k || 1) * (m.sync ? 1 : 0.8);
    log('calc', `Cardioversion success chance ${(P * 100).toFixed(0)}% at ${m.energy} J`);
    after(2, () => { if (R.converted || R.ar) return; if (roll(P)) convert(null, `Converted after ${m.sync ? 'synchronized ' : ''}cardioversion at ${m.energy} J`); else { log('state', `No conversion at ${m.energy} J`); say(`No conversion at ${m.energy} J — consider the next energy level`); } });
  }
  function worsen(dSbp, why) { const s = S(); setP({ sbp: Math.max(40, s.sbp - dSbp), dbp: Math.max(22, s.dbp - Math.round(dSbp * 0.6)), spo2: Math.max(70, s.spo2 - 3) }, 20); say(why); log('state', why); }
  function scheduleLose(fn) { const p = R.sc.p; if (p.loseT) after(p.loseT, fn, 'lose'); }

  const A = {};
  // ---- arrests ----
  A.vf = { init() { arrest('shock', R.sc.s.rhythm); } };
  A.hypovf = A.vf;
  A.pea = { init() { arrest('pea', R.sc.s.rhythm); } };
  // ---- torsades ----
  A.tdp = {
    init() { if (!R.sc.p.pulse) arrest('shock', 'tdp'); else scheduleLose(() => { if (!R.converted) arrest('shock', 'tdp', 'Patient became pulseless'); }); },
    shock(m) { if (R.ar) return shockArrest(m); if (m.sync) err('Synchronized cardioversion for polymorphic VT — use unsynchronized defibrillation'); const P = (m.sync ? 0.3 : R.sc.p.shockP) * (given(RX.mg) ? 1.2 : 1); log('calc', `Shock success chance ${(Math.min(.95, P) * 100).toFixed(0)}%`); after(2, () => { if (roll(P)) convert(); else say('Still torsades after the shock'); }); },
    drug(n) { if (RX.mg.test(n)) after(rr(60, 100), () => { if (R.ar) return; if (!R.converted && roll(R.sc.p.mgP)) convert(null, 'Torsades stopped after magnesium'); else if (!R.converted) say('Torsades continues — magnesium given'); }); if (RX.amio.test(n)) log('note', 'Amiodarone given for torsades (magnesium is the KFD drug)'); }
  };
  // ---- SVT ----
  A.svt = {
    init() { scheduleLose(() => { if (!R.converted) worsen(14, 'Patient getting worse: more confused, BP falling'); }); },
    act(n) { if (RX.vals.test(n)) { if (!R.sc.p.conscious) { log('note', 'Valsalva on a patient who cannot follow commands'); return; } after(15, () => { if (!R.converted && roll(R.sc.p.valsP)) convert(null, 'Converted with modified Valsalva'); else say('No change with Valsalva'); }); } },
    drug(n) {
      if (RX.adenosine.test(n)) {
        const k = count(RX.adenosine); if (k > 2) { err('More than 2 doses of adenosine'); return; }
        if (!adult()) { const want = k === 1 ? /0\.1 mg\/kg/ : /0\.2 mg\/kg/; if (!want.test(n)) err(`Pediatric adenosine dose: KFD is 0.1 mg/kg, then 0.2 mg/kg (dose ${k} given as "${n}")`); }
        else if (!/12 mg/.test(n)) err('Adult adenosine is 12 mg rapid push, repeat 12 mg');
        const hr0 = S().hr, rh0 = S().rhythm;
        after(rr(10, 18), () => { if (R.converted || R.ar) return; setP({ rhythm: 'junc', hr: 28 }, 0); say('Brief pause on the monitor', true);
          after(4, () => { if (R.converted || R.ar) return; if (roll(R.sc.p.adenP[Math.min(k, 2) - 1])) convert(null, 'Converted after adenosine'); else { setP({ rhythm: rh0, hr: hr0 }, 0); say('SVT returned after adenosine'); } }); });
      }
      if (RX.amio.test(n)) log('note', 'Amiodarone for narrow-complex SVT is not in the KFD narrow-tach protocol');
    },
    shock(m) { if (R.ar) return shockArrest(m); if (R.converted) { err('Shock after the rhythm had converted'); return; } if (R.sc.p.stable) log('note', 'Cardioversion on a stable SVT patient (Valsalva/adenosine first)'); cardiovert(m, TBL.svt, R.sc.p.k); }
  };
  // ---- AFib / flutter ----
  A.af = {
    init() { scheduleLose(() => { if (!R.converted) worsen(14, 'Patient getting worse: BP falling, more short of breath'); }); },
    drug(n) {
      if (RX.adenosine.test(n)) { err('Adenosine given for AFib/flutter (KFD: not for AF/flutter)'); const s = S(); after(12, () => { if (R.converted) return; const h = s.hr; setP({ hr: Math.round(h / 2) }, 0); say('Rate slowed briefly — underlying ' + (R.sc.p.flutter ? 'flutter waves' : 'fibrillation') + ' visible', true); after(6, () => { if (!R.converted) setP({ hr: h }, 0); }); }); }
      if (RX.amio.test(n)) { if (count(RX.amio) > 1) { err('Second dose of amiodarone for AFib (KFD: one dose)'); return; } if (!R.sc.p.stable) log('note', 'Amiodarone for unstable AFib (KFD: synchronized cardioversion)'); const p = R.sc.p; after(90, () => { if (R.converted || R.ar) return; setP({ hr: Math.round(S().hr * p.amioRate), sbp: S().sbp + 8, dbp: S().dbp + 4 }, 120); say('Rate slowing during the amiodarone infusion', true); log('state', 'Rate control after amiodarone'); R.rateCtl = true; }); after(260, () => { if (!R.converted && !R.ar && roll(p.amioConv)) convert(null, 'Converted to sinus during amiodarone'); }); }
    },
    shock(m) { if (R.ar) return shockArrest(m); if (R.converted) { err('Shock after the rhythm had converted'); return; } if (R.sc.p.stable) log('note', 'Cardioversion on a stable AFib/flutter patient (KFD: amiodarone 150 mg)'); cardiovert(m, R.sc.p.flutter ? TBL.flut : TBL.af, R.sc.p.k); }
  };
  A.wpwaf = {
    init() { scheduleLose(() => { if (!R.converted) worsen(14, 'Patient getting worse'); }); },
    drug(n) { if (RX.adenosine.test(n)) { err('Adenosine in pre-excited AFib (WPW) — can cause VF'); if (roll(0.45)) after(12, () => arrest('shock', 'vf', 'VF after adenosine')); } if (RX.amio.test(n)) log('note', 'Amiodarone in pre-excited AFib — use synchronized cardioversion / OLMCP'); },
    shock(m) { if (R.ar) return shockArrest(m); if (R.converted) return; cardiovert(m, TBL.af, R.sc.p.k); }
  };
  // ---- VT with a pulse ----
  A.vt = {
    init() { scheduleLose(() => { if (!R.converted) arrest('shock', 'vt', 'Patient lost pulses — pulseless VT'); }); },
    drug(n) { if (RX.amio.test(n)) { const k = count(RX.amio); if (k > 2) { err('More than two doses of amiodarone for VT with a pulse'); return; } if (!/150/.test(n) && adult()) err('Amiodarone for VT with a pulse is 150 mg over 10 min'); after(rr(100, 160), () => { if (!R.converted && !R.ar && roll(R.sc.p.amioP[Math.min(k, 2) - 1])) convert(null, 'Converted during amiodarone'); else if (!R.converted && !R.ar) say('Still VT after amiodarone'); }); } if (RX.adenosine.test(n)) log('note', 'Adenosine for wide-complex tachycardia'); },
    shock(m) { if (R.ar) return shockArrest(m); if (R.converted) { err('Shock after the rhythm had converted'); return; } cardiovert(m, TBL.vt, R.sc.p.k); }
  };
  // ---- bradycardia ----
  const capturing = () => { const d = M.dev.pace; return d.on && d.ma >= (S().capTh || 60) && S().capTh !== -1 && d.rate >= 50; };
  A.brady = {
    init() { R.base = { sbp: S().sbp, dbp: S().dbp }; scheduleLose(() => { if (!R.fixed && !capturing()) { worsen(12, 'Patient getting worse: HR and BP falling'); setP({ hr: Math.max(20, S().hr - 6) }, 20); after(240, () => { if (!R.fixed && !capturing()) arrest('pea', S().rhythm === 'avb3' ? 'idio' : 'sb', 'Patient lost pulses'); }, 'worse'); } }); },
    fix(why) { R.fixed = true; cancel('lose'); cancel('worse'); convert(Object.assign({}, R.sc.p.post), why); R.outcome = 'Rate and BP improved'; },
    drug(n) {
      const p = R.sc.p;
      if (RX.atropine.test(n)) { const k = count(RX.atropine); if (adult() && k > 3) err('Atropine over 3 mg'); if (!adult() && !/0\.02/.test(n)) err('Pediatric atropine is 0.02 mg/kg (min 0.1 mg)'); after(rr(30, 50), () => { if (R.fixed || R.ar) return; if (roll(p.atrP)) A.brady.fix('Heart rate came up after atropine'); else say('No response to atropine'); }); }
      if (RX.calcium.test(n) && p.kind === 'hyperk') after(rr(40, 70), () => { if (R.fixed || R.ar) return; if (roll(p.caP + (given(RX.bicarb) ? 0.1 : 0) + (given(RX.neb) ? 0.05 : 0))) { setP({ pattern: 'normal' }, 0); A.brady.fix('QRS narrowing and rate improving after calcium'); } else { setP({ hr: S().hr + 6 }, 20); say('Slight improvement after calcium'); } });
      if (RX.pde.test(n)) { if (R.ar) return; const s = S(); setP({ sbp: s.sbp + 14, dbp: s.dbp + 8, hr: s.hr + 6 }, 15); say('BP up after push-dose epi', true); after(200, () => { if (!R.fixed && !R.ar && !capturing()) setP({ sbp: Math.max(R.base.sbp, S().sbp - 14), dbp: Math.max(R.base.dbp, S().dbp - 8) }, 30); }); }
      if (RX.ns.test(n) && !R.ar) setP({ sbp: S().sbp + 6, dbp: S().dbp + 3 }, 30);
      if (RX.epi.test(n) && !adult() && !R.ar) after(40, () => { if (!R.fixed && roll(0.7)) A.brady.fix('Heart rate came up after epinephrine'); });
    },
    act(n) { if (R.sc.p.kind === 'peds' && RX.bvm.test(n)) after(rr(20, 40), () => { if (!R.fixed && !R.ar && roll(R.sc.p.oxyP)) A.brady.fix('Heart rate improving with oxygenation/ventilation'); }); },
    pace() {
      if (R.fixed || R.ar) return; const p = R.sc.p, cap = capturing();
      if (cap && !R.captured) { R.captured = true; R.capT = now(); log('state', `Electrical capture at ${M.dev.pace.ma} mA`); say('Electrical capture — confirm with a pulse', true); after(12, () => { if (capturing()) { setP({ sbp: p.paceBP[0], dbp: p.paceBP[1] }, 15); R.outcome = 'Paced with capture'; cancel('lose'); cancel('worse'); } }, 'capbp'); if (!given(RX.sed) && p.conscious) log('note', 'Pacing a conscious patient without sedation (KFD: ketamine 25 mg)'); }
      if (!cap && R.captured) { R.captured = false; cancel('capbp'); setP({ sbp: R.base.sbp, dbp: R.base.dbp }, 10); log('state', 'Capture lost'); say('Capture lost', true); }
    },
    shock(m) { if (R.ar) return shockArrest(m); err('Shock delivered to a bradycardic patient'); }
  };
  // ---- STEMI ----
  A.stemi = {
    init() { const p = R.sc.p; if (p.vfAt) after(p.vfAt, () => { if (!R.ar) arrest('shock', 'vf', 'Sudden collapse — VF on the monitor'); }); },
    drug(n) {
      const p = R.sc.p, s = S();
      if (RX.ntg.test(n)) { let bad = ''; if (p.rvi) bad = 'Nitroglycerin with right ventricular infarct'; else if (p.pde5) bad = 'Nitroglycerin within 48 h of a PDE5 inhibitor'; else if (s.sbp < 100) bad = `Nitroglycerin with SBP ${s.sbp} (KFD: SBP >100, 90–100 needs OLMCP)`; else if (!did('12lead') && !did('15lead')) bad = 'Nitroglycerin before a 12-lead'; if (!given(RX.fent)) log('note', 'NTG before fentanyl (KFD: NTG if pain persists after fentanyl)');
        if (bad) { err(bad); after(45, () => { if (R.ar) return; const d = p.rvi || p.pde5 ? p.ntgDrop : 0.15; setP({ sbp: Math.round(S().sbp * (1 - d)), dbp: Math.round(S().dbp * (1 - d)), hr: S().hr + 10 }, 40); say('Patient lightheaded, BP falling after nitroglycerin'); }); }
        else after(90, () => { if (!R.ar) say('Pain decreasing after nitroglycerin', true); }); }
      if (RX.fent.test(n)) after(120, () => { if (!R.ar) say('Pain improving after fentanyl', true); });
      if (RX.ns.test(n) && !R.ar) setP({ sbp: S().sbp + 10, dbp: S().dbp + 5 }, 40);
      if (R.ar) arrestDrug(n);
    },
    shock(m) { if (R.ar) return shockArrest(m); err('Shock delivered to a patient with a pulse'); }
  };
  // ---- opioid ----
  A.opioid = {
    init() { const p = R.sc.p; if (p.arrestAt) after(p.arrestAt, () => { if (!R.fixed && !isAct(RX.bvm)) { R.sc.p.cause = 'opioid'; R.sc.p.fixedP = 0.6; arrest('pea', 'sb', 'Patient stopped breathing and lost pulses'); } }, 'lose'); },
    act(n) { if (RX.bvm.test(n) && !R.fixed && !R.ar) { setP({ spo2: Math.max(S().spo2, 95), etco2: 46 }, 30); say('SpO2 improving with ventilation', true); cancel('lose'); } },
    drug(n) { const p = R.sc.p; if (RX.nalox.test(n) && !R.ar) after(rr(60, 90), () => { if (R.fixed || R.ar) return; if (count(RX.nalox) >= p.doses) { R.fixed = true; R.outcome = 'Breathing restored'; setP(Object.assign({}, p.post), 30); say('Patient waking up and breathing on own'); } else { setP({ rr: S().rr + 4, spo2: Math.min(99, S().spo2 + 4), etco2: Math.max(40, S().etco2 - 8) }, 30); say('Slight improvement — still breathing slowly'); } }); if (R.ar) arrestDrug(n); }
  };
  // ---- hypoglycemia ----
  A.hypogly = {
    drug(n) { const p = R.sc.p; if (RX.dex.test(n)) { if (RX.oral.test(n) && !p.swallow) err('Oral glucose to a patient who cannot protect the airway / swallow'); after(rr(60, 110), () => { if (R.fixed) return; R.fixed = true; R.bgl = p.post.bgl; R.outcome = 'Mental status restored'; setP({ hr: p.post.hr }, 40); say('Patient waking up, answering questions'); }); } }
  };
  // ---- anaphylaxis ----
  A.anaph = {
    init() { scheduleLose(() => { if (!given(RX.epiIM)) { worsen(12, 'Getting worse: more swelling, BP falling'); after(240, () => { if (!given(RX.epiIM) && !R.ar) { R.sc.p.cause = 'hypovol'; R.sc.p.fixedP = 0.4; arrest('pea', 'st', 'Patient lost pulses'); } }, 'worse'); } }); },
    drug(n) {
      const p = R.sc.p; if (R.ar) return arrestDrug(n);
      if (RX.epiIM.test(n)) { cancel('lose'); cancel('worse'); after(rr(60, 90), () => { if (R.fixed || R.ar) return; if (count(RX.epiIM) >= p.epiDoses) { R.fixed = true; R.outcome = 'Improved'; setP(Object.assign({}, p.post), 40); say('Breathing easier, BP improving'); } else { setP({ sbp: S().sbp + 10, dbp: S().dbp + 6, spo2: Math.min(99, S().spo2 + 3) }, 30); say('Some improvement after epinephrine'); after(180, () => { if (!R.fixed && !R.ar) worsen(8, 'Symptoms returning'); }, 'relapse'); } }); }
      if (RX.epi.test(n) && adult()) err('IV epinephrine 1 mg (arrest dose) given to a patient with a pulse');
      if (RX.ns.test(n)) setP({ sbp: S().sbp + 7, dbp: S().dbp + 4 }, 40);
      if (RX.pde.test(n)) { setP({ sbp: S().sbp + 12, dbp: S().dbp + 6 }, 15); after(200, () => { if (!R.fixed && !R.ar) setP({ sbp: S().sbp - 10, dbp: S().dbp - 5 }, 30); }); }
      if (RX.neb.test(n) && p.wheeze) setP({ spo2: Math.min(99, S().spo2 + 2) }, 40);
    },
    shock(m) { if (R.ar) return shockArrest(m); err('Shock delivered to a patient with a pulse'); }
  };
  // ---- shock ----
  A.shock = {
    drug(n) { const p = R.sc.p; if (RX.ns.test(n)) { const k = count(RX.ns); if (k > 4) { log('note', 'More than 2 L of fluid'); return; } setP({ sbp: S().sbp + p.perBolus[0], dbp: S().dbp + p.perBolus[1], hr: S().hr - 5 }, 60); if (k >= 3 && !R.fixed) { R.fixed = true; R.outcome = 'BP improved with fluids'; after(70, () => setP(Object.assign({}, p.post), 60)); } }
      if (RX.pde.test(n)) { setP({ sbp: S().sbp + 12, dbp: S().dbp + 6 }, 15); after(200, () => { if (!R.fixed) setP({ sbp: S().sbp - 10, dbp: S().dbp - 5 }, 30); }); } }
  };
  // ---- tension pneumothorax ----
  A.tpx = {
    init() { scheduleLose(() => { if (!isAct(RX.needle)) { R.sc.p.cause = 'tension'; R.sc.p.fixedP = 0.6; arrest('pea', 'st', 'Patient lost pulses'); } }); },
    act(n) { if (RX.needle.test(n)) { if (R.ar) return; after(15, () => { if (R.fixed) return; R.fixed = true; R.outcome = 'Improved after decompression'; cancel('lose'); setP(Object.assign({}, R.sc.p.post), 25); say('Rush of air — breathing easier, BP improving'); }); } },
    drug(n) { if (R.ar) arrestDrug(n); }
  };
  // ---- respiratory ----
  A.resp = {
    init() { scheduleLose(() => { if (!R.fixed) { setP({ spo2: Math.max(70, S().spo2 - 6), rr: Math.max(8, S().rr - 10), etco2: S().etco2 + 12 }, 40); say('Patient tiring — breathing slower and shallower'); log('state', 'Tiring'); } }); },
    better(k) { const p = R.sc.p, s = S(); const t = p.post; setP({ spo2: Math.round(s.spo2 + (t.spo2 - s.spo2) * k), rr: Math.round(s.rr + (t.rr - s.rr) * k), hr: Math.round(s.hr + (t.hr - s.hr) * k), etco2: Math.round(s.etco2 + (t.etco2 - s.etco2) * k), cap: k >= 0.9 ? '' : s.cap }, 60); if (k >= 0.9 && !R.fixed) { R.fixed = true; R.outcome = 'Improved'; cancel('lose'); } },
    drug(n) { const p = R.sc.p; if (RX.neb.test(n)) after(60, () => { A.resp.better(p.kind === 'chf' ? 0.05 : count(RX.neb) >= 2 && !p.severe ? 0.95 : 0.35); say(p.kind === 'chf' ? 'Little change after the neb' : 'Some improvement after the neb', true); });
      if ((RX.epiIM.test(n) || RX.mg.test(n)) && p.kind === 'asthma') after(90, () => { A.resp.better(p.severe ? 0.6 : 0.95); say('Air movement improving', true); });
      if (RX.methyl.test(n)) log('note', 'Steroid given (no immediate effect)');
      if (RX.ntg.test(n)) { if (p.kind === 'chf' && S().sbp > 160) after(60, () => { setP({ sbp: Math.round(S().sbp * 0.85), dbp: Math.round(S().dbp * 0.85) }, 60); A.resp.better(0.3); }); else if (S().sbp < 100) err('Nitroglycerin with SBP under 100'); } },
    act(n) { const p = R.sc.p; if (RX.cpap.test(n)) after(60, () => { A.resp.better(p.kind === 'asthma' ? 0.5 : 0.95); say('Breathing easier on CPAP', true); }); }
  };
  // ---- TCA ----
  A.tca = {
    init() { after(R.sc.p.vtAt, () => { if (!R.fixed && !R.ar) { setP({ rhythm: 'vt', hr: Math.round(rr(150, 180)), sbp: S().sbp - 14, dbp: S().dbp - 8 }, 0); R.inVT = true; say('Wide-complex tachycardia on the monitor — BP falling'); log('state', 'Wide-complex tachycardia'); after(240, () => { if (!R.fixed && !R.ar) arrest('shock', 'vt', 'Patient lost pulses'); }, 'worse'); } }, 'lose'); },
    drug(n) { const p = R.sc.p; if (RX.amio.test(n)) err('Amiodarone in TCA toxicity (KFD p55: no amiodarone for TCA / sodium-channel VT)'); if (RX.bicarb.test(n)) after(60, () => { if (R.fixed || R.ar) return; if (roll(p.bicarbP + 0.15 * (count(RX.bicarb) - 1))) { R.fixed = true; R.outcome = 'QRS narrowed, BP improved'; cancel('lose'); cancel('worse'); setP(Object.assign({ rhythm: 'st' }, p.post), 30); say('QRS narrowing, BP improving after bicarbonate'); } else say('QRS still wide — consider repeating bicarbonate'); }); if (R.ar) arrestDrug(n); },
    shock(m) { if (R.ar) return shockArrest(m); if (R.inVT) cardiovert(m, TBL.vt, 0.5); else err('Shock delivered to sinus tachycardia'); }
  };
  // ---- sinus tach (sepsis) ----
  A.stach = {
    drug(n) { const p = R.sc.p; if (RX.adenosine.test(n)) { err('Adenosine for sinus tachycardia from sepsis (KFD p54: not for febrile/septic)'); after(12, () => { const h = S().hr; setP({ hr: Math.round(h * 0.7) }, 0); after(8, () => setP({ hr: h }, 5)); }); } if (RX.ns.test(n)) { const k = count(RX.ns); setP({ sbp: S().sbp + 7, dbp: S().dbp + 4, hr: S().hr - 9 }, 60); if (k >= 2 && !R.fixed) { R.fixed = true; R.outcome = 'Improved with fluids'; after(70, () => setP(Object.assign({}, p.post), 60)); } } },
    shock(m) { err('Cardioversion of sinus tachycardia — treat the cause'); }
  };
  // ---- airway failure → RSI / failed airway ----
  // The patient gets worse in stages unless a definitive airway is placed. Medical therapy and BVM buy time but do not fix it.
  const AWMSG = {
    tbi: ['Snoring and gurgling, SpO2 falling', 'Unresponsive, agonal breathing, heart rate dropping'],
    asthma: ['Tiring despite treatment: drowsy, quiet chest, EtCO2 climbing', 'Barely moving air, unresponsive, heart rate dropping'],
    burn: ['Voice is gone, stridor louder, drooling', 'Stridor fading, barely moving air, heart rate dropping'],
    angio: ['Tongue and lips swelling further, stridor, cannot speak', 'Almost no air movement, heart rate dropping'],
    od: ['Gurgling respirations, SpO2 falling', 'Agonal breathing, heart rate dropping'],
    copd: ['Not tolerating CPAP: more drowsy, EtCO2 climbing', 'Unresponsive, breathing slow and shallow, heart rate dropping'],
    sepsis: ['More confused, tiring, SpO2 falling on oxygen', 'Unresponsive, agonal breathing, heart rate dropping']
  };
  const tubed = () => R.aw && R.aw.tube && !R.aw.esoph;
  const mins = () => now() / 60;
  function awSched(i, at) { cancel('aw' + i); R.aw.due[i] = at; after(Math.max(1, at - now()), () => awStage(i), 'aw' + i); }
  function awDelay(sec, why) { if (tubed() || R.ar) return; [1, 2, 3].forEach(i => { if (R.aw.stage < i && R.aw.due[i] != null) awSched(i, R.aw.due[i] + sec); }); if (why) log('state', why); }
  function awStage(i) {
    if (tubed() || R.ar || R.ended) return; const p = R.sc.p, s = S(); R.aw.stage = Math.max(R.aw.stage, i);
    if (i === 1) { setP({ spo2: Math.max(74, s.spo2 - 7), hr: s.hr + 8, etco2: p.hyperCO2 ? s.etco2 + 10 : s.etco2, rr: p.hyperCO2 ? Math.max(8, s.rr - 8) : s.rr }, 40); say(AWMSG[p.kind][0]); log('state', 'Airway / breathing worsening'); }
    if (i === 2) { R.aw.gag = false; setP({ spo2: Math.max(58, Math.min(s.spo2, 72) - 6), rhythm: 'sb', hr: adult() ? Math.round(rr(38, 48)) : Math.round(rr(50, 60)), rr: Math.round(rr(3, 6)), etco2: p.hyperCO2 ? s.etco2 + 8 : s.etco2, sbp: Math.max(60, s.sbp - 25), dbp: Math.max(32, s.dbp - 15) }, 25); say(AWMSG[p.kind][1]); log('state', 'Hypoxic bradycardia, airway reflexes lost'); }
    if (i === 3) { R.sc.p.cause = 'hypoxia'; R.sc.p.fixedP = 0.45; arrest('pea', 'sb', 'Patient lost pulses (hypoxic arrest)'); }
  }
  function awBvm() {
    const p = R.sc.p; if (tubed() || R.ar) return;
    const swollen = p.edema && R.aw.stage >= 1;
    if (R.aw.vomit && !R.aw.suctioned) { log('note', 'Bagging with vomit in the airway — suction first'); setP({ spo2: Math.max(60, S().spo2 - 4) }, 10); say('Gurgling with each breath — vomit in the airway', true); return; }
    const max = swollen ? Math.min(p.bvmMax, 84) : p.bvmMax + (isAct(RX.opa) ? 2 : 0);
    setP({ spo2: Math.max(S().spo2, Math.min(99, max)), etco2: p.hyperCO2 ? S().etco2 : Math.min(S().etco2, 48) }, 30);
    say(swollen ? 'Hard to bag: high resistance, poor chest rise' : max < 90 ? 'Bagging is hard: chest barely rises, SpO2 up a little' : 'SpO2 improving with BVM', true);
    if (R.aw.para == null) awDelay(p.bvmDelay || 60, 'BVM bought time');
  }
  function awPlaced(kind) {
    const p = R.sc.p, s = S(); R.aw.tube = kind; R.aw.tubeT = now(); [1, 2, 3, 'desat', 'desat2'].forEach(k => cancel('aw' + k));
    const esoph = kind === 'ett' && roll(p.esophP != null ? p.esophP : 0.07);
    R.aw.esoph = esoph;
    if (esoph) { setP({ etco2: 2, cap: '' }, 3); log('state', 'Tube placed — no EtCO2 waveform'); say('Tube placed. Ventilating…'); after(45, () => { if (R.aw.esoph && !R.ar) { setP({ spo2: Math.max(55, S().spo2 - 14), hr: Math.max(36, S().hr - 30), rhythm: 'sb' }, 30); say('SpO2 and heart rate falling'); } }, 'awesoph'); after(130, () => { if (R.aw.esoph && !R.ar) { R.sc.p.cause = 'hypoxia'; arrest('pea', 'sb', 'Patient lost pulses'); } }, 'awesoph'); return; }
    cancel('awesoph');
    const name = { ett: 'Endotracheal tube', igel: 'i-gel', scric: 'Surgical cric', ncric: 'Needle cric' }[kind];
    R.fixed = true; R.outcome = name + ' placed' + (R.ar ? '' : ', oxygenating');
    if (R.ar) { log('state', name + ' placed during arrest'); return; }
    const v = p.vent || {}; const post = p.post || {};
    setP({ etco2: kind === 'ncric' ? Math.min(80, s.etco2 + 6) : (v.etco2 || 40), cap: v.cap || '', rr: adult() ? 10 : 20 }, 15);
    after(20, () => { if (!R.ar) setP({ spo2: kind === 'ncric' ? Math.max(86, post.spo2 - 6) : post.spo2, rhythm: post.rhythm || 'st', hr: post.hr, sbp: post.sbp, dbp: post.dbp }, 60); }, 'awpost');
    log('state', name + ' placed — EtCO2 waveform present'); say(name + ' placed: EtCO2 waveform present, chest rising');
    // peri-intubation hypotension
    if (p.hypo && R.aw.ind != null) { const resus = R.log.some(l => l.kind === 'drug' && (RX.ns.test(l.txt) || RX.pde.test(l.txt)) && l.t < R.aw.ind); const P = resus ? 0.08 : 0.4; log('calc', `Peri-intubation arrest chance ${(P * 100).toFixed(0)}%`); if (roll(P)) after(rr(30, 60), () => { if (!R.ar) { cancel('awpost'); R.sc.p.cause = 'hypovol'; R.sc.p.fixedP = 0.4; arrest('pea', 'st', 'BP crashed after induction — pulseless'); } }); }
    after(240, () => { if (R.ar || R.ended) return; const sed = R.log.some(l => l.kind === 'drug' && (RX.ketRSI.test(l.txt) || RX.midaz.test(l.txt)) && l.t > R.aw.tubeT - 5); if (!sed) { R.aw.bucking = true; setP({ hr: S().hr + 18, sbp: S().sbp + 20, dbp: S().dbp + 10 }, 20); say('Patient waking up and bucking the ventilations — sedate'); log('note', 'No post-intubation sedation'); } }, 'awsed');
  }
  function awAttempt(kind) {
    const p = R.sc.p, a = R.aw; if (a.busy) return; if (tubed() && kind !== 'ett') { log('note', 'Airway already placed'); return; }
    const reflex = a.gag && !R.ar && a.para == null;
    if (kind === 'ett') {
      a.att++; if (a.att > 2) err(`Intubation attempt #${a.att} (KFD: 2 attempts, then i-gel)`);
      if (reflex) { err('Intubation attempt on a patient with a gag reflex, without RSI'); a.busy = 1; after(20, () => { a.busy = 0; setP({ spo2: Math.max(60, S().spo2 - 6), hr: S().hr + 10 }, 10); say('Patient gagging and clenching — unable to pass the tube'); if (p.vomitAt != null && !a.vomit) awVomit(); }); return; }
      let P = Math.max(0.1, (p.ettP || 0.8) - (p.edema || 0) * mins()) * (a.att > 1 ? 0.9 : 1);
      if (a.para != null && now() - a.para < 45) { P *= 0.6; log('note', 'Intubation attempted before the paralytic took effect (KFD: wait 1 minute)'); }
      if (a.para == null && !R.ar) P *= 0.85;
      const drop = a.preox ? rr(2, 6) : rr(8, 14); a.busy = 1;
      log('calc', `Intubation success chance ${(P * 100).toFixed(0)}% (attempt ${a.att})`);
      setP({ spo2: Math.max(50, S().spo2 - Math.round(drop)) }, 25); say(`Intubation attempt ${a.att}…`, true);
      after(25, () => { a.busy = 0; if (R.ended) return; if (roll(P)) { a.esoph = false; awPlaced('ett'); } else { log('state', `Intubation attempt ${a.att} failed`); say(`Attempt ${a.att} failed: unable to see the cords — reoxygenate with BVM`); if (S().spo2 < 80 && a.att >= 1) log('note', 'SpO2 under 80% after a failed attempt'); } });
      return;
    }
    if (kind === 'igel') {
      if (reflex) { err('i-gel placed with an intact gag reflex'); say('Patient gagging — i-gel will not seat'); return; }
      const P = Math.max(0.1, (p.igelP || 0.85) - (p.edema || 0) * 1.2 * mins()); log('calc', `i-gel success chance ${(P * 100).toFixed(0)}%`); a.busy = 1;
      after(15, () => { a.busy = 0; if (R.ended) return; if (roll(P)) { a.esoph = false; awPlaced('igel'); } else { a.igelFail = true; log('state', 'i-gel failed'); say('Unable to ventilate through the i-gel — no chest rise, no EtCO2'); } });
      return;
    }
    if (kind === 'scric' || kind === 'ncric') {
      const young = !adult() && R.sc.y < 12;
      if (kind === 'scric' && young) err('Surgical cricothyrotomy under 12 years (KFD: needle cricothyrotomy)');
      if (kind === 'ncric' && !young) log('note', 'Needle cricothyrotomy at 12 years or older (KFD: surgical cricothyrotomy)');
      if (a.att === 0 && !a.igelFail && R.aw.stage < 2 && !p.edema) log('note', 'Cricothyrotomy before attempting intubation or an i-gel');
      a.busy = 1; after(kind === 'scric' ? 40 : 25, () => { a.busy = 0; if (R.ended) return; if (roll(kind === 'scric' ? 0.92 : 0.85)) { a.esoph = false; awPlaced(kind); } else { log('state', 'Cricothyrotomy unsuccessful'); say('Unable to locate the membrane — try again'); } });
    }
  }
  function awVomit() { const a = R.aw; if (a.vomit || tubed()) return; a.vomit = true; a.suctioned = false; setP({ spo2: Math.max(60, S().spo2 - 8) }, 15); say('Patient vomiting — gurgling airway'); log('state', 'Vomiting'); after(40, () => { if (!a.suctioned && !tubed() && !R.ar) { setP({ spo2: Math.max(55, S().spo2 - 6) }, 15); log('note', 'Airway not suctioned — aspiration'); } }, 'awvom'); }
  A.airway = {
    init() {
      const p = R.sc.p; R.aw = { att: 0, tube: null, esoph: false, preox: false, ind: null, para: null, gag: !!p.gag, stage: 0, due: {}, vomit: false };
      awSched(1, p.t1); awSched(2, p.t1 + p.t2); awSched(3, p.t1 + p.t2 + p.t3);
      if (p.vomitAt) after(p.vomitAt, awVomit, 'awvomit');
    },
    act(n) {
      const p = R.sc.p, a = R.aw;
      if (RX.suction.test(n)) { if (a.vomit && !a.suctioned) { a.suctioned = true; cancel('awvom'); setP({ spo2: Math.min(99, S().spo2 + 4) }, 15); say('Airway suctioned — gurgling cleared', true); } return; }
      if (RX.opa.test(n)) { if (a.gag && R.aw.stage < 2 && !R.ar && /OPA/.test(n) && p.kind !== 'od' && p.kind !== 'tbi') log('note', 'OPA in a patient with a gag reflex (use an NPA)'); return; }
      if (RX.preox.test(n)) { a.preox = true; if (!tubed()) setP({ spo2: Math.min(99, S().spo2 + (p.bvmMax > 90 ? 6 : 3)) }, 40); return; }
      if (/^(BVM ventilation|Oxygen)$/.test(n)) { if (n === 'Oxygen') { if (!tubed()) setP({ spo2: Math.min(p.bvmMax, S().spo2 + 2) }, 40); return; } return awBvm(); }
      if (RX.conf.test(n)) { if (!a.tube) { log('note', 'Tube confirmation logged with no airway placed'); return; } if (a.esoph) { err('Tube confirmed with no EtCO2 waveform (esophageal tube)'); return; } a.confirmed = true; return; }
      if (RX.ett.test(n)) return awAttempt('ett');
      if (RX.igel.test(n)) return awAttempt('igel');
      if (RX.scric.test(n)) return awAttempt('scric');
      if (RX.ncric.test(n)) return awAttempt('ncric');
      if (RX.cpap.test(n)) { if (/copd|chf/.test(p.sub || p.kind) && !a.cpapD) { a.cpapD = 1; setP({ spo2: Math.min(92, S().spo2 + 5) }, 60); say('Slightly better on CPAP', true); awDelay(p.medDelay || 120, 'CPAP bought time'); } else if (p.kind === 'asthma' && !a.cpapD) { a.cpapD = 1; awDelay(60); } else if (a.gag === false || R.aw.stage >= 2) err('CPAP on a patient who cannot protect the airway'); return; }
    },
    drug(n) {
      const p = R.sc.p, a = R.aw, s = S(); if (R.ar) return;
      // RSI drugs
      if (RX.midaz.test(n) && s.sbp < 90) { err(`Midazolam with SBP ${s.sbp} (KFD: hold midazolam if SBP < 90)`); setP({ sbp: Math.max(50, s.sbp - 14), dbp: Math.max(28, s.dbp - 8) }, 30); }
      if (RX.induct.test(n) || RX.midaz.test(n) && !a.tube) {
        if (!a.tube && (RX.induct.test(n) || RX.midaz.test(n))) { if (a.ind == null) a.ind = now(); }
        if (false) { err(`Midazolam with SBP ${s.sbp} (KFD: hold midazolam if SBP < 90)`); setP({ sbp: Math.max(50, s.sbp - 14), dbp: Math.max(28, s.dbp - 8) }, 30); }
        if (RX.etom.test(n) && p.kind === 'sepsis') log('note', 'Etomidate in suspected sepsis (KFD: not recommended)');
        if (/^Etomidate 10 mg$/.test(n) && !a.tube) log('note', 'Etomidate 10 mg is a sedation dose — RSI induction is 0.3 mg/kg');
        if (!a.tube && RX.induct.test(n)) { setP({ rr: Math.max(4, s.rr - 6) }, 20); say('Patient sedated', true); }
      }
      if (/^Ketamine 25 mg$/.test(n) && !a.tube) log('note', 'Ketamine 25 mg is a pacing-sedation dose — RSI induction is 2 mg/kg');
      if (RX.para.test(n)) {
        if (a.tube && !a.esoph) return;
        if (a.ind == null && a.gag) err('Paralytic without an induction agent first');
        if (a.para == null) { a.para = now(); a.gag = false; setP({ rr: 0 }, 5); say('Paralyzed — apneic', true); const t = a.preox ? 150 : 60; after(t, () => { if (tubed() || R.ar) return; const bag = R.log.some(l => /^BVM ventilation$/.test(l.txt) && l.t > a.para); setP({ spo2: Math.max(55, S().spo2 - (bag && p.bvmMax > 88 ? 5 : 16)) }, 30); say('SpO2 falling — no airway yet'); }, 'awdesat'); after(t + 90, () => { if (!tubed() && !R.ar) awStage(2); }, 'awdesat2'); }
        if (!adult() && !given(/^Atropine/)) log('note', 'Pediatric RSI without atropine premedication (KFD: 0.02 mg/kg)');
        return;
      }
      // medical therapy that buys time
      const useful = { asthma: [RX.neb, RX.epiIM, RX.mg], angio: [RX.epiIM], burn: [], tbi: [], od: [RX.nalox], copd: [RX.neb, RX.ntg], sepsis: [RX.ns, RX.pde] }[p.kind] || [];
      useful.forEach(re => { if (re.test(n) && count(re) === 1) { after(60, () => { if (tubed() || R.ar) return; setP({ spo2: Math.min(p.bvmMax, S().spo2 + 3), rr: p.kind === 'od' ? S().rr + 3 : S().rr }, 40); say({ asthma: 'Slight improvement, still working hard', angio: 'Swelling slowed for now', od: 'Slight improvement with naloxone — still not protecting the airway', copd: 'Slightly better', sepsis: 'BP a little better' }[p.kind] || 'Slight improvement', true); }); awDelay(p.medDelay || 90); } });
      if (RX.ns.test(n)) setP({ sbp: s.sbp + 8, dbp: s.dbp + 4 }, 40);
      if (RX.lr.test(n) && p.kind === 'tbi') log('note', 'Lactated Ringer\'s in a head injury (KFD Directive 2026-02: use NS for TBI)');
      if (RX.pde.test(n)) { setP({ sbp: s.sbp + 14, dbp: s.dbp + 7 }, 15); after(200, () => { if (!R.ar) setP({ sbp: S().sbp - 10, dbp: S().dbp - 5 }, 30); }); }
      if (RX.ntg.test(n) && s.sbp < 100) err('Nitroglycerin with SBP under 100');
      if (RX.ntg.test(n) && p.sub === 'chf') setP({ sbp: Math.round(s.sbp * 0.88), dbp: Math.round(s.dbp * 0.88) }, 60);
      if (RX.epi.test(n)) err('Arrest-dose epinephrine given to a patient with a pulse');
    },
    shock(m) { if (R.ar) return shockArrest(m); err('Shock delivered to a patient with a pulse'); },
    reassess() {
      const a = R.aw, p = R.sc.p, s = S();
      if (a.tube && a.esoph) return 'Gurgling over the stomach, no breath sounds, no EtCO2 waveform, SpO2 ' + s.spo2 + '%';
      if (a.tube) return `${{ ett: 'Tube secured', igel: 'i-gel seated', scric: 'Cric tube secured', ncric: 'Needle cric in place' }[a.tube]}, breath sounds both sides, EtCO2 ${s.etco2}, SpO2 ${s.spo2}%${a.bucking ? ', fighting the ventilations' : ''}`;
      const ms = a.para != null ? 'Paralyzed, apneic' : a.stage >= 2 ? 'Unresponsive, no gag' : p.gcs <= 6 ? `GCS ${p.gcs}, ${a.gag ? 'gag present, jaw clenched' : 'no gag'}` : a.stage >= 1 ? 'Drowsy, hard to rouse' : p.gcs >= 14 ? 'Alert, anxious' : `GCS ${p.gcs}`;
      const air = { burn: a.stage ? 'stridor, voice gone' : 'hoarse, soot in the mouth', angio: a.stage ? 'tongue swelling, stridor' : 'lips and tongue swelling, muffled voice', asthma: 'quiet chest, minimal air movement', copd: 'diminished breath sounds', tbi: a.vomit && !a.suctioned ? 'gurgling' : 'snoring', od: a.vomit && !a.suctioned ? 'gurgling' : 'snoring, shallow', sepsis: 'rhonchi, labored' }[p.kind];
      return `${ms}; ${air}; RR ${s.rr}, SpO2 ${s.spo2}%, EtCO2 ${s.etco2}, BP ${s.sbp}/${s.dbp}`;
    }
  };
  function arrestDrug(n) { /* drug effects inside an arrest are handled at shocks and rhythm checks */ }

  // ================= events from the monitor / Event list =================
  function onEvent(m) {
    if (!R || R.ended) return;
    const h = A[R.sc.x] || {};
    switch (m.ev) {
      case 'shock': log('shock', `${m.sync ? 'Synchronized cardioversion' : 'Shock'} ${m.energy} J`, { energy: m.energy, sync: m.sync, rhythm: S().rhythm, pulse: R.pulse }); if (R.ar) shockArrest(m); else if (h.shock) h.shock(m); else err('Shock delivered to a patient with a pulse'); break;
      case 'cpr': if (m.on !== R.cpr) { R.cpr = !!m.on; log('cpr', m.on ? 'CPR started' : 'CPR paused'); if (R.ar) setP({ etco2: R.cpr ? (R.sc.p.cprCo2 || 16) : 7 }, 3); if (!R.cpr && R.ar && R.ar.cprAcc >= 90) rhythmCheck(); if (R.cpr && R.pulse && R.roscT && now() - R.roscT > 20) log('note', 'Compressions on a patient with a pulse'); } break;
      case 'pace': log('pace', `Pacer ${m.on ? 'on' : 'off'} ${m.rate}/min ${m.ma} mA`, m); if (h.pace) h.pace(); else if (m.on && R.pulse && !/brady/.test(R.sc.x)) log('note', 'Pacing a patient who is not bradycardic'); break;
      case '12lead': log('12lead', '12-lead acquired'); break;
      case '15lead': log('15lead', '15-lead acquired'); break;
      case 'transmit': log('transmit', '12-lead transmitted'); break;
      case 'analyze': log('analyze', 'AED analysis: ' + (m.result || '')); break;
      case 'sync': log('sync', 'Sync ' + (m.on ? 'on' : 'off')); break;
      case 'drug': {
        const n = m.name || ''; const isActn = ((window.KFD15 && KFD15.lists().air) || []).includes(n) || /^(CPR started|Rhythm check|Pulse check|Oxygen|BVM ventilation|IO access|IV access|Advanced airway|Modified Valsalva|Blood glucose check|Needle decompression|CPAP|Active rewarming|OLMCP consult|ROSC|Re-arrest|Pacing started|Cardioversion|Termination of resuscitation)$/.test(n);
        log(isActn ? 'act' : 'drug', n);
        if (m.dc) { (R.doses = R.doses || []).push({ t: now(), n, dose: m.dose, unit: m.unit, correct: m.correct, alt: m.alt, how: m.how, ok: m.ok, skipped: m.skipped, wt: m.wt, wtGiven: m.wtGiven, upto: m.upto }); if (m.dose != null) R.log[R.log.length - 1].dose = m.dose + ' ' + m.unit; }
        if (n === 'Pulse check') pulseCheck(); else if (n === 'Blood glucose check') bglCheck();
        else if (n === 'Advanced airway') { R.adv = true; } else if (n === 'Termination of resuscitation') { R.outcome = 'Terminated'; }
        if (!isActn) drugChecks(n);
        if (isActn && h.act) h.act(n); if (!isActn && h.drug) h.drug(n);
        if (isActn && R.ar && R.sc.p.cause === 'tension' && RX.needle.test(n)) log('state', 'Chest decompressed');
        break;
      }
    }
    hud();
  }
  function drugChecks(n) {
    const pulse = R.pulse;
    if (RX.epi.test(n)) { if (pulse && !R.ar) err('Arrest-dose epinephrine given to a patient with a pulse'); const t = R.log.filter(l => l.kind === 'drug' && RX.epi.test(l.txt)).map(l => l.t); if (adult() && t.length > 3) err('Epinephrine over 3 mg total (KFD max)'); if (t.length >= 2 && t[t.length - 1] - t[t.length - 2] < 170) err('Epinephrine repeated in under 3 minutes'); if (!adult() && /^Epinephrine 1 mg$/.test(n)) err('Adult epinephrine dose given to a child (KFD: 0.01 mg/kg)'); }
    if (RX.amio.test(n) && !adult() && !/kg/.test(n)) err('Adult amiodarone dose given to a child (KFD: 5 mg/kg)');
    if (RX.adenosine.test(n) && R.sc.x !== 'svt' && !['af', 'wpwaf', 'stach'].includes(R.sc.x)) log('note', 'Adenosine given outside an SVT');
    if (RX.atropine.test(n) && R.ar) err('Atropine in cardiac arrest (not in the KFD arrest protocol)');
    if (R.ar && !isAct(RX.access) && !R.noAccessNoted) { R.noAccessNoted = 1; log('note', 'Drug logged before IV/IO access was logged'); }
  }
  function pulseCheck() {
    const s = S();
    if (R.ar) { say(`Pulse check: no pulse (${ECG.RHYTHMS[s.rhythm] || s.rhythm} on the monitor)`); return; }
    const capNote = M.dev.pace.on ? (capturing() ? ' — femoral pulse matches the pacer' : ' — pulse does NOT match the pacer') : '';
    if (R.roscT && !R.roscConfirmed) { R.roscConfirmed = true; log('state', 'Pulse confirmed (ROSC)'); }
    say(`Pulse check: ${s.sbp < 80 ? 'weak' : 'palpable'} pulse${capNote}`);
  }
  function bglCheck() { const v = R.bgl != null ? R.bgl : R.sc.p.bgl != null ? R.sc.p.bgl : R.sc.p.cause === 'hypogly' ? 28 : Math.round(rr(96, 168)); say(`Blood glucose: ${v} mg/dL`); }
  function tick() {
    if (!R || R.ended) return;
    const t = now(); const due = R.timers.filter(x => x.at <= t); R.timers = R.timers.filter(x => x.at > t); due.forEach(x => { try { x.fn(); } catch (e) { console.error(e); } });
    if (R.ar) { if (R.cpr) R.ar.cprAcc++; else { R.offSec = (R.offSec || 0) + 1; if (R.offSec === 11) { const sinceShock = R.log.filter(l => l.kind === 'shock').map(l => l.t).pop(); if (!sinceShock || t - sinceShock > 15) { R.pauses = (R.pauses || 0) + 1; log('note', 'CPR paused longer than 10 seconds'); } } } if (R.cpr) R.offSec = 0; }
    $('pClock') && ($('pClock').textContent = mmss(t));
    if ((R.fixed || R.converted || (R.roscConfirmed && now() - R.roscT > 120)) && !R.doneNoted) { R.doneNoted = 1; say('Patient stabilizing — reassess, then End & debrief when ready', true); }
  }
  setInterval(tick, 1000);

  // ================= debrief: critical actions =================
  function crit() {
    const sc = R.sc, p = sc.p, x = sc.x, L = [], ok = (label, test, detail) => L.push({ label, ok: !!test, detail: detail || '' });
    const t = re => { const v = firstT(re); return v == null ? null : v; };
    const at = v => v == null ? 'not done' : 'at ' + mmss(v);
    const shocks = R.log.filter(l => l.kind === 'shock'); const fa = R.firstArrestT || 0; const cprL = R.log.find(l => l.kind === 'cpr' && /started/.test(l.txt) && l.t >= fa - 1); const cprT = cprL ? cprL.t : null;
    const arrestStart = R.everArrest;
    if (x === 'vf' || x === 'hypovf' || (arrestStart && R.log.some(l => l.kind === 'state' && /shockable/.test(l.txt) && !/non-/.test(l.txt)))) {
      ok('CPR started within 60 s of arrest', cprT != null && cprT <= 60 + fa, at(cprT));
      const s1 = shocks.find(s => !s.data.sync && s.t >= fa - 1); const lim = p.wit === 'ems' ? 60 : 120;
      if (x !== 'hypovf') ok(`First defibrillation within ${lim} s${p.wit === 'ems' ? ' (EMS-witnessed: immediately)' : ''}`, s1 && s1.t <= lim + (R.firstArrestT || 0), s1 ? `${s1.data.energy} J ${at(s1.t)}` : 'no shock');
      if (adult() && x !== 'hypovf') ok('Adult energy 360 J', shocks.length && shocks.every(s => s.data.energy >= 300), shocks.map(s => s.data.energy + ' J').join(', ') || '—');
      if (!adult()) ok('Pediatric energy 2 J/kg, then 4 J/kg', shocks.length && Math.abs(shocks[0].data.energy / sc.wt - 2) <= 1, shocks.map(s => (s.data.energy / sc.wt).toFixed(1) + ' J/kg').join(', ') || '—');
      const arS = shocks.filter(s => s.t >= fa - 1 && !s.data.sync).length; const still = R.ar && R.ar.kind === 'shock'; const need2 = arS >= 3 || (arS >= 2 && still), need3 = arS >= 4 || (arS >= 3 && still);
      if (need2 && x !== 'hypovf') { ok('Epinephrine after the 2nd shock', given(RX.epi), at(t(RX.epi))); ok(adult() ? 'Amiodarone 300 mg after the 2nd shock' : 'Amiodarone 5 mg/kg after the 2nd shock', adult() ? given(RX.amio300) : given(RX.amioPed), at(adult() ? t(RX.amio300) : t(RX.amioPed))); }
      if (need3 && adult() && x !== 'hypovf') ok('Amiodarone 150 mg after the 3rd shock', given(RX.amio150), at(t(RX.amio150)));
      if (x === 'hypovf') { ok('One shock only, then OLMCP', shocks.length <= 1 && isAct(RX.olmcp), `${shocks.length} shock(s); OLMCP ${isAct(RX.olmcp) ? 'consulted' : 'not consulted'}`); ok('Active rewarming', isAct(RX.rewarm)); }
    }
    if (x === 'pea' || (arrestStart && x !== 'vf' && x !== 'hypovf' && R.log.some(l => /non-shockable/.test(l.txt)))) {
      ok('CPR started within 60 s of arrest', cprT != null && cprT <= 60 + fa, at(cprT));
      ok(adult() ? 'Epinephrine 1 mg' : 'Epinephrine 0.01 mg/kg', given(RX.epi), at(t(RX.epi)));
      const et = R.log.filter(l => l.kind === 'drug' && RX.epi.test(l.txt)).map(l => l.t); if (et.length >= 2) ok('Epinephrine repeated every 3–5 min', et.slice(1).every((v, i) => v - et[i] >= 170 && v - et[i] <= 330), et.map(mmss).join(', '));
      const C = { hyperk: 'Calcium + sodium bicarbonate for hyperkalemia', opioid: 'Naloxone for opioid toxicity', hypovol: 'Fluid bolus for hypovolemia', hypogly: 'Dextrose for hypoglycemia', tension: 'Needle decompression for tension pneumothorax', ccb: 'Calcium for calcium-channel-blocker toxicity', hypoxia: 'Ventilation / airway for hypoxia' }[p.cause];
      if (C) ok(C, causeFixed() && (p.cause !== 'hyperk' || given(RX.bicarb)), causeFixed() ? 'given' : 'not done');
      if (p.cause === 'hypogly' || p.cause === 'unknown') ok('Blood glucose checked', isAct(/^Blood glucose check$/));
    }
    if (R.everArrest) { ok('IV/IO access', isAct(RX.access), at(R.log.find(l => RX.access.test(l.txt)) ? R.log.find(l => RX.access.test(l.txt)).t : null)); ok('Airway management (BVM / advanced airway)', isAct(RX.airway)); ok('No shocks to asystole/PEA', !R.err.some(e => /non-shockable/.test(e.txt))); if (R.rosc) { ok('Pulse check confirmed ROSC', R.roscConfirmed); ok('12-lead after ROSC', R.log.some(l => (l.kind === '12lead' || l.kind === '15lead') && l.t > R.roscT)); } }
    if (x === 'tdp') { ok('Magnesium sulfate 2 g', given(RX.mg), at(t(RX.mg))); if (shocks.length) ok('Unsynchronized defibrillation for polymorphic VT', shocks.every(s => !s.data.sync)); }
    if (x === 'svt') {
      if (p.stable) { ok('12-lead', did('12lead') || did('15lead')); ok('Modified Valsalva first', isAct(RX.vals) && (t(RX.adenosine) == null || t(RX.vals) < t(RX.adenosine)), at(t(RX.vals))); ok(adult() ? 'Adenosine 12 mg (repeat 12 mg)' : 'Adenosine 0.1 mg/kg (then 0.2 mg/kg)', given(RX.adenosine) || R.converted && !given(RX.adenosine), at(t(RX.adenosine))); ok('No cardioversion of a stable patient', !shocks.length); }
      else { const s1 = shocks.find(s => s.data.sync); ok('Synchronized cardioversion', !!s1, s1 ? `${s1.data.energy} J ${at(s1.t)}` : 'not done'); if (s1 && adult()) ok('Starting energy 100 J (then 200, 300, 360)', s1.data.energy <= 120, s1.data.energy + ' J'); if (s1 && !adult()) ok('Starting energy 1 J/kg (then 2 J/kg)', s1.data.energy / sc.wt <= 1.5, (s1.data.energy / sc.wt).toFixed(1) + ' J/kg'); if (p.conscious) ok('Sedation before cardioversion if time permits (midazolam 5–10 mg)', given(RX.sed) && (!s1 || t(RX.sed) < s1.t)); ok('No unsynchronized shocks', shocks.every(s => s.data.sync)); }
    }
    if (x === 'af' || x === 'wpwaf') {
      ok('No adenosine', !given(RX.adenosine));
      if (p.stable) { ok('12-lead', did('12lead') || did('15lead')); ok('Amiodarone 150 mg over 10 min (one dose)', count(RX.amio) === 1, at(t(RX.amio))); }
      else { const s1 = shocks.find(s => s.data.sync); ok('Synchronized cardioversion', !!s1, s1 ? `${s1.data.energy} J ${at(s1.t)}` : 'not done'); if (p.conscious) ok('Sedation before cardioversion if time permits', given(RX.sed) && (!s1 || t(RX.sed) < s1.t)); ok('No unsynchronized shocks', shocks.every(s => s.data.sync)); }
    }
    if (x === 'vt') {
      if (p.stable) { ok('12-lead', did('12lead') || did('15lead')); ok('Amiodarone 150 mg over 10 min', given(RX.amio150), at(t(RX.amio150))); }
      else { const s1 = shocks.find(s => s.data.sync); ok('Synchronized cardioversion (100, 200, 300, 360 J)', !!s1, s1 ? `${s1.data.energy} J ${at(s1.t)}` : 'not done'); if (p.conscious) ok('Sedation before cardioversion if time permits', given(RX.sed) && (!s1 || t(RX.sed) < s1.t)); }
    }
    if (x === 'brady') {
      if (p.kind === 'peds') { ok('Oxygenation / BVM first', isAct(RX.bvm), at(R.log.find(l => RX.bvm.test(l.txt)) ? R.log.find(l => RX.bvm.test(l.txt)).t : null)); ok('Epinephrine 0.01 mg/kg if HR stays under 60', given(RX.epi) || R.fixed); }
      else {
        ok('12-lead', did('12lead') || did('15lead'));
        if (p.kind === 'hyperk') ok('Calcium gluconate 1 g (+ bicarb, albuterol) for hyperkalemia', given(RX.calcium), at(t(RX.calcium)));
        else ok('Atropine 1 mg while preparing to pace', given(RX.atropine) || did('pace'), at(t(RX.atropine)));
        if (p.kind !== 'sinus' || !R.fixed) { const pc = R.log.find(l => l.kind === 'pace' && l.data.on); ok('Transcutaneous pacing', !!pc || R.fixed, pc ? at(pc.t) : R.fixed ? 'not needed' : 'not done'); if (pc) ok('Electrical capture achieved', R.log.some(l => /Electrical capture/.test(l.txt))); if (pc) ok('Pacing sedation (ketamine 25 mg)', given(RX.sed)); }
      }
    }
    if (x === 'stemi') { const tw = Math.min(...['12lead', '15lead'].map(k => firstKind(k) == null ? 1e9 : firstKind(k))); ok('12-lead within 5 minutes', tw <= 300, tw < 1e9 ? at(tw) : 'not done'); if (p.inf) ok('15-lead for inferior / ST depression', did('15lead')); ok('Aspirin 324 mg', given(RX.asa) || /Took aspirin/.test(sc.h)); ok('STEMI transmitted / notified', did('transmit')); ok('Fentanyl for pain', given(RX.fent)); ok('No nitroglycerin when contraindicated', !R.err.some(e => /Nitroglycerin/.test(e.txt))); }
    if (x === 'opioid') { ok('Ventilate (BVM / oxygen) first', isAct(RX.bvm) && (t(RX.nalox) == null || R.log.find(l => RX.bvm.test(l.txt)).t <= t(RX.nalox)), 'BVM ' + (isAct(RX.bvm) ? 'done' : 'not done')); ok('Naloxone', given(RX.nalox), at(t(RX.nalox))); }
    if (x === 'hypogly') { ok('Blood glucose checked', isAct(/^Blood glucose check$/)); ok('Dextrose (D10 / D50, or oral if able to swallow)', given(RX.dex), at(t(RX.dex))); }
    if (x === 'anaph') { ok(adult() ? 'Epinephrine 0.5 mg IM first' : 'Epinephrine 0.01 mg/kg IM first', given(RX.epiIM), at(t(RX.epiIM))); if (p.hypo) ok('Fluid bolus for hypotension', given(RX.ns)); ok('Diphenhydramine', given(RX.diph)); ok('Methylprednisolone', given(RX.methyl)); if (p.wheeze) ok('Albuterol + ipratropium for wheezing', given(RX.neb)); }
    if (x === 'shock') { ok('12-lead', did('12lead') || did('15lead')); ok('Fluid bolus 500 mL, repeat', count(RX.ns) >= 2, count(RX.ns) + ' bolus(es)'); }
    if (x === 'tpx') ok('Needle decompression', isAct(RX.needle), at(R.log.find(l => RX.needle.test(l.txt)) ? R.log.find(l => RX.needle.test(l.txt)).t : null));
    if (x === 'resp') { if (p.kind !== 'chf') { ok('Albuterol + ipratropium neb', given(RX.neb)); ok('Methylprednisolone 125 mg', given(RX.methyl)); } if (p.kind === 'chf' || p.severe) ok('CPAP', isAct(RX.cpap)); if (p.kind === 'asthma' && p.severe) ok('Epinephrine IM or magnesium for severe asthma', given(RX.epiIM) || given(RX.mg)); }
    if (x === 'tca') { ok('Sodium bicarbonate 1 mEq/kg', given(RX.bicarb), at(t(RX.bicarb))); ok('No amiodarone', !given(RX.amio)); }
    if (x === 'airway') {
      const aw = R.aw || {}; const tt = re => { const l = R.log.find(l => (l.kind === 'drug' || l.kind === 'act') && re.test(l.txt)); return l ? l.t : null; };
      const firstTry = Math.min(...[RX.ett, RX.igel, RX.scric, RX.ncric].map(re => tt(re) == null ? 1e9 : tt(re)));
      const bv = tt(/^(BVM ventilation|OPA\/NPA)$/);
      ok('BVM with an airway adjunct while preparing', bv != null && bv <= firstTry, bv != null ? at(bv) : 'not done');
      if (aw.vomit) ok('Suctioned the airway', isAct(RX.suction), at(tt(RX.suction)));
      if (p.gag) {
        ok('Pre-oxygenation (NRB + NC at 15 L) before RSI', tt(RX.preox) != null && (aw.para == null || tt(RX.preox) < aw.para), at(tt(RX.preox)));
        ok('Induction agent before the paralytic (ketamine 2 mg/kg ± midazolam, or etomidate 0.3 mg/kg)', aw.ind != null && (aw.para == null || aw.ind <= aw.para), at(aw.ind));
        ok(adult() ? 'Paralytic (rocuronium 1 mg/kg or vecuronium 0.1 mg/kg)' : 'Paralytic (rocuronium 1 mg/kg or vecuronium 0.1 mg/kg)', aw.para != null, at(aw.para));
        if (!adult()) ok('Atropine 0.02 mg/kg premedication (pediatric RSI)', given(/^Atropine 0\.02/));
      }
      const nm = { ett: 'endotracheal tube', igel: 'i-gel', scric: 'surgical cric', ncric: 'needle cric' };
      ok('Definitive airway placed', aw.tube && !aw.esoph, aw.tube ? `${nm[aw.tube]}${aw.esoph ? ' (esophageal, not corrected)' : ''} ${at(aw.tubeT)}` : 'not placed');
      ok('No more than 2 intubation attempts, then i-gel', (aw.att || 0) <= 2, `${aw.att || 0} attempt(s)`);
      if (aw.tube) ok('Placement confirmed with waveform EtCO2', !!aw.confirmed);
      if (aw.tube && !aw.esoph && aw.tube !== 'ncric') ok('Post-intubation sedation (ketamine 2 mg/kg ± midazolam)', R.log.some(l => l.kind === 'drug' && (RX.ketRSI.test(l.txt) || RX.midaz.test(l.txt)) && l.t > aw.tubeT - 5));
      if (p.hypo) { ok('Resuscitated before induction (fluids / push-dose epi)', R.log.some(l => l.kind === 'drug' && (RX.ns.test(l.txt) || RX.pde.test(l.txt)) && (aw.ind == null || l.t < aw.ind))); ok('No midazolam with SBP under 90', !R.err.some(e => /Midazolam with SBP/.test(e.txt))); }
      if (p.kind === 'asthma') ok(adult() ? 'Nebs, then epinephrine IM or magnesium, before RSI' : 'Nebs and epinephrine IM before RSI', given(RX.neb) && (given(RX.epiIM) || given(RX.mg)));
      if (p.kind === 'od') ok('Naloxone tried', given(RX.nalox), at(t(RX.nalox)));
      if (p.kind === 'angio') ok('Epinephrine IM', given(RX.epiIM), at(t(RX.epiIM)));
      if (p.sub === 'copd' || p.sub === 'chf') ok('CPAP tried first', isAct(RX.cpap));
      if (p.kind === 'sepsis') ok('Fluid bolus', given(RX.ns));
      if (p.edema) ok('Airway secured before complete obstruction', aw.tube && !aw.esoph && (!aw.due || aw.tubeT < (aw.due[2] || 1e9)), aw.tube ? at(aw.tubeT) : 'not placed');
      if (!adult() && R.sc.y < 12 && (aw.tube === 'scric' || aw.tube === 'ncric')) ok('Needle (not surgical) cricothyrotomy under 12', aw.tube === 'ncric');
    }
    if (x === 'stach') { ok('Fluid bolus for sepsis', given(RX.ns)); ok('No adenosine or cardioversion', !given(RX.adenosine) && !shocks.length); }
    return L;
  }

  // ================= UI =================
  const st = document.createElement('style');
  st.textContent = `
#prac{position:fixed;inset:0;z-index:40;background:#070b0d;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#prac .ph{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line);flex-wrap:wrap}#prac .ph h2{margin:0;font-size:20px}#prac .ph .sp{flex:1}
#prac .pf{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto;gap:8px;padding:10px 14px}
#prac .pf input,#prac .pf select{min-height:44px;font:inherit;padding:0 10px;border-radius:10px;border:1px solid #2a343b;background:#0b1013;color:#fff;min-width:0}
#prac .pl{flex:1;overflow-y:auto;padding:0 14px 20px;-webkit-overflow-scrolling:touch}
#prac .pi{display:flex;gap:10px;align-items:center;padding:12px;border:1px solid #1e272d;border-radius:12px;margin-bottom:8px;background:#0c1114;cursor:pointer}
#prac .pi:hover{border-color:#3d8bff}#prac .pi .id{font-variant-numeric:tabular-nums;color:#9fb0ba;min-width:44px}#prac .pi .tt{flex:1;font-weight:700;line-height:1.25}
#prac .chip{font-size:11px;border:1px solid #2a343b;border-radius:999px;padding:2px 8px;color:#cfd8de;white-space:nowrap}
#prac .chip.Basic{border-color:#2f8f4e}#prac .chip.Intermediate{border-color:#b08a00}#prac .chip.Advanced{border-color:#b52020}
#prac .cnt{color:#9fb0ba;font-size:13px;padding:0 14px 6px}
@media (max-width:700px){#prac .pf{grid-template-columns:1fr 1fr}#prac .pf input{grid-column:1/-1}#prac .pi .chip.cat{display:none}}
.povl{position:fixed;inset:0;z-index:62;background:rgba(0,0,0,.86);overflow-y:auto;padding:max(12px,env(safe-area-inset-top)) 12px 20px;color:#fff}
.povl .card{max-width:820px;margin:0 auto;background:#0c1114;border:1px solid var(--line);border-radius:16px;padding:16px}
.povl h3{margin:0 0 4px;font-size:20px}.povl h4{margin:14px 0 6px;font-size:15px;color:#cfe3ff}
.povl .meta{color:#9fb0ba;font-size:13px}.povl p{line-height:1.45;margin:6px 0}.povl ul{margin:4px 0 0 18px;padding:0;line-height:1.45}
.povl .btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.povl .btns button{min-height:48px;padding:0 16px;font-weight:800}
.povl .go2{background:#0a3f8f;border-color:#3d8bff}
.povl .crit{display:grid;grid-template-columns:28px 1fr auto;gap:4px 8px;align-items:start;font-size:14px;line-height:1.35}
.povl .crit .y{color:#36d27a;font-weight:900}.povl .crit .n{color:#ff5a5a;font-weight:900}.povl .crit .dt{color:#9fb0ba;font-size:12px;text-align:right}
.povl .score{font-size:30px;font-weight:900}.povl .tl{font-size:13px;line-height:1.5;font-variant-numeric:tabular-nums;max-height:300px;overflow-y:auto;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:#070a0c}
.povl .tl .err{color:#ff8a8a}.povl .tl .say{color:#ffd88a}.povl .tl .state{color:#9fd3ff}.povl .tl .calc{color:#6c7a83}
#pHudBtn{position:fixed;z-index:46;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 50px);background:#0a3f8f;border:1px solid #3d8bff;border-radius:999px;padding:6px 14px;min-height:38px;font-weight:800;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.6);display:none;white-space:nowrap}
body.practicing #pHudBtn{display:block}
#pPanel{position:fixed;z-index:56;left:0;top:0;bottom:0;width:min(440px,94vw);background:#0c1114;border-right:1px solid #3d8bff;overflow-y:auto;padding:max(12px,env(safe-area-inset-top)) 14px 20px;color:#fff;box-shadow:6px 0 30px rgba(0,0,0,.6)}
@media (min-width:760px){#pPanel{width:var(--pcw)}body.pchart #mon{left:var(--pcw)}body.pchart #pPanel{box-shadow:none}body.pchart #pHudBtn{left:calc(var(--pcw) + (100vw - var(--pcw)) / 2)}}
:root{--pcw:min(400px,36vw)}
#pPanel .pin{min-height:40px;padding:0 12px;font-weight:800;display:inline-flex;align-items:center;gap:6px}#pPanel .pin svg{width:16px;height:16px}#pPanel .pin[aria-pressed="true"]{background:#0a3f8f;border-color:#3d8bff}
#pPanel h3{margin:0;font-size:18px;line-height:1.25}#pPanel .meta{color:#9fb0ba;font-size:13px;margin-top:4px}
#pPanel .q{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}#pPanel .q button{min-height:46px;font-weight:800}
#pPanel .stl{font-size:14px;line-height:1.45}#pPanel .stl div{border-bottom:1px solid #1a2228;padding:4px 0}#pPanel .stl span{color:#9fb0ba;font-variant-numeric:tabular-nums;margin-right:8px}
#pPanel .end{background:#5a0f0f;border-color:#b52020;width:100%;min-height:50px;font-weight:900;margin-top:12px}
#pPanel ul{margin:4px 0 0 18px;padding:0;font-size:14px;line-height:1.4}`;
  document.head.appendChild(st);

  // home-screen card
  const roles = document.querySelector('#home .roles');
  if (roles) { const d = document.createElement('div'); d.className = 'role'; d.innerHTML = `<h2>Practice (On Your Own)</h2><p>${BANK.length} self-running scenarios. You run the monitor; the patient responds on its own. Shocks and drugs work some of the time, not every time. Ends with a scored debrief.</p><div class="row"><button class="go" id="goPrac">Practice</button></div>`; roles.appendChild(d); }

  const prac = document.createElement('section'); prac.id = 'prac'; prac.className = 'hide';
  const cats = [...new Set(BANK.map(s => s.c))];
  prac.innerHTML = `<div class="ph"><h2>Practice Scenarios</h2><span class="sp"></span><button id="pRand" class="go2" style="background:#0a3f8f;border-color:#3d8bff">Random</button><button id="pHome">Home</button></div>
    <div class="pf"><input id="pQ" placeholder="Search (e.g. SVT, pacing, peds, STEMI, RSI)"><select id="pCat"><option value="">All categories</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select><select id="pDiff"><option value="">All levels</option><option>Basic</option><option>Intermediate</option><option>Advanced</option></select><button id="pClr">Clear</button></div>
    <div class="cnt" id="pCnt"></div><div class="pl" id="pList"></div>`;
  document.body.appendChild(prac);
  const hudBtn = document.createElement('button'); hudBtn.id = 'pHudBtn'; document.body.appendChild(hudBtn);
  const panel = document.createElement('aside'); panel.id = 'pPanel'; panel.className = 'hide'; document.body.appendChild(panel);
  // patient chart: pushes the monitor right while open (wide screens); pinned = stays open, unpinned = closes on an outside tap
  let pinned = false; try { pinned = localStorage.getItem('kfdsim.pPin') === '1'; } catch (e) { }
  const setPin = v => { pinned = !!v; document.body.classList.toggle('pPinned', pinned); try { localStorage.setItem('kfdsim.pPin', pinned ? '1' : '0'); } catch (e) { } };
  setPin(pinned);
  new MutationObserver(() => { const open = !panel.classList.contains('hide'); if (document.body.classList.contains('pchart') !== open) { document.body.classList.toggle('pchart', open); setTimeout(() => window.dispatchEvent(new Event('resize')), 30); } }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  const ovl = document.createElement('div'); ovl.className = 'povl hide'; ovl.id = 'pOvl'; document.body.appendChild(ovl);

  function filtered() {
    const q = ($('pQ').value || '').toLowerCase().trim(), c = $('pCat').value, d = $('pDiff').value;
    return BANK.filter(s => (!c || s.c === c) && (!d || s.diff === d) && (!q || (s.id + ' ' + s.t + ' ' + s.c + ' ' + s.h + (s.x === 'airway' ? ' rsi intubation airway' : '')).toLowerCase().includes(q) || (q === 'peds' && s.a !== 'adult')));
  }
  function renderList() {
    const L = filtered(); $('pCnt').textContent = `${L.length} of ${BANK.length} scenarios`;
    $('pList').innerHTML = L.map(s => `<div class="pi" data-id="${s.id}"><span class="id">${s.id}</span><span class="tt">${esc(s.t)}</span><span class="chip cat">${esc(s.c)}</span><span class="chip ${s.diff}">${s.diff}</span></div>`).join('');
  }
  ['pQ', 'pCat', 'pDiff'].forEach(id => $(id).addEventListener('input', renderList));
  $('pClr').addEventListener('click', () => { $('pQ').value = ''; $('pCat').value = ''; $('pDiff').value = ''; renderList(); });
  $('pList').addEventListener('click', e => { const it = e.target.closest('.pi'); if (it) brief(BANK.find(s => s.id === it.dataset.id)); });
  $('pRand').addEventListener('click', () => { const L = filtered(); if (L.length) brief(pick(L)); });
  $('pHome').addEventListener('click', () => { location.href = location.pathname; });
  function openPicker() { ['home', 'bank', 'ins', 'stu'].forEach(id => $(id) && $(id).classList.add('hide')); prac.classList.remove('hide'); renderList(); }
  $('goPrac') && $('goPrac').addEventListener('click', openPicker);

  const age = s => s.a === 'infant' ? `${s.mo} months` : `${s.y} years`;
  function brief(sc) {
    ovl.innerHTML = `<div class="card"><div class="meta">${sc.id} · ${esc(sc.c)} · ${sc.diff}</div><h3>${esc(sc.t)}</h3>
      <h4>Dispatch</h4><p>${esc(sc.d)}</p><h4>On arrival</h4><p>${esc(sc.h)}</p><ul>${sc.f.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <p class="meta">Patient: ${sc.sx}, ${age(sc)}, ~${sc.wt} kg. Use the monitor keys and the Event key (drugs and interventions) to treat. The patient responds on its own; results vary from run to run.</p>
      <div class="btns"><button class="go2" id="pStart">Start scenario</button><button id="pBack">Back to list</button></div></div>`;
    ovl.classList.remove('hide');
    $('pStart').addEventListener('click', () => { ovl.classList.add('hide'); start(sc); });
    $('pBack').addEventListener('click', () => ovl.classList.add('hide'));
  }
  function start(sc) {
    prac.classList.add('hide'); ovl.classList.add('hide');
    K.startPractice(onEvent);
    if (window.KX && KX.resetMonitor) KX.resetMonitor();
    R = { sc: JSON.parse(JSON.stringify(sc)), t0: performance.now(), log: [], status: [], err: [], timers: [], cpr: false, pulse: !(sc.s.sbp === 0) };
    const s0 = Object.assign({ cpr: 0, leadsOff: 0, co2Off: 0, spo2Off: 0, scen: sc.id + ' · practice', label: sc.t, age: sc.a, wt: sc.wt, ageMo: sc.mo != null ? sc.mo : sc.y != null ? sc.y * 12 : null }, sc.s);
    M.apply(s0, 0);
    document.body.classList.add('practicing');
    if (pinned) setTimeout(() => { panel.classList.remove('hide'); hud(); }, 50);
    log('state', 'Scenario started');
    say(`Practice ${sc.id}: ${sc.t}`, false);
    const h = A[sc.x]; if (h && h.init) h.init();
    hud(); setTimeout(() => M.resize(), 50);
  }
  function hud() {
    if (!R) return;
    hudBtn.textContent = `📋 ${R.sc.id} · ${mmss(now())} · Patient`;
    if (panel.classList.contains('hide')) return;
    const sc = R.sc;
    panel.innerHTML = `<div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1"><div class="meta">${sc.id} · ${esc(sc.c)} · <span id="pClock">${mmss(now())}</span></div><h3>${esc(sc.t)}</h3></div><button id="pPin" class="pin" aria-pressed="${pinned}" title="${pinned ? 'Unpin: the chart closes when you tap outside it' : 'Pin: keep the chart open beside the monitor'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/></svg>${pinned ? 'Unpin' : 'Pin'}</button><button id="pPClose">Close</button></div>
      <div class="meta">${sc.sx}, ${age(sc)}, ~${sc.wt} kg${sc.a !== 'adult' ? ` · 2 J/kg = ${Math.round(sc.wt * 2)} J` : ''}</div>
      <p style="font-size:14px;line-height:1.4;margin:8px 0">${esc(sc.h)}</p><ul>${sc.f.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <div class="q"><button data-q="Pulse check">Pulse check</button><button data-q="Blood glucose check">Check glucose</button><button data-q="ev">Event (drugs)</button><button data-q="re">Reassess</button></div>
      <div class="meta" style="margin-bottom:4px">What you notice (newest first)</div><div class="stl">${R.status.map(x => `<div><span>${mmss(x.t)}</span>${esc(x.txt)}</div>`).join('') || '<div>—</div>'}</div>
      <button class="end" id="pEnd">End scenario &amp; debrief</button>`;
    $('pPClose').addEventListener('click', () => panel.classList.add('hide'));
    $('pPin').addEventListener('click', () => { setPin(!pinned); hud(); });
    panel.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { const q = b.dataset.q; if (q === 'ev') { if (!pinned) panel.classList.add('hide'); $('bEvent').click(); } else if (q === 're') reassess(); else window.KFD15 && KFD15.log(q); }));
    $('pEnd').addEventListener('click', debrief);
  }
  function reassess() {
    const s = S(); const pulse = !R.ar;
    const txt = pulse && A[R.sc.x] && A[R.sc.x].reassess ? A[R.sc.x].reassess() : !pulse ? 'Unresponsive, not breathing, no pulse' : `${s.sbp < 80 ? 'Pale, cool, ' : s.sbp < 90 ? 'Pale, ' : 'Color improving, '}${R.fixed || R.converted ? 'more alert, ' : ''}RR ${s.rr}, SpO2 ${s.spo2Off ? '--' : s.spo2}%`;
    log('act', 'Reassessment'); say('Reassess: ' + txt);
  }
  hudBtn.addEventListener('click', () => { panel.classList.toggle('hide'); hud(); });

  function debrief() {
    if (!R) return; R.ended = true; panel.classList.add('hide');
    const L = crit(); const okN = L.filter(c => c.ok).length; const score = L.length ? Math.round(100 * okN / L.length) : 100;
    const s = S(); const end = R.ar ? 'Still in cardiac arrest' : R.outcome || (R.everArrest ? 'Pulse present' : 'Patient condition unchanged');
    const errs = R.err; const notes = R.log.filter(l => l.kind === 'note');
    ovl.innerHTML = `<div class="card"><div class="meta">${R.sc.id} · ${esc(R.sc.c)} · ${mmss(now())} elapsed</div><h3>Debrief — ${esc(R.sc.t)}</h3>
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:8px"><div class="score">${score}%</div><div><b>Outcome:</b> ${esc(end)}<br><span class="meta">${okN} of ${L.length} critical actions · ${errs.length} error${errs.length === 1 ? '' : 's'}</span></div></div>
      <h4>Critical actions (KFD protocol)</h4><div class="crit">${L.map(c => `<span class="${c.ok ? 'y' : 'n'}">${c.ok ? '✓' : '✗'}</span><span>${esc(c.label)}</span><span class="dt">${esc(c.detail)}</span>`).join('') || '<span></span><span>—</span><span></span>'}</div>
      ${(R.doses || []).length ? `<h4>Dose calculations (${R.doses.filter(d => d.ok).length} of ${R.doses.length} correct)</h4><div class="crit">${R.doses.map(d => `<span class="${d.ok ? 'y' : 'n'}">${d.ok ? '✓' : '✗'}</span><span>${mmss(d.t)} ${esc(d.n)}: ${d.skipped ? 'not calculated' : 'gave ' + esc(d.dose + ' ' + d.unit)}</span><span class="dt">${d.ok ? (d.upto ? 'Within protocol' : 'Correct') : d.correct != null ? (d.upto ? 'Limit: <b>up to ' : 'Correct dose: <b>') + esc(d.correct + ' ' + d.unit) + '</b>' + (d.alt ? ' (or ' + esc(d.alt + ' ' + d.unit) + ')' : '') + ' — ' + esc(d.how) : 'No weight given'}</span>`).join('')}</div>` : ''}
      ${errs.length ? `<h4>Errors</h4><ul>${errs.map(e => `<li>${mmss(e.t)} — ${esc(e.txt)}</li>`).join('')}</ul>` : ''}
      ${notes.length ? `<h4>Notes</h4><ul>${notes.map(e => `<li>${mmss(e.t)} — ${esc(e.txt)}</li>`).join('')}</ul>` : ''}
      <h4>Timeline</h4><div class="tl">${R.log.filter(l => l.kind !== 'err').map(l => `<div class="${l.kind}">${mmss(l.t)}  ${esc(l.txt)}${l.dose ? ' — ' + esc(l.dose) : ''}</div>`).join('')}</div>
      <p class="meta" style="margin-top:8px">Grey lines show the chance the system rolled for each attempt — the same action can succeed one run and fail the next.</p>
      <h4>Reference</h4><p>KFD 2026 protocols: ${esc(REF[R.sc.x] || '')}</p>
      <div class="btns"><button class="go2" id="pAgain">Run again</button><button id="pNext">Next random (${esc(R.sc.c)})</button><button id="pList2">Scenario list</button><button id="pMon">Back to monitor</button></div></div>`;
    ovl.classList.remove('hide');
    const sc = BANK.find(x => x.id === R.sc.id);
    $('pAgain').addEventListener('click', () => start(sc));
    $('pNext').addEventListener('click', () => { const L2 = BANK.filter(x => x.c === sc.c && x.id !== sc.id); brief(pick(L2.length ? L2 : BANK)); });
    $('pList2').addEventListener('click', () => { ovl.classList.add('hide'); document.body.classList.remove('practicing'); openPicker(); });
    $('pMon').addEventListener('click', () => ovl.classList.add('hide'));
    log('state', 'Debrief');
  }
  if (location.hash === '#practice') setTimeout(openPicker, 0);
  window.KFDP = { ff: sec => { if (R) { R.t0 -= sec * 1000; tick(); } }, bank: BANK, start: id => start(BANK.find(s => s.id === id)), state: () => R, debrief, crit: () => R && crit(), openPicker };
})();
