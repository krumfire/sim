// Generates scenarios/practice.js — 540 self-running practice scenarios (separate from the 200-scenario instructor bank).
// Each scenario carries a start state for the monitor and parameters the practice engine (js/practice.js) uses to decide outcomes.
// Doses, energies and actions follow the 2026 KFD EMS Treatment Protocols (page numbers in REF).
// Run: node scenarios/practice/gen.js
'use strict';
const fs = require('fs'), path = require('path');
let seed = 20261216;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const rf = (a, b, d = 2) => +(a + rnd() * (b - a)).toFixed(d);
const pick = a => a[Math.floor(rnd() * a.length)];
const chance = p => rnd() < p;
const r5 = v => Math.round(v / 5) * 5;

const SCN = [];
let n = 0;
function add(o) {
  n++; o.id = 'P' + String(n).padStart(3, '0');
  o.s = Object.assign({ pattern: 'normal', cap: '', capTh: 60 }, o.s);
  SCN.push(o);
}
// ---------- patients ----------
const ADULT = () => { const sx = pick(['M', 'F']); const y = ri(24, 88); const wt = sx === 'M' ? ri(68, 125) : ri(52, 105); return { sx, y, wt, a: 'adult' }; };
const OLD = () => { const p = ADULT(); p.y = ri(62, 92); return p; };
const CHILD = () => { const y = ri(2, 11); const wt = Math.round(y * 2.6 + 9 + ri(-2, 3)); return { sx: pick(['M', 'F']), y, wt: Math.min(wt, 36), a: 'child' }; };
const INFANT = () => { const mo = ri(2, 11); return { sx: pick(['M', 'F']), y: 0, mo, wt: Math.round(4 + mo * 0.55), a: 'infant' }; };
const who = p => p.a === 'infant' ? `${p.mo}-month-old ${p.sx === 'M' ? 'boy' : 'girl'}` : p.a === 'child' ? `${p.y}-year-old ${p.sx === 'M' ? 'boy' : 'girl'}` : `${p.y}-year-old ${p.sx === 'M' ? 'man' : 'woman'}`;
const ab = p => p.a === 'infant' ? `${p.mo} mo ${p.sx}` : `${p.y} ${p.sx}`;
const PLACES = ['home', 'grocery store', 'church', 'gym', 'restaurant', 'office', 'job site', 'ball field', 'apartment', 'nursing home', 'gas station', 'school', 'park', 'parking lot', 'feed store', 'warehouse', 'truck stop', 'barn'];
const HX = ['HTN', 'diabetes', 'high cholesterol', 'prior MI', 'CHF', 'COPD', 'smoker', 'no known history', 'AFib on apixaban', 'CKD', 'stents ×2', 'obesity'];
const MEDS = ['lisinopril', 'metformin', 'atorvastatin', 'metoprolol', 'aspirin', 'furosemide', 'amlodipine', 'insulin', 'apixaban', 'none'];
const hx = () => { const h = new Set(); for (let i = ri(1, 3); i > 0; i--) h.add(pick(HX)); if (h.size > 1) h.delete('no known history'); return [...h].join(', '); };
const meds = () => { const m = new Set(); for (let i = ri(1, 3); i > 0; i--) m.add(pick(MEDS)); if (m.size > 1) m.delete('none'); return [...m].join(', '); };
const skin = (bad) => bad ? pick(['pale, cool, diaphoretic', 'gray and clammy', 'mottled, cool', 'pale and sweaty']) : pick(['warm, dry, normal color', 'pink, warm', 'slightly pale, warm']);

// ---------- 1. VF / pVT arrest, adult ----------
for (let i = 0; i < 45; i++) {
  const p = ADULT(); const wit = pick(['ems', 'bystander', 'bystander', 'unwit']); const pvt = chance(0.2); const refr = chance(0.25); const place = pick(PLACES);
  const rhythm = pvt ? 'vt' : pick(['vf', 'vf', 'fvf']);
  add({ c: 'Cardiac arrest', x: 'vf', ...p, diff: refr ? 'Advanced' : 'Intermediate',
    t: `${pvt ? 'Pulseless VT' : 'VF'} arrest — ${ab(p)} ${wit === 'ems' ? 'collapses in front of crew' : 'collapsed at ' + place}`,
    d: `Unresponsive ${p.sx === 'M' ? 'male' : 'female'}, ${wit === 'ems' ? 'patient collapses while you are taking a history' : wit === 'bystander' ? 'bystander CPR in progress' : 'found down, unknown down time, no CPR'}.`,
    h: `${who(p)} ${wit === 'ems' ? 'complaining of chest pressure, then slumps over' : 'collapsed at the ' + place}. History: ${hx()}. Meds: ${meds()}.`,
    f: ['Unresponsive, apneic or agonal breathing', 'No carotid pulse', skin(true), wit === 'unwit' ? 'Dependent lividity absent; down time unknown' : 'Down time ~' + ri(2, 8) + ' min'],
    s: { rhythm, hr: pvt ? ri(170, 220) : 0, spo2: 0, rr: 0, etco2: ri(6, 12), sbp: 0, dbp: 0, spo2Off: 1 },
    p: { wit, base: refr ? rf(0.08, 0.15) : rf(0.25, 0.45), refr, rearrest: rf(0, 0.3), cprCo2: ri(12, 24), rosc: { rhythm: pick(['st', 'nsr', 'sb']), hr: ri(58, 118), sbp: ri(78, 132), dbp: ri(44, 80), spo2: ri(88, 97), etco2: ri(34, 48) }, pattern: pick(['normal', 'ant', 'inf', 'antlat', 'normal']) } });
}
// ---------- 2. VF peds ----------
for (let i = 0; i < 10; i++) {
  const p = chance(0.7) ? CHILD() : INFANT(); const cause = pick(['commotio cordis (baseball to chest)', 'electrical shock from outlet', 'known long QT', 'myocarditis', 'TCA ingestion']);
  add({ c: 'Pediatric arrest', x: 'vf', ...p, diff: 'Advanced',
    t: `Pediatric VF — ${ab(p)}, ${cause}`, d: `Child unresponsive, ${pick(['parent', 'coach', 'teacher'])} doing CPR.`,
    h: `${who(p)} (${p.wt} kg) collapsed after ${cause}. Bystander CPR in progress.`,
    f: ['Unresponsive, apneic', 'No pulse', skin(true), `Weight ~${p.wt} kg (length-based tape)`],
    s: { rhythm: 'vf', hr: 0, spo2: 0, rr: 0, etco2: ri(6, 10), sbp: 0, dbp: 0, spo2Off: 1 },
    p: { wit: 'bystander', base: rf(0.3, 0.5), refr: false, rearrest: rf(0, 0.2), cprCo2: ri(14, 24), rosc: { rhythm: 'st', hr: ri(110, 160), sbp: ri(70, 100), dbp: ri(40, 62), spo2: ri(90, 98), etco2: ri(32, 44) } } });
}
// ---------- 3. Asystole / PEA adult with reversible causes ----------
const CAUSES = [
  ['hyperk', 'Dialysis patient who missed 2 sessions', 'Peaked T waves on the last strip the family has; fistula left arm', { rhythm: 'idio', hr: 34, pattern: 'hyperk' }],
  ['opioid', 'Found in a bathroom with a needle nearby', 'Pinpoint pupils, track marks', { rhythm: 'asys', hr: 0 }],
  ['hypovol', 'Vomiting blood for 2 days, collapsed in the hallway', 'Coffee-ground emesis, very pale', { rhythm: 'st', hr: 128 }],
  ['hypogly', 'Insulin-dependent diabetic, not seen since last night', 'Insulin pens on the counter, no food eaten', { rhythm: 'sb', hr: 48 }],
  ['tension', 'Fell from a ladder, short of breath, then arrested', 'Absent breath sounds on the right, JVD, trachea shifted', { rhythm: 'st', hr: 118 }],
  ['ccb', 'Calcium-channel and beta-blocker toxicity per family', 'Home medication bottles brought by family', { rhythm: 'junc', hr: 38 }],
  ['hypoxia', 'Choking on food at a restaurant, obstruction cleared by bystander', 'Cyanotic, food bolus removed', { rhythm: 'sb', hr: 42 }],
  ['unknown', 'Found unresponsive in bed by spouse', 'Cool to touch centrally; no obvious cause', { rhythm: 'asys', hr: 0 }]];
