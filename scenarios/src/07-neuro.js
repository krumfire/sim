// Neuro — Stroke p78-79, Seizures p75, transport p14-15
window.SC.push(
{id:'NE01',t:'Stroke – VAN positive, LKN 50 minutes',cat:'neuro',age:'adult',lvl:2,pt:'68 M, ~86 kg',
disp:'Medic 1, residence, male suddenly can\'t talk right.',scene:'Wife says he was fine at breakfast 50 minutes ago.',hx:'AF, not on anticoagulation. HTN.',exam:'Right facial droop, right arm drifts to the bed (severe), expressive aphasia, gaze deviation to the left.',
st:[['Initial','afib',94,96,16,36,'178/96','',{g:132}]],
tx:['BGL (132 — normal), cardiac monitor, consider 12-lead','≥20 g IV in an antecubital vein','CPSS: droop, drift, speech abnormal','VAN: weakness + aphasia + neglect/gaze → VAN positive','LKN <3.5 h + VAN+ → comprehensive stroke center; early notification','Get family cell number; bring meds and a family member','Do not lower BP routinely; no dextrose'],
pit:['Sending a VAN+ patient to a primary center','Treating BP 178/96'],db:['Walk through the VAN exam.','What destination does LKN 50 min + VAN+ require?'],ref:[78,79,14,15],dest:'Comprehensive stroke center (primary C destinations on the matrix: JPS, Texas Health Fort Worth).'},

{id:'NE02',t:'Stroke – LKN 6.5 hours, wake-up stroke',cat:'neuro',age:'adult',lvl:2,pt:'74 F, ~57 kg',
disp:'Medic 1, residence, female woke up weak on one side.',scene:'Went to bed at 2300, found at 0530.',hx:'HTN, diabetes.',exam:'Left arm moderate drift, slurred speech, no neglect or visual changes.',
st:[['Initial','nsr',82,97,16,37,'166/90','',{g:144}]],
tx:['BGL, monitor, IV','CPSS positive; VAN: weakness without visual/aphasia/neglect = VAN negative','LKN is bedtime (6.5 h ago) → 3.5-24 h window → comprehensive stroke center','Pre-notify'],
pit:['Using "time found" as onset'],db:['How do you define last known normal?'],ref:[78,79,15],dest:'Comprehensive stroke center (LKN 3.5-24 h).'},

{id:'NE03',t:'Stroke mimic – hypoglycemia',cat:'neuro',age:'adult',lvl:1,pt:'61 M, ~83 kg',
disp:'Medic 1, residence, male with slurred speech and weakness.',scene:'Sweaty, confused.',hx:'Diabetic on insulin.',exam:'Left-sided weakness, BGL 32.',
st:[['Initial','st',104,97,18,36,'148/88','',{g:32}],['After D50','nsr',86,98,16,37,'140/84','Weakness resolved',{g:138}]],
tx:['Always check BGL first in stroke symptoms','Hypoglycemia → D50 25 g or D10 titrated','Reassess CPSS/VAN after correction','Transport (insulin user still evaluated per criteria)'],
pit:['Calling a stroke alert without a BGL'],db:['Why is dextrose otherwise avoided in stroke?'],ref:[78,65],dest:'Closest appropriate ED (or refusal criteria if met).'},

{id:'NE04',t:'Stroke on apixaban',cat:'neuro',age:'adult',lvl:2,pt:'79 M, ~72 kg',
disp:'Medic 1, residence, man confused and weak.',scene:'Daughter visiting.',hx:'AF on apixaban (Eliquis). Symptoms 1 hour.',exam:'Right weakness (mild drift), confused.',
st:[['Initial','afib',88,96,16,37,'172/94','',{g:120}]],
tx:['BGL, monitor, IV, CPSS/VAN','Anticoagulated → comprehensive stroke center regardless of VAN','Notify early; bring med list'],
pit:['Primary center because VAN negative'],db:['Which anticoagulants does the protocol name?'],ref:[78,79,15],dest:'Comprehensive stroke center.'},

{id:'NE05',t:'Intracranial hemorrhage – severe hypertension',cat:'neuro',age:'adult',lvl:3,pt:'55 F, ~77 kg',
disp:'Medic 1, residence, worst headache of her life then collapsed.',scene:'Vomiting, GCS dropping.',hx:'Uncontrolled HTN.',exam:'GCS 11, right pupil larger.',
st:[['Initial','sb',58,95,14,40,'226/128','',{g:160}],['After labetalol (OLMCP)','sb',60,96,14,38,'176/100','']],
tx:['Airway, SMR not needed unless trauma; elevate head','BGL; monitor; 12-lead','Hypertensive crisis protocol: labetalol 10-20 mg slow IV recommended for suspected ICH (target <140/90) — but HR 58 and bradycardia is a labetalol contraindication (p166), so get OLMCP orders','Seizure precautions; rapid transport to comprehensive center'],
pit:['NTG in suspected CVA (contraindicated)'],db:['Which antihypertensive does KFD recommend for ICH?'],ref:[69,78,79,166],dest:'Comprehensive stroke center.'},

{id:'NE06',t:'Status epilepticus – adult',cat:'neuro',age:'adult',lvl:2,pt:'34 M, ~80 kg',
disp:'Medic 1, grocery store, man seizing for 8 minutes.',scene:'Generalized tonic-clonic, still seizing.',hx:'Epilepsy, missed Keppra.',exam:'Cyanotic around lips, BGL 112.',
st:[['Initial','st',142,86,8,52,'168/96','Seizing',{g:112}],['After midazolam 5 mg IN','st',130,90,10,48,'160/92','Still seizing'],['After 2nd dose','st',112,96,14,40,'142/86','Stopped, postictal']],
tx:['Protect from injury; airway, O2, BGL','Midazolam 5 mg IV/IO/IM/IN (IN rapidly, ≤1 mL per nostril), repeat as needed — max 20 mg','Once IV established, use IV for later doses','Refractory: ketamine 1 mg/kg IV/IO or 250 mg IM','Persistent status → OLMCP + rapid transport'],
pit:['Waiting for IV access before first dose','Exceeding 20 mg'],db:['What is KFD\'s total midazolam limit for adult seizures?'],ref:[75,108,169],dest:'Closest appropriate ED.'},

{id:'NE07',t:'Refractory seizure – ketamine',cat:'neuro',age:'adult',lvl:3,pt:'45 F, ~70 kg',
disp:'Medic 1, residence, female seizing 20 minutes.',scene:'Husband has given rectal diazepam.',hx:'Brain tumor.',exam:'Ongoing seizure despite midazolam 20 mg total.',
st:[['Initial','st',150,88,10,50,'180/100','Seizing'],['After ketamine','st',120,94,14,42,'150/88','Seizure stops']],
tx:['Midazolam total maximum 20 mg reached','Refractory: ketamine 1 mg/kg IV/IO or 250 mg IM','Airway support/BVM; consider advanced airway','OLMCP, rapid transport'],
pit:['More midazolam beyond the maximum'],db:['When does KFD switch to ketamine?'],ref:[75,164],dest:'Closest appropriate ED.'},

{id:'NE08',t:'Seizure in pregnancy – eclampsia',cat:'neuro',age:'adult',lvl:3,pt:'26 F, 35 weeks, ~97 kg',
disp:'Medic 1, residence, pregnant female having a seizure.',scene:'Seizing on the bed.',hx:'Headaches and swelling this week.',exam:'BP 182/110, edema.',
st:[['Initial','st',124,92,12,44,'182/110','Seizing'],['After magnesium','st',110,97,16,38,'164/100','Postictal']],
tx:['Pregnant seizure → Pre-Eclampsia/Eclampsia protocol','Magnesium sulfate 4-5 g in up to 500 mL over 5 minutes','If seizure continues: midazolam 5 mg (max 20 mg)','Left lateral; rapid transport','Mg toxicity signs → OLMCP for calcium'],
pit:['Midazolam only, no magnesium'],db:['What are signs of magnesium toxicity?'],ref:[89,75,167],dest:'Closest appropriate facility with obstetrics.'},

{id:'NE09',t:'Febrile seizure – toddler',cat:'neuro',age:'peds',lvl:1,pt:'18-month-old M, ~11 kg',
disp:'Medic 1, residence, toddler had a seizure.',scene:'Seizure stopped after 2 minutes, now sleepy.',hx:'Fever and ear pulling today.',exam:'Temp 103.4°F, postictal, moving all extremities.',
st:[['Initial','st',156,98,30,36,'92/56','Postictal',{tF:103.4,g:96}],['Waking up','st',140,99,26,36,'94/58','Crying',{tF:103}]],
tx:['ABCs, BGL','Seizure has stopped → no midazolam','Fever: acetaminophen 15 mg/kg PO if available and alert','If seizing again: midazolam 0.2 mg/kg IN (2.2 mg), max 10 mg total','Transport; parental reassurance'],
pit:['Midazolam for a seizure that has stopped'],db:['What is the IN midazolam dose for 11 kg?'],ref:[75,73],dest:'Pediatric facility.'},

{id:'NE10',t:'Pediatric status epilepticus',cat:'neuro',age:'peds',lvl:3,pt:'6 F, ~20 kg',
disp:'Medic 1, school, child seizing 10 minutes.',scene:'Nurse gave nothing.',hx:'Epilepsy.',exam:'Ongoing seizure, BGL 98.',
st:[['Initial','st',160,88,12,48,'118/70','Seizing',{g:98}],['After midazolam IN','st',150,90,14,46,'114/68','Still seizing'],['After 2nd dose IV','st',128,97,20,38,'104/64','Stopped']],
tx:['Midazolam 0.2 mg/kg IM/IN (4 mg) — up to 5 mg per dose','Then IV/IO 0.1 mg/kg (2 mg) once access obtained','Total max 10 mg','Airway support, O2; OLMCP and rapid transport if persistent'],
pit:['Adult 5 mg IV-only thinking','Exceeding 10 mg'],db:['What changes for pediatric seizure dosing?'],ref:[75,108],dest:'Pediatric facility.'}
);