for (let i = 0; i < 45; i++) {
  const p = ADULT(); const C = CAUSES[i % CAUSES.length]; const pea = C[3].rhythm !== 'asys' && chance(0.8);
  const st = pea ? C[3] : { rhythm: 'asys', hr: 0 };
  add({ c: 'Cardiac arrest', x: 'pea', ...p, diff: C[0] === 'unknown' ? 'Basic' : 'Advanced',
    t: `${pea ? 'PEA' : 'Asystole'} — ${ab(p)}, ${C[1].toLowerCase()}`, d: `Unresponsive ${p.sx === 'M' ? 'male' : 'female'}, CPR instructions given by dispatch.`,
    h: `${who(p)}. ${C[1]}. History: ${hx()}.`, f: ['Unresponsive, apneic', 'No pulse', C[2], skin(true)],
    s: Object.assign({ hr: 0, spo2: 0, rr: 0, etco2: ri(5, 12), sbp: 0, dbp: 0, spo2Off: 1, pattern: 'normal' }, st),
    p: { cause: C[0], base: rf(0.03, 0.07), fixedP: rf(0.45, 0.7), toVF: C[0] === 'unknown' ? rf(0, 0.15) : 0, cprCo2: ri(8, 22), rosc: { rhythm: pick(['st', 'nsr', 'sb']), hr: ri(60, 124), sbp: ri(74, 118), dbp: ri(40, 72), spo2: ri(86, 96), etco2: ri(30, 44) } } });
}
// ---------- 4. Pediatric asystole / PEA ----------
const PCAUSE = [['hypoxia', 'Drowning in a backyard pool', 'Wet, cyanotic, water from airway'], ['hypoxia', 'Found prone in crib', 'Cyanotic, still warm'], ['hypovol', 'Severe vomiting and diarrhea for 3 days', 'Sunken eyes, no tears'], ['hypoxia', 'Choked on a grape', 'Object removed by parent'], ['opioid', 'Accidental opioid exposure at home', 'Pinpoint pupils']];
for (let i = 0; i < 10; i++) {
  const p = chance(0.5) ? CHILD() : INFANT(); const C = PCAUSE[i % PCAUSE.length]; const pea = chance(0.5);
  add({ c: 'Pediatric arrest', x: 'pea', ...p, diff: 'Advanced',
    t: `Pediatric ${pea ? 'PEA' : 'asystole'} — ${ab(p)}, ${C[1].toLowerCase()}`, d: 'Child not breathing, parent hysterical.',
    h: `${who(p)} (${p.wt} kg). ${C[1]}.`, f: ['Unresponsive, apneic', 'No pulse', C[2], `Weight ~${p.wt} kg`],
    s: { rhythm: pea ? 'sb' : 'asys', hr: pea ? ri(30, 45) : 0, spo2: 0, rr: 0, etco2: ri(5, 10), sbp: 0, dbp: 0, spo2Off: 1 },
    p: { cause: C[0], base: rf(0.05, 0.1), fixedP: rf(0.5, 0.75), toVF: 0, cprCo2: ri(10, 20), rosc: { rhythm: 'st', hr: ri(120, 165), sbp: ri(64, 92), dbp: ri(36, 58), spo2: ri(86, 96), etco2: ri(30, 42) } } });
}
// ---------- 5. Torsades ----------
for (let i = 0; i < 12; i++) {
  const p = ADULT(); const pulse = chance(0.5);
  add({ c: 'Tachycardia', x: 'tdp', ...p, diff: 'Advanced',
    t: `Torsades — ${ab(p)}, ${pick(['on methadone', 'on ondansetron and azithromycin', 'alcoholic with diarrhea', 'known long QT', 'taking sotalol'])}`,
    d: pulse ? 'Dizzy, keeps passing out.' : 'Collapsed, unresponsive.',
    h: `${who(p)} with ${pulse ? 'recurrent syncope and palpitations' : 'sudden collapse'}. History: ${hx()}.`,
    f: pulse ? ['Drowsy, confused between episodes', 'Weak radial pulse', skin(true)] : ['Unresponsive', 'No pulse', skin(true)],
    s: { rhythm: 'tdp', hr: ri(200, 250), spo2: pulse ? ri(86, 93) : 0, rr: pulse ? ri(18, 26) : 0, etco2: pulse ? ri(28, 34) : ri(6, 12), sbp: pulse ? ri(70, 86) : 0, dbp: pulse ? ri(38, 50) : 0, spo2Off: pulse ? 0 : 1 },
    p: { pulse, mgP: rf(0.6, 0.8), shockP: rf(0.5, 0.75), post: { rhythm: 'nsr', hr: ri(68, 96), sbp: ri(108, 138), dbp: ri(64, 84), spo2: ri(95, 99), pattern: 'longqt' }, loseT: pulse ? ri(150, 300) : 0 } });
}
// ---------- 6. SVT ----------
function svt(stable, peds) {
  const p = peds ? (chance(0.6) ? CHILD() : INFANT()) : ADULT(); const hr = peds ? (p.a === 'infant' ? ri(230, 290) : ri(200, 260)) : ri(165, 230);
  const conscious = stable || chance(0.6);
  const sbp = stable ? (peds ? ri(85, 105) : ri(108, 140)) : (peds ? ri(55, 70) : ri(68, 86));
  add({ c: peds ? 'Pediatric tachycardia' : 'Tachycardia', x: 'svt', ...p, diff: stable ? 'Basic' : 'Intermediate',
    t: `${stable ? 'Stable' : 'Unstable'} SVT — ${ab(p)}, ${pick(['racing heart', 'palpitations after coffee', 'dizzy at work', 'chest fluttering', 'short of breath', 'near-syncope'])}`,
    d: peds ? `${p.a === 'infant' ? 'Infant fussy, not feeding' : 'Child says heart is beating fast'}.` : 'Heart racing, feels weak.',
    h: `${who(p)}${peds ? ` (${p.wt} kg)` : ''} with sudden-onset rapid heartbeat ${ri(15, 90)} min ago. ${stable ? 'Alert and talking in full sentences.' : conscious ? 'Confused, chest pain, short of breath.' : 'Barely responsive.'} History: ${peds ? 'none' : hx()}.`,
    f: [stable ? 'Alert, anxious' : conscious ? 'Altered, diaphoretic' : 'Responds to pain only', `Radial pulse rapid and ${stable ? 'strong' : 'weak'}`, skin(!stable), 'Lungs clear'],
    s: { rhythm: 'svt', hr, spo2: stable ? ri(95, 99) : ri(88, 94), rr: ri(18, 28), etco2: ri(30, 36), sbp, dbp: Math.round(sbp * 0.62) },
    p: { stable, conscious, valsP: rf(0.1, 0.3), adenP: [rf(0.5, 0.7), rf(0.65, 0.85)], k: rf(0.85, 1.05), loseT: stable ? 0 : ri(240, 480), post: { rhythm: 'st', hr: peds ? ri(110, 140) : ri(88, 112), sbp: peds ? ri(90, 108) : ri(112, 138), dbp: peds ? ri(55, 66) : ri(68, 84), spo2: ri(96, 99) } } });
}
for (let i = 0; i < 25; i++) svt(true, false);
for (let i = 0; i < 30; i++) svt(false, false);
for (let i = 0; i < 12; i++) svt(chance(0.5), true);
// ---------- 7. AF / flutter ----------
function af(stable, flutter) {
  const p = OLD(); const hr = flutter ? pick([150, 150, 145, 155]) : ri(152, 196); const sbp = stable ? ri(104, 142) : ri(66, 86);
  add({ c: 'Tachycardia', x: 'af', ...p, diff: stable ? 'Basic' : 'Intermediate',
    t: `${stable ? 'Stable' : 'Unstable'} ${flutter ? 'atrial flutter' : 'AFib RVR'} — ${ab(p)}, ${pick(['weak and dizzy', 'short of breath', 'chest tightness', 'fell at home', 'palpitations since morning'])}`,
    d: stable ? 'Fast irregular heartbeat, feels short of breath.' : 'Weak, dizzy, nearly passed out.',
    h: `${who(p)} with ${flutter ? 'regular' : 'irregular'} rapid heartbeat for ${ri(1, 12)} hours. ${stable ? 'Alert.' : 'Confused, hypotensive.'} History: ${hx()}. Meds: ${meds()}.`,
    f: [stable ? 'Alert, mildly anxious' : 'Altered, diaphoretic', flutter ? 'Regular rapid pulse' : 'Irregularly irregular pulse', skin(!stable), chance(0.4) ? 'Fine crackles at the bases' : 'Lungs clear'],
    s: { rhythm: flutter ? 'aflut' : 'afib', hr, spo2: stable ? ri(93, 98) : ri(87, 93), rr: ri(18, 28), etco2: ri(30, 38), sbp, dbp: Math.round(sbp * 0.62), ratio: 2 },
    p: { stable, conscious: stable || chance(0.7), flutter, k: rf(0.85, 1.05), amioRate: rf(0.65, 0.8), amioConv: rf(0.1, 0.3), loseT: stable ? 0 : ri(300, 540), post: { rhythm: chance(0.6) ? 'nsr' : 'afib', hr: ri(72, 104), sbp: ri(108, 136), dbp: ri(62, 82), spo2: ri(94, 98) } } });
}
for (let i = 0; i < 25; i++) af(false, false);
for (let i = 0; i < 15; i++) af(true, false);
for (let i = 0; i < 15; i++) af(false, true);
// ---------- 8. VT with a pulse ----------
function vt(stable) {
  const p = ADULT(); const sbp = stable ? ri(100, 132) : ri(66, 86); const conscious = stable || chance(0.6);
  add({ c: 'Tachycardia', x: 'vt', ...p, diff: stable ? 'Intermediate' : 'Advanced',
    t: `${stable ? 'Stable' : 'Unstable'} VT with a pulse — ${ab(p)}, ${pick(['palpitations', 'chest pain', 'syncope at church', 'short of breath', 'prior MI, feels funny'])}`,
    d: stable ? 'Heart racing, otherwise OK.' : 'Chest pain, passing out.',
    h: `${who(p)} with wide-complex tachycardia. ${stable ? 'Alert, mild chest discomfort.' : conscious ? 'Pale, confused, chest pain.' : 'Responds to pain only.'} History: ${hx()}.`,
    f: [stable ? 'Alert' : conscious ? 'Confused' : 'Unresponsive to voice', `Pulse rapid, ${stable ? 'palpable radial' : 'weak carotid only'}`, skin(!stable)],
    s: { rhythm: 'vt', hr: ri(150, 210), spo2: stable ? ri(93, 98) : ri(86, 92), rr: ri(18, 28), etco2: ri(28, 36), sbp, dbp: Math.round(sbp * 0.62) },
    p: { stable, conscious, amioP: [rf(0.25, 0.4), rf(0.35, 0.5)], k: rf(0.85, 1.05), loseT: stable ? ri(600, 900) : ri(180, 360), post: { rhythm: pick(['nsr', 'st', 'sb']), hr: ri(62, 104), sbp: ri(104, 136), dbp: ri(62, 82), spo2: ri(94, 98), pattern: pick(['normal', 'lbbb', 'normal']) } } });
}
for (let i = 0; i < 25; i++) vt(false);
for (let i = 0; i < 20; i++) vt(true);
// ---------- 9. Bradycardia ----------
function brady(kind) {
  const p = kind === 'peds' ? (chance(0.5) ? CHILD() : INFANT()) : OLD();
  const R = { sinus: ['sb', ri(32, 44)], block: [pick(['avb3', 'avb3', 'mob2']), ri(28, 42)], hyperk: ['hyk', ri(30, 44)], peds: ['sb', p.a === 'infant' ? ri(48, 58) : ri(40, 54)] }[kind];
  const sbp = kind === 'peds' ? ri(50, 66) : ri(62, 84);
  const why = { sinus: pick(['took extra metoprolol', 'inferior MI', 'vomiting, vagal', 'hypothermic after a fall']), block: pick(['weak and dizzy for 2 days', 'syncope while walking', 'new block, prior MI', 'fell twice today']), hyperk: pick(['missed dialysis twice', 'on spironolactone and lisinopril, kidney failure', 'dialysis patient, weak']), peds: pick(['respiratory infection, working hard to breathe', 'choked, now limp', 'near-drowning', 'RSV for 3 days']) }[kind];
  add({ c: kind === 'peds' ? 'Pediatric bradycardia' : 'Bradycardia', x: 'brady', ...p, diff: kind === 'sinus' ? 'Basic' : 'Intermediate',
    t: `${{ sinus: 'Symptomatic sinus brady', block: R[0] === 'mob2' ? '2nd-degree type II block' : 'Complete heart block', hyperk: 'Hyperkalemic bradycardia', peds: 'Pediatric bradycardia' }[kind]} — ${ab(p)}, ${why}`,
    d: kind === 'peds' ? 'Child limp, breathing funny.' : 'Weak, dizzy, low heart rate.',
    h: `${who(p)}${kind === 'peds' ? ` (${p.wt} kg)` : ''} — ${why}. ${kind === 'peds' ? 'Poor tone, grunting.' : 'Pale, lightheaded, ' + pick(['confused', 'nauseated', 'short of breath', 'chest pressure'])}. History: ${kind === 'peds' ? 'none' : hx()}.`,
    f: [kind === 'peds' ? 'Lethargic, poor tone, retractions' : 'Lethargic but answers questions', 'Slow, weak pulse', skin(true), kind === 'hyperk' ? 'Fistula right forearm with thrill' : 'Lungs ' + pick(['clear', 'with crackles at bases'])],
    s: { rhythm: R[0], hr: R[1], spo2: kind === 'peds' ? ri(78, 88) : ri(88, 95), rr: kind === 'peds' ? ri(10, 18) : ri(14, 22), etco2: ri(30, 42), sbp, dbp: Math.round(sbp * 0.6), pattern: kind === 'hyperk' ? 'hyperk' : 'normal', capTh: kind === 'peds' ? ri(40, 70) : ri(50, 110), arate: R[0] === 'avb3' || R[0] === 'mob2' ? ri(70, 95) : R[1], ratio: 3 },
    p: { kind, atrP: kind === 'sinus' ? rf(0.75, 0.9) : kind === 'peds' ? 0.3 : rf(0.05, 0.2), conscious: true, paceBP: [ri(96, 124), ri(58, 74)], caP: rf(0.6, 0.85), oxyP: kind === 'peds' ? rf(0.5, 0.8) : 0, loseT: ri(360, 600), post: { rhythm: kind === 'peds' ? 'st' : 'nsr', hr: kind === 'peds' ? ri(110, 140) : ri(64, 86), sbp: kind === 'peds' ? ri(84, 100) : ri(104, 130), dbp: kind === 'peds' ? ri(50, 62) : ri(60, 78) } } });
}
for (let i = 0; i < 15; i++) brady('sinus');
for (let i = 0; i < 30; i++) brady('block');
for (let i = 0; i < 12; i++) brady('hyperk');
for (let i = 0; i < 8; i++) brady('peds');
// ---------- 10. STEMI ----------
const STEMI = [['ant', 'anterior'], ['antlat', 'anterolateral'], ['inf', 'inferior'], ['rvi', 'inferior with RV involvement'], ['infpost', 'inferoposterior'], ['post', 'posterior'], ['lat', 'lateral'], ['dewinter', 'de Winter (LAD occlusion)'], ['stemiaVR', 'aVR elevation with diffuse ST depression']];
for (let i = 0; i < 40; i++) {
  const p = ADULT(); const S = STEMI[i % STEMI.length]; const inf = /inf|rvi|post/.test(S[0]); const pde5 = chance(0.15); const hypo = chance(0.2) || S[0] === 'rvi' && chance(0.4);
  const sbp = hypo ? ri(82, 98) : ri(108, 168);
  add({ c: 'ACS / STEMI', x: 'stemi', ...p, diff: S[0] === 'rvi' || pde5 ? 'Advanced' : 'Intermediate',
    t: `${S[1][0].toUpperCase() + S[1].slice(1)} STEMI — ${ab(p)}, ${pick(['crushing chest pain', 'jaw and arm pain', 'indigestion that won\'t go away', 'chest pressure while mowing', 'woke up with chest pain'])}`,
    d: 'Chest pain, sweaty.',
    h: `${who(p)} with chest pain for ${ri(20, 180)} min, ${pick(['radiating to the left arm', 'radiating to the jaw', 'with nausea', 'with shortness of breath'])}. Pain ${ri(6, 10)}/10. History: ${hx()}. ${pde5 ? 'Took sildenafil last night.' : 'No erectile-dysfunction medicine.'} ${chance(0.2) ? 'Took aspirin 324 mg an hour ago.' : 'Has not taken aspirin.'}`,
    f: ['Alert, anxious', skin(true), 'Lungs ' + pick(['clear', 'clear', 'crackles at bases']), `Pain ${ri(6, 10)}/10`],
    s: { rhythm: chance(0.2) ? 'sb' : chance(0.3) ? 'st' : 'nsr', hr: ri(58, 108), spo2: ri(90, 98), rr: ri(16, 24), etco2: ri(32, 40), sbp, dbp: Math.round(sbp * 0.62), pattern: S[0] },
    p: { inf, rvi: S[0] === 'rvi', pde5, hypo, vfAt: chance(0.3) ? ri(240, 600) : 0, ntgDrop: S[0] === 'rvi' ? rf(0.25, 0.4) : rf(0.08, 0.15), base: rf(0.4, 0.6), rosc: { rhythm: 'st', hr: ri(90, 116), sbp: ri(86, 112), dbp: ri(50, 70), spo2: ri(92, 97), etco2: ri(34, 44) } } });
}
// ---------- 11. Opioid overdose ----------
for (let i = 0; i < 15; i++) {
  const p = ADULT(); p.y = ri(18, 62);
  add({ c: 'Toxicology', x: 'opioid', ...p, diff: 'Basic',
    t: `Opioid overdose — ${ab(p)}, ${pick(['found in a car', 'unresponsive at a party', 'post-op on prescribed opioids', 'found at home', 'found at a bus stop'])}`,
    d: 'Unresponsive, snoring respirations.',
    h: `${who(p)} found ${pick(['slumped over', 'on the floor', 'in the driver seat'])}, breathing slow and shallow. ${pick(['Friends report opioid use', 'Bystanders suspect opioids', 'Prescribed opioids after surgery'])}.`,
    f: ['Responds to pain only', 'Pinpoint pupils', 'Shallow respirations ~' + ri(3, 6) + '/min', 'Cyanotic lips'],
    s: { rhythm: pick(['sb', 'nsr']), hr: ri(52, 72), spo2: ri(72, 84), rr: ri(3, 6), etco2: ri(58, 78), sbp: ri(96, 122), dbp: ri(58, 74) },
    p: { doses: chance(0.3) ? 2 : 1, arrestAt: chance(0.2) ? ri(240, 420) : 0, base: rf(0.3, 0.5), rosc: { rhythm: 'st', hr: ri(96, 118), sbp: ri(96, 120), dbp: ri(56, 72), spo2: ri(90, 96), etco2: ri(36, 46) }, post: { rr: ri(12, 18), spo2: ri(94, 98), etco2: ri(36, 44), hr: ri(88, 112) } } });
}
// ---------- 12. Hypoglycemia ----------
for (let i = 0; i < 10; i++) {
  const p = ADULT(); const swallow = chance(0.3);
  add({ c: 'Medical', x: 'hypogly', ...p, diff: 'Basic',
    t: `Hypoglycemia — ${ab(p)}, ${swallow ? 'shaky and sweaty' : 'unresponsive'}`, d: swallow ? 'Diabetic acting strange.' : 'Diabetic unresponsive.',
    h: `${who(p)} on ${pick(['insulin', 'glipizide', 'insulin pump'])}. ${swallow ? 'Confused but can follow commands and swallow.' : 'Unresponsive, snoring.'}`,
    f: [swallow ? 'Confused, follows commands, gag intact' : 'Responds to pain only', skin(true), 'Pupils normal'],
    s: { rhythm: 'st', hr: ri(102, 124), spo2: ri(94, 98), rr: ri(14, 20), etco2: ri(32, 38), sbp: ri(118, 150), dbp: ri(68, 88) },
    p: { bgl: ri(22, 58), swallow, post: { hr: ri(78, 96), bgl: ri(110, 160) } } });
}
// ---------- 13. Anaphylaxis ----------
for (let i = 0; i < 15; i++) {
  const p = chance(0.75) ? ADULT() : CHILD(); const hypo = chance(0.6); const wheeze = chance(0.6);
  add({ c: p.a === 'adult' ? 'Medical' : 'Pediatric medical', x: 'anaph', ...p, diff: 'Intermediate',
    t: `Anaphylaxis — ${ab(p)}, ${pick(['bee sting', 'peanuts at a restaurant', 'new antibiotic', 'shrimp', 'fire ants'])}`, d: 'Allergic reaction, trouble breathing.',
    h: `${who(p)}${p.a !== 'adult' ? ` (${p.wt} kg)` : ''} with hives, ${wheeze ? 'wheezing' : 'throat tightness'} and ${hypo ? 'dizziness' : 'swelling'} after exposure ${ri(5, 30)} min ago.`,
    f: ['Anxious, hoarse voice', 'Diffuse hives', wheeze ? 'Diffuse expiratory wheezes' : 'Stridor-free, lips swelling', skin(hypo)],
    s: { rhythm: 'st', hr: p.a === 'adult' ? ri(118, 142) : ri(140, 170), spo2: wheeze ? ri(86, 92) : ri(92, 96), rr: ri(24, 34), etco2: ri(26, 32), sbp: hypo ? (p.a === 'adult' ? ri(64, 84) : ri(58, 70)) : ri(102, 120), dbp: hypo ? ri(34, 48) : ri(60, 72), cap: wheeze ? 'shark' : '' },
    p: { hypo, wheeze, epiDoses: chance(0.35) ? 2 : 1, loseT: ri(300, 480), post: { hr: p.a === 'adult' ? ri(100, 118) : ri(120, 140), sbp: p.a === 'adult' ? ri(104, 124) : ri(90, 104), dbp: ri(60, 74), spo2: ri(95, 99), rr: ri(16, 22) } } });
}
// ---------- 14. Non-traumatic shock ----------
for (let i = 0; i < 12; i++) {
  const p = OLD(); const kind = pick(['sepsis', 'GI bleed', 'dehydration']);
  add({ c: 'Medical', x: 'shock', ...p, diff: 'Intermediate',
    t: `Shock (${kind}) — ${ab(p)}, ${{ sepsis: 'fever and confusion', 'GI bleed': 'black stools and weakness', dehydration: 'vomiting for 3 days' }[kind]}`,
    d: 'Weak, confused.', h: `${who(p)} — ${{ sepsis: 'urinary infection, fever 103°F, confused', 'GI bleed': 'melena for 2 days, dizzy when standing', dehydration: 'vomiting and diarrhea, poor intake' }[kind]}. History: ${hx()}.`,
    f: ['Confused', skin(true), kind === 'sepsis' ? 'Hot to touch' : 'Cool extremities', 'Delayed cap refill'],
    s: { rhythm: 'st', hr: ri(118, 140), spo2: ri(90, 96), rr: ri(22, 30), etco2: ri(22, 28), sbp: ri(68, 84), dbp: ri(36, 48), tF: kind === 'sepsis' ? 103 : 98.4 },
    p: { kind, perBolus: [ri(6, 10), ri(4, 7)], post: { hr: ri(96, 110), sbp: ri(96, 112), dbp: ri(56, 66) } } });
}
// ---------- 15. Tension pneumothorax ----------
for (let i = 0; i < 10; i++) {
  const p = ADULT(); const why = pick(['MVC, steering wheel to chest', 'stabbed in the right chest', 'COPD on CPAP, sudden worsening', 'fell off a roof', 'intubated patient getting harder to bag']);
  add({ c: 'Trauma / airway', x: 'tpx', ...p, diff: 'Intermediate',
    t: `Tension pneumothorax — ${ab(p)}, ${why}`, d: 'Difficulty breathing.',
    h: `${who(p)} — ${why}. Severe respiratory distress, getting worse.`,
    f: ['Agitated, air hungry', 'Absent breath sounds ' + pick(['right', 'left']), 'JVD, trachea shifting', skin(true)],
    s: { rhythm: 'st', hr: ri(128, 148), spo2: ri(76, 86), rr: ri(32, 42), etco2: ri(24, 30), sbp: ri(70, 86), dbp: ri(40, 52) },
    p: { loseT: ri(240, 420), post: { hr: ri(100, 116), spo2: ri(92, 97), sbp: ri(104, 124), dbp: ri(62, 74), rr: ri(20, 24) } } });
}
// ---------- 16. Respiratory distress ----------
function resp(kind, severe) {
  const p = kind === 'asthma' && chance(0.3) ? CHILD() : kind === 'asthma' ? ADULT() : OLD(); const hy = kind === 'chf' ? ri(168, 214) : ri(120, 150);
  add({ c: 'Respiratory', x: 'resp', ...p, diff: severe ? 'Intermediate' : 'Basic',
    t: `${severe ? 'Severe ' : ''}${{ asthma: 'asthma attack', copd: 'COPD exacerbation', chf: 'CHF / pulmonary edema' }[kind]} — ${ab(p)}`,
    d: 'Difficulty breathing.', h: `${who(p)}${p.a !== 'adult' ? ` (${p.wt} kg)` : ''} with ${severe ? 'severe' : 'moderate'} shortness of breath, ${kind === 'chf' ? 'orthopnea and leg swelling' : 'used inhaler without relief'}. ${severe ? 'Speaking 1–2 words.' : 'Short sentences.'}`,
    f: [severe ? 'Tripod, 1–2 word sentences' : 'Short sentences', kind === 'chf' ? 'Crackles halfway up' : (severe ? 'Diminished breath sounds, faint wheeze' : 'Diffuse wheezes'), severe ? 'Accessory muscle use' : 'Mild retractions', kind === 'chf' ? 'Pitting edema' : 'No edema'],
    s: { rhythm: 'st', hr: p.a === 'adult' ? ri(108, 128) : ri(140, 160), spo2: severe ? ri(80, 87) : ri(88, 92), rr: severe ? ri(32, 40) : ri(24, 30), etco2: kind === 'chf' ? ri(30, 36) : severe ? ri(48, 62) : ri(36, 44), sbp: hy, dbp: Math.round(hy * 0.6), cap: kind === 'chf' ? '' : 'shark' },
    p: { kind, severe, post: { spo2: ri(94, 98), rr: ri(16, 22), hr: p.a === 'adult' ? ri(90, 104) : ri(110, 130), etco2: ri(36, 42) }, loseT: severe ? ri(420, 660) : 0 } });
}
for (let i = 0; i < 8; i++) resp('asthma', i % 2 === 0);
for (let i = 0; i < 6; i++) resp('copd', i % 2 === 0);
for (let i = 0; i < 6; i++) resp('chf', i % 2 === 0);
// ---------- 17. Hypothermic VF ----------
for (let i = 0; i < 5; i++) {
  const p = ADULT(); const tF = rf(80, 88, 1);
  add({ c: 'Environmental', x: 'hypovf', ...p, diff: 'Advanced',
    t: `Hypothermic VF arrest — ${ab(p)}, ${pick(['found in a ditch in January', 'fell through pond ice', 'elderly, found on cold kitchen floor', 'hunter lost overnight', 'homeless, under a bridge'])}`,
    d: 'Unresponsive, cold.', h: `${who(p)} found in the cold. Core temp ${tF}°F (${((tF - 32) / 1.8).toFixed(1)}°C).`,
    f: ['Unresponsive', 'No pulse after 60-second check', 'Very cold, stiff', 'Wet clothing'],
    s: { rhythm: 'vf', hr: 0, spo2: 0, rr: 0, etco2: ri(5, 10), sbp: 0, dbp: 0, spo2Off: 1, tF },
    p: { tF, base: 0.08, cprCo2: ri(8, 16), rosc: { rhythm: 'sb', hr: ri(38, 52), sbp: ri(70, 90), dbp: ri(40, 52), spo2: ri(86, 94), etco2: ri(28, 36) } } });
}
// ---------- 18. WPW with AF ----------
for (let i = 0; i < 6; i++) {
  const p = ADULT(); p.y = ri(18, 45);
  add({ c: 'Tachycardia', x: 'wpwaf', ...p, diff: 'Advanced',
    t: `Pre-excited AFib (WPW) — ${ab(p)}, ${pick(['palpitations at the gym', 'known WPW, racing heart', 'dizzy after energy drinks'])}`,
    d: 'Heart racing, dizzy.', h: `${who(p)} with very fast irregular wide-complex heartbeat. ${pick(['Known WPW', 'Told once he had "an extra pathway"', 'No history'])}.`,
    f: ['Pale, lightheaded', 'Very fast irregular pulse', skin(true)],
    s: { rhythm: 'wpwaf', hr: ri(220, 260), spo2: ri(90, 95), rr: ri(20, 26), etco2: ri(28, 34), sbp: ri(72, 88), dbp: ri(40, 52) },
    p: { k: rf(0.85, 1.05), conscious: true, loseT: ri(240, 420), post: { rhythm: 'nsr', hr: ri(72, 96), sbp: ri(112, 134), dbp: ri(66, 80), spo2: ri(96, 99), pattern: 'wpw' } } });
}
// ---------- 19. TCA overdose ----------
for (let i = 0; i < 8; i++) {
  const p = ADULT(); p.y = ri(17, 60);
  add({ c: 'Toxicology', x: 'tca', ...p, diff: 'Advanced',
    t: `TCA toxicity — ${ab(p)}, wide QRS`, d: 'Possible poisoning, getting sleepy.',
    h: `${who(p)} with suspected tricyclic antidepressant toxicity per family; symptoms began ${ri(30, 120)} min ago. Getting drowsier.`,
    f: ['Drowsy, slurred speech', 'Dilated pupils, dry flushed skin', 'Tachycardic, hypotensive'],
    s: { rhythm: 'st', hr: ri(124, 146), spo2: ri(92, 96), rr: ri(12, 18), etco2: ri(38, 46), sbp: ri(74, 88), dbp: ri(40, 52), pattern: 'tca' },
    p: { vtAt: ri(180, 360), bicarbP: rf(0.6, 0.8), post: { hr: ri(100, 116), sbp: ri(100, 118), dbp: ri(58, 70), pattern: 'normal' } } });
}
// ---------- 20. Sinus tach from sepsis (not SVT) ----------
for (let i = 0; i < 5; i++) {
  const p = OLD();
  add({ c: 'Tachycardia', x: 'stach', ...p, diff: 'Intermediate',
    t: `Sinus tachycardia (sepsis) — ${ab(p)}, fever and fast heart rate`, d: 'Fever, weak, heart racing.',
    h: `${who(p)} with fever 103.2°F, cough for 4 days, heart rate in the 150s. History: ${hx()}.`,
    f: ['Lethargic', 'Hot, flushed', 'Rhonchi right base', 'Regular rapid pulse'],
    s: { rhythm: 'st', hr: ri(148, 158), spo2: ri(89, 93), rr: ri(24, 30), etco2: ri(24, 30), sbp: ri(84, 98), dbp: ri(44, 56), tF: 103.2 },
    p: { post: { hr: ri(110, 124), sbp: ri(102, 116), dbp: ri(58, 68) } } });
}
// ---------- 21. Airway failure → RSI / failed airway (P501–P540) ----------
// The patient worsens in stages (t1, t2, t3) until a definitive airway is placed; medical therapy and BVM only buy time.
function aw(o) { add(Object.assign({ c: 'Airway / RSI', x: 'airway' }, o)); }
const vent = (co2, cap) => ({ etco2: co2, cap: cap || '' });
// head injury, GCS ≤ 8 with a gag (RSI)
for (let i = 0; i < 8; i++) {
  const p = ADULT(); p.y = ri(18, 70); const hypo = i % 3 === 2; const cush = !hypo && chance(0.3); const g = ri(5, 7);
  const mech = pick(['rollover MVC, ejected', 'fall from a 12-foot ladder', 'assault with a bat', 'motorcycle crash, no helmet', 'kicked in the head by a horse', 'fell down concrete stairs']);
  aw({ ...p, diff: 'Advanced', t: `Head injury, GCS ${g} — ${ab(p)}, ${mech}${hypo ? ', hypotensive' : ''}`, d: 'Unresponsive after a trauma.',
    h: `${who(p)} — ${mech}. Unresponsive since the event. ${hypo ? 'Also has a rigid abdomen and a femur deformity.' : 'No other obvious injuries.'} SMR in place.`,
    f: [`GCS ${g} (E1 V${g > 5 ? 2 : 1} M${g - (g > 5 ? 3 : 2)})`, 'Snoring respirations, clenched jaw, gag present', cush ? 'Unequal pupils, BP climbing' : 'Pupils sluggish', hypo ? skin(true) : 'Scalp laceration, bleeding controlled'],
    s: { rhythm: cush ? 'sb' : 'st', hr: cush ? ri(52, 60) : hypo ? ri(124, 140) : ri(96, 118), spo2: ri(84, 90), rr: ri(8, 12), etco2: ri(48, 56), sbp: hypo ? ri(76, 86) : cush ? ri(176, 196) : ri(132, 158), dbp: hypo ? ri(40, 50) : cush ? ri(96, 108) : ri(76, 92) },
    p: { kind: 'tbi', gcs: g, gag: true, hypo, hyperCO2: true, ettP: rf(0.72, 0.86), igelP: 0.85, bvmMax: 94, bvmDelay: 75, vomitAt: chance(0.6) ? ri(50, 150) : 0, t1: ri(150, 230), t2: ri(150, 200), t3: ri(130, 170), base: 0.25,
      vent: vent(ri(36, 42)), post: { spo2: ri(96, 99), hr: hypo ? ri(108, 120) : ri(84, 100), sbp: hypo ? ri(84, 96) : ri(128, 148), dbp: hypo ? ri(48, 58) : ri(72, 86) } } });
}
// status asthmaticus failing maximal therapy
for (let i = 0; i < 6; i++) {
  const p = i < 4 ? ADULT() : CHILD(); if (p.a === 'adult') p.y = ri(16, 45); else { p.y = ri(5, 11); p.wt = Math.round(p.y * 2.6 + 9); }
  aw({ ...p, diff: 'Advanced', t: `Status asthmaticus failing treatment — ${ab(p)}`, d: 'Asthma attack, getting worse.',
    h: `${who(p)}${p.a !== 'adult' ? ` (${p.wt} kg)` : ''} with asthma, ${pick(['two prior ICU admissions', 'one prior intubation', 'out of controller meds', 'sick for 2 days'])}. Used rescue inhaler ${ri(6, 12)} times. Now speaking one word at a time.`,
    f: ['Tripod, one-word answers', 'Very diminished breath sounds, faint wheeze', 'Accessory muscles, retractions', 'Getting drowsy'],
    s: { rhythm: 'st', hr: p.a === 'adult' ? ri(128, 146) : ri(158, 178), spo2: ri(80, 86), rr: p.a === 'adult' ? ri(32, 40) : ri(40, 50), etco2: ri(58, 70), sbp: ri(126, 148), dbp: ri(72, 88), cap: 'shark' },
    p: { kind: 'asthma', gcs: 13, gag: true, hyperCO2: true, ettP: rf(0.78, 0.88), igelP: 0.8, bvmMax: 86, bvmDelay: 45, medDelay: 75, t1: ri(200, 280), t2: ri(150, 200), t3: ri(120, 160), base: 0.2, esophP: 0.05,
      vent: vent(ri(54, 62), 'shark'), post: { spo2: ri(91, 95), hr: p.a === 'adult' ? ri(112, 126) : ri(140, 156), sbp: ri(110, 128), dbp: ri(64, 76) } } });
}
// inhalation injury — airway closing over time
for (let i = 0; i < 5; i++) {
  const p = ADULT(); p.y = ri(19, 66); const fire = pick(['house fire, pulled out by the engine crew', 'barn fire, trapped in the loft', 'grease fire in a closed kitchen', 'vehicle fire after a crash', 'shop fire, enclosed space']);
  aw({ ...p, diff: 'Advanced', t: `Inhalation injury — ${ab(p)}, ${fire}`, d: 'Burn patient, trouble breathing.',
    h: `${who(p)} — ${fire}. Burns to the face and neck. Voice getting hoarse over the last 10 minutes.`,
    f: ['Singed facial and nasal hair', 'Soot in the mouth, carbonaceous sputum', 'Hoarse voice, early stridor', 'Partial-thickness burns to the face and hands'],
    s: { rhythm: 'st', hr: ri(112, 130), spo2: ri(92, 95), rr: ri(24, 30), etco2: ri(34, 40), sbp: ri(132, 152), dbp: ri(78, 92) },
    p: { kind: 'burn', gcs: 15, gag: true, edema: rf(0.05, 0.07, 3), ettP: rf(0.86, 0.92), igelP: 0.75, bvmMax: 92, bvmDelay: 30, t1: ri(240, 330), t2: ri(160, 210), t3: ri(130, 170), base: 0.2, bgl: ri(110, 150),
      vent: vent(ri(36, 42)), post: { spo2: ri(95, 99), hr: ri(96, 110), sbp: ri(122, 140), dbp: ri(70, 84) } } });
}
// angioedema / anaphylaxis with airway swelling (one child → needle cric)
for (let i = 0; i < 5; i++) {
  const child = i === 4; const ace = i < 3; const p = child ? CHILD() : OLD(); if (child) { p.y = ri(6, 10); p.wt = Math.round(p.y * 2.6 + 9); } else if (!ace) p.y = ri(30, 60);
  aw({ ...p, diff: 'Advanced', t: ace ? `Angioedema (ACE inhibitor) — ${ab(p)}, tongue swelling` : `Anaphylaxis with airway swelling — ${ab(p)}, ${pick(['bee sting', 'peanuts', 'shellfish'])}`, d: 'Swelling of the face and tongue.',
    h: ace ? `${who(p)} on lisinopril for years. Woke up with lip swelling that has spread to the tongue over 40 minutes. No hives, no itching.` : `${who(p)}${child ? ` (${p.wt} kg)` : ''} with hives and rapid tongue and throat swelling ${ri(10, 20)} minutes after exposure.`,
    f: ace ? ['Massive lip and tongue swelling', 'Drooling, muffled voice', 'Early stridor', 'No hives'] : ['Hives, flushed', 'Tongue swelling, drooling', 'Stridor', 'Anxious, tripod'],
    s: { rhythm: 'st', hr: child ? ri(140, 160) : ri(104, 126), spo2: ri(90, 94), rr: child ? ri(32, 40) : ri(24, 30), etco2: ri(32, 38), sbp: ace ? ri(150, 176) : ri(88, 104), dbp: ace ? ri(84, 98) : ri(50, 62) },
    p: { kind: 'angio', gcs: 15, gag: true, edema: rf(0.05, 0.07, 3), ettP: child ? 0.35 : rf(0.62, 0.74), igelP: child ? 0.35 : 0.6, bvmMax: 90, bvmDelay: 30, medDelay: ace ? 45 : 120, t1: ri(200, 280), t2: ri(150, 190), t3: ri(120, 160), base: 0.2,
      vent: vent(ri(36, 42)), post: { spo2: ri(94, 99), hr: child ? ri(120, 136) : ri(92, 108), sbp: ace ? ri(132, 150) : ri(100, 116), dbp: ace ? ri(76, 88) : ri(60, 70) } } });
}
// mixed overdose not reversed by naloxone — no gag (crash airway)
for (let i = 0; i < 6; i++) {
  const p = ADULT(); p.y = ri(19, 58);
  aw({ ...p, diff: 'Intermediate', t: `Overdose not reversing with naloxone — ${ab(p)}, ${pick(['found at home', 'found in a motel room', 'found in a parked car', 'found at a party'])}`, d: 'Unresponsive, breathing poorly.',
    h: `${who(p)} found unresponsive. Mixed ingestion suspected; family gave intranasal naloxone with little change. ${pick(['History of chronic pain', 'History of substance use', 'No known history'])}.`,
    f: ['GCS 4, no gag reflex', 'Pupils mid-size', 'Shallow, snoring respirations', 'Vomit around the mouth'],
    s: { rhythm: pick(['sb', 'nsr']), hr: ri(56, 76), spo2: ri(78, 86), rr: ri(4, 7), etco2: ri(60, 74), sbp: ri(92, 114), dbp: ri(54, 68) },
    p: { kind: 'od', gcs: 4, gag: false, hyperCO2: true, ettP: rf(0.8, 0.9), igelP: 0.9, bvmMax: 94, bvmDelay: 75, vomitAt: ri(40, 120), medDelay: 60, t1: ri(200, 280), t2: ri(150, 200), t3: ri(130, 170), base: 0.3,
      vent: vent(ri(38, 44)), post: { spo2: ri(95, 99), hr: ri(82, 100), sbp: ri(104, 122), dbp: ri(60, 74) } } });
}
// COPD / CHF failing CPAP
for (let i = 0; i < 5; i++) {
  const p = OLD(); const sub = i < 3 ? 'copd' : 'chf';
  aw({ ...p, diff: 'Advanced', t: sub === 'copd' ? `COPD failing CPAP — ${ab(p)}, CO2 retention` : `Pulmonary edema failing CPAP — ${ab(p)}`, d: 'Difficulty breathing, getting sleepy.',
    h: sub === 'copd' ? `${who(p)} with COPD on home oxygen, ${ri(3, 5)} days of worsening cough. Family says ${p.sx === 'M' ? 'he has' : 'she has'} become hard to wake.` : `${who(p)} with CHF, woke up unable to breathe, pink frothy sputum. History: ${hx()}.`,
    f: sub === 'copd' ? ['Drowsy, hard to rouse (GCS 10)', 'Very diminished breath sounds', 'Pursed lips, barrel chest', 'Warm, flushed'] : ['Confused, agitated (GCS 11)', 'Crackles throughout', 'Pink frothy sputum', 'Diaphoretic, pitting edema'],
    s: { rhythm: sub === 'chf' && chance(0.4) ? 'afib' : 'st', hr: ri(112, 132), spo2: sub === 'copd' ? ri(80, 86) : ri(76, 84), rr: sub === 'copd' ? ri(28, 34) : ri(34, 42), etco2: sub === 'copd' ? ri(70, 86) : ri(30, 36), sbp: sub === 'copd' ? ri(132, 156) : ri(186, 214), dbp: sub === 'copd' ? ri(74, 88) : ri(104, 122), cap: sub === 'copd' ? 'shark' : '' },
    p: { kind: 'copd', sub, gcs: sub === 'copd' ? 10 : 11, gag: true, hyperCO2: sub === 'copd', ettP: rf(0.78, 0.88), igelP: 0.85, bvmMax: 90, bvmDelay: 45, medDelay: 100, t1: ri(220, 300), t2: ri(150, 200), t3: ri(130, 170), base: 0.25,
      vent: vent(sub === 'copd' ? ri(58, 66) : ri(36, 42), sub === 'copd' ? 'shark' : ''), post: { spo2: ri(92, 97), hr: ri(94, 110), sbp: sub === 'copd' ? ri(118, 136) : ri(142, 164), dbp: sub === 'copd' ? ri(66, 78) : ri(82, 96), rhythm: 'st' } } });
}
// septic, hypoxic, hypotensive — resuscitate before RSI
for (let i = 0; i < 5; i++) {
  const p = OLD();
  aw({ ...p, diff: 'Advanced', t: `Pneumonia with septic shock — ${ab(p)}, hypoxic on oxygen`, d: 'Fever, confused, breathing hard.',
    h: `${who(p)} with ${ri(3, 6)} days of cough and fever, now confused. On a non-rebreather from the first-in crew with little change. History: ${hx()}.`,
    f: ['Confused (GCS 12), tiring', 'Rhonchi and crackles on the right', 'Hot, flushed, delayed cap refill', 'Using accessory muscles'],
    s: { rhythm: 'st', hr: ri(124, 142), spo2: ri(80, 86), rr: ri(34, 42), etco2: ri(24, 30), sbp: ri(72, 84), dbp: ri(38, 48), tF: rf(102.2, 104, 1) },
    p: { kind: 'sepsis', gcs: 12, gag: true, hypo: true, ettP: rf(0.8, 0.9), igelP: 0.85, bvmMax: 90, bvmDelay: 45, medDelay: 60, t1: ri(240, 330), t2: ri(150, 200), t3: ri(130, 170), base: 0.2, esophP: 0.06,
      vent: vent(ri(30, 36)), post: { spo2: ri(92, 96), hr: ri(108, 122), sbp: ri(88, 100), dbp: ri(48, 58) } } });
}
if (SCN.length !== 540) { console.error('Expected 540, got', SCN.length); process.exit(1); }
// shuffle order within the bank is by category for browsing; keep generated order (ids grouped by type)
const out = '/* KFD Sim Monitor — practice bank (540 self-running scenarios). Generated by scenarios/practice/gen.js; edit the generator, not this file. */\nself.KFD_PRACTICE = ' + JSON.stringify(SCN) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'practice.js'), out);
const cats = {}; SCN.forEach(s => cats[s.c] = (cats[s.c] || 0) + 1);
console.log('wrote', SCN.length, 'scenarios', (out.length / 1024).toFixed(0) + ' KB', cats);
