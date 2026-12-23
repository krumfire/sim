// Toxicology — KFD 2026 p80-81, 161, 171
window.SC.push(
{id:'TX01',t:'Opioid overdose – titrate naloxone',cat:'tox',age:'adult',lvl:1,pt:'32 M, ~74 kg',
disp:'Medic 1, residence, male not waking up.',scene:'Girlfriend says he took Percocet.',hx:'Chronic pain, buys pills on the street.',exam:'Pinpoint pupils, RR 4, cyanotic.',
st:[['Initial','sb',56,78,4,68,'110/70',''],['After BVM + naloxone 0.5 mg','nsr',88,96,14,42,'128/80','Breathing, drowsy']],
tx:['BVM ventilation first — goal is adequate breathing/SpO2','Naloxone 0.5 mg IV/IO, repeat as needed (or 1 mg IM/IN, or 2 mg autoinjector)','Titrate to respirations, not full wakefulness','Monitor for re-sedation; EtCO2'],
pit:['Large naloxone bolus causing violent withdrawal'],db:['What is KFD\'s stated goal for opioid treatment?'],ref:[80,81,171],dest:'Closest appropriate ED.'},

{id:'TX02',t:'Fentanyl overdose – high naloxone requirement',cat:'tox',age:'adult',lvl:2,pt:'24 F, ~75 kg',
disp:'Medic 1, parking lot, female unresponsive in a car.',scene:'Foil and a straw on the seat.',hx:'Friend says "fetty".',exam:'Apneic, cyanotic.',
st:[['Initial','sb',48,70,2,74,'98/60',''],['After 2 mg total','sb',58,90,6,60,'104/64','Still poor effort'],['After more naloxone + BVM','nsr',90,97,14,40,'124/76','']],
tx:['BVM first','Naloxone repeated doses; synthetic opioids may need higher doses — contact OLMCP','Advanced airway if not responding','Transport; monitor'],
pit:['Stopping at 2 mg and leaving them apneic'],db:['What does the reference page say about synthetic opioids?'],ref:[80,81],dest:'Closest appropriate ED.'},

{id:'TX03',t:'Tricyclic overdose – wide QRS',cat:'tox',age:'adult',lvl:3,pt:'40 F, ~70 kg',
disp:'Medic 1, residence, intentional overdose.',scene:'Empty amitriptyline bottle.',hx:'Depression; took pills 1 hour ago.',exam:'Drowsy, dilated pupils, dry skin, seizing briefly.',
st:[['Initial','st',134,94,16,36,'88/50','Wide QRS, terminal R aVR',{pat:'tca'}],['After bicarb','st',118,96,16,36,'102/60','QRS narrowing',{pat:'normal'}],['Wide-complex tachycardia','vt',160,92,16,34,'80/44','Do not give amiodarone',{pat:'tca'}]],
tx:['Sodium bicarbonate 1 mEq/kg (70 mEq) IV/IO; repeat for widening QRS or arrhythmia (OLMCP)','NS 500 mL bolus, repeat once','Seizures → midazolam','Amiodarone is contraindicated in VT from TCA/sodium-channel blockade','Suicidal → cannot refuse; involve LE'],
pit:['Amiodarone for the wide complex tachycardia'],db:['What ECG findings suggest sodium-channel blockade?'],ref:[80,81,55,178],dest:'Closest appropriate ED.'},

{id:'TX04',t:'Calcium channel blocker overdose',cat:'tox',age:'adult',lvl:3,pt:'55 M, ~103 kg',
disp:'Medic 1, residence, man dizzy and slow heart rate.',scene:'Wife says he doubled his diltiazem by mistake for 3 days.',hx:'AF, HTN.',exam:'Cool, confused, BGL 220.',
st:[['Initial','junc',38,95,16,34,'70/40','',{g:220,capTh:100,pc:2}],['After fluids, atropine, calcium','junc',44,95,16,34,'80/46','',{capTh:100,pc:2}],['Paced','paced',80,96,16,35,'96/54','']],
tx:['Glucagon 1 mg IV/IO (optional medication)','Atropine 0.5 mg IV/IO; if no response prepare TCP at 80/min','NS 500 mL, repeat once; after 1 L → calcium gluconate 1 g slow, repeat once in 5 min','Refractory hypotension → OLMCP; ECMO-capable facility consideration'],
pit:['Stopping at atropine'],db:['Why is CCB overdose often hyperglycemic?'],ref:[80,81,154,47],dest:'Closest appropriate ED; ECMO-capable if refractory.'},

{id:'TX05',t:'Organophosphate poisoning – farmer',cat:'tox',age:'adult',lvl:3,pt:'50 M, ~89 kg',
disp:'Medic 1, farm, man sick after spraying crops.',scene:'Strong chemical smell; HAZMAT notified.',hx:'Spraying an insecticide without a respirator.',exam:'Pinpoint pupils, drooling, wheezing, vomiting, incontinent, bradycardic.',
st:[['Initial','sb',44,86,26,34,'90/50','Bronchorrhea'],['After atropine ×3','st',104,94,20,36,'118/70','Secretions drying']],
tx:['Scene safety: PPE, decon first (HAZMAT); expired air may be toxic','Atropine 2 mg IV/IO/IM, repeat every 3 min to dry secretions','Seizures → midazolam','Atropine exhausted → OLMCP for DuoDote','Verify decon before transport'],
pit:['Stopping atropine because the HR is up','Contaminating the ambulance'],db:['What endpoint guides atropine dosing?'],ref:[80,81,71],dest:'Closest appropriate ED (pre-notify for decontamination).'},

{id:'TX06',t:'Carbon monoxide – family with headaches',cat:'tox',age:'adult',lvl:2,pt:'38 F (and family), ~64 kg',
disp:'Medic 1, residence, family of 4 with headaches and vomiting.',scene:'Cold morning, space heater in use; CO alarm sounding.',hx:'Headache, nausea, all family members.',exam:'Confused, SpO2 99%.',
st:[['Initial','st',112,99,22,34,'124/78','SpO2 falsely normal',{co:28}]],
tx:['Remove from the environment; fire crew meters the house','High-flow O2 (NRB), ECG, EtCO2','Obtain SpCO','CO >20 + symptoms → hyperbaric-capable facility (Medical City Plano, Texas Health Dallas Presby, BUMC)','Evaluate the whole family'],
pit:['Trusting the SpO2'],db:['Why is SpO2 unreliable in CO poisoning?'],ref:[80,16],dest:'Hyperbaric-capable facility.'},

{id:'TX07',t:'Pediatric opioid ingestion',cat:'tox',age:'peds',lvl:2,pt:'3 M, ~15 kg',
disp:'Medic 1, residence, toddler very sleepy.',scene:'Grandma\'s oxycodone bottle open on the floor.',hx:'Found 20 minutes ago.',exam:'Pinpoint pupils, RR 8, drowsy.',
st:[['Initial','sb',88,88,8,58,'84/50',''],['After naloxone IN','st',128,98,24,38,'94/58','Crying']],
tx:['BVM if needed','Naloxone 0.1 mg/kg IV/IO (1.5 mg, max 1 mg IV → give 1 mg) or 0.2 mg/kg IM/IN (3 mg → max 2 mg)','Repeat as needed','Transport — long-acting opioid, re-sedation risk'],
pit:['Not capping the peds dose'],db:['Calculate both naloxone routes for 15 kg with caps.'],ref:[80,171],dest:'Pediatric facility.'},

{id:'TX08',t:'Cyanide – industrial exposure',cat:'tox',age:'adult',lvl:3,pt:'42 M, ~83 kg',
disp:'Medic 1, metal plating shop, worker collapsed.',scene:'Plant manager says a cyanide solution spilled. HAZMAT on scene.',hx:'Decontaminated by plant team.',exam:'Seizing, then apneic, bright red skin.',
st:[['Initial','st',138,98,4,18,'82/44','Lactic acidosis picture'],['After Cyanokit','st',112,98,14,32,'112/68','']],
tx:['Scene safety, decon','Airway and ventilation','Hydroxocobalamin 5 g in 200 mL NS/LR over 15 min, separate IV','Seizures → midazolam','Transport'],
pit:['Mouth-to-mouth / unprotected ventilation'],db:['How does hydroxocobalamin work?'],ref:[161,80],dest:'Closest appropriate ED.'},

{id:'TX09',t:'Stimulant toxicity with hyperthermia',cat:'tox',age:'adult',lvl:3,pt:'27 M, ~101 kg',
disp:'Medic 1, apartment, male agitated and overheated.',scene:'Police on scene, he is fighting and sweating heavily.',hx:'Meth binge for 2 days.',exam:'Temp 106°F, rigid, dilated pupils.',
st:[['Initial','st',168,94,32,28,'186/110','',{tF:106}],['After sedation + cooling','st',132,96,24,32,'156/92','',{tF:103.4}],['Sudden quiet','st',140,90,10,40,'90/50','Ominous',{}]],
tx:['Scene safety with LE','Chemical restraint: midazolam 5-10 mg IM, then ketamine IV if needed','Aggressive cooling (ice packs neck/axilla/groin, evaporative)','Sudden calm = ominous → OLMCP: cooling, sodium bicarbonate 50 mEq','Continuous ECG/EtCO2 after sedation'],
pit:['Prone restraint','Ignoring the temperature'],db:['Why is sudden quiet behavior dangerous?'],ref:[62,64,67],dest:'Closest appropriate ED.'},

{id:'TX10',t:'Acetaminophen overdose – looks fine',cat:'tox',age:'adult',lvl:1,pt:'17 F, ~83 kg',
disp:'Medic 1, residence, teen took a bottle of Tylenol.',scene:'Parents found the empty bottle. She says she\'s fine.',hx:'Fight with her boyfriend; took 30 tablets 3 hours ago.',exam:'Normal vitals, mild nausea.',
st:[['Initial','nsr',88,99,16,37,'118/72','']],
tx:['Recognize a dangerous ingestion with a delayed presentation','Suicidal intent → cannot refuse; LE and OLMCP','Minor — parental consent','Ondansetron for nausea; transport'],
pit:['Accepting "I feel fine"'],db:['Why do these patients look well early?'],ref:[62,19,20,80],dest:'Closest appropriate ED; parents accompany.'},

{id:'TX11',t:'Beta-blocker overdose – pediatric',cat:'tox',age:'peds',lvl:3,pt:'2 F, ~12 kg',
disp:'Medic 1, residence, toddler swallowed grandpa\'s pills.',scene:'Propranolol bottle.',hx:'Missing 4 tablets.',exam:'Lethargic, BGL 48.',
st:[['Initial','sb',62,95,20,34,'60/30','',{g:48}],['After treatment','sb',78,97,22,35,'76/44','',{g:96}]],
tx:['Hypoglycemia: D25 2 mL/kg (24 mL) or D10','Glucagon 1 mg (optional), atropine 0.02 mg/kg (min 0.1 → 0.24 mg)','NS 20 mL/kg (240 mL), repeat once; then calcium gluconate 20 mg/kg (240 mg) slow','TCP at 100/min if needed; refractory → OLMCP'],
pit:['Adult doses'],db:['Why are small children so vulnerable to beta-blockers?'],ref:[80,65,52],dest:'Pediatric facility.'},

{id:'TX12',t:'Mixed overdose – alcohol and benzodiazepines',cat:'tox',age:'adult',lvl:1,pt:'50 M, ~99 kg',
disp:'Medic 1, residence, male very drunk and hard to wake.',scene:'Empty vodka bottle and alprazolam.',hx:'Intentional? Unclear.',exam:'GCS 10, snoring, gag present.',
st:[['Initial','sb',58,92,10,48,'104/62','']],
tx:['Airway positioning, NPA, O2; BVM if needed','BGL, ECG, EtCO2','Naloxone only if opioid suspected and respirations depressed','Suicide screen; transport'],
pit:['Routine naloxone with no opioid history'],db:['What does EtCO2 add here?'],ref:[80,31],dest:'Closest appropriate ED.'},

{id:'TX13',t:'Opioid OD with combative withdrawal',cat:'tox',age:'adult',lvl:2,pt:'29 M, ~75 kg',
disp:'Medic 1, residence, overdose, family gave Narcan.',scene:'Now awake, vomiting, angry, swinging at people.',hx:'Family gave 2 Narcan nasal sprays (8 mg).',exam:'Diaphoretic, agitated, tachycardic.',
st:[['Initial','st',128,97,22,34,'164/98','']],
tx:['Scene safety; verbal de-escalation; LE if needed','Treat withdrawal symptoms: ondansetron for vomiting','Assess capacity — recent overdose; refusal needs competency and OLMCP','Monitor for re-sedation if he goes'],
pit:['More naloxone','Letting an impaired patient refuse'],db:['How do you assess competency after an overdose?'],ref:[81,171,19,20],dest:'Closest appropriate ED.'},

{id:'TX14',t:'Nerve agent – MCI at an event',cat:'tox',age:'adult',lvl:3,pt:'Multiple patients',
disp:'All units, Krum stadium, multiple people sick after a strange smell.',scene:'Dozens with tearing, runny noses; some vomiting and wheezing; two seizing.',hx:'Suspected chemical release.',exam:'Mild: miosis, lacrimation, rhinorrhea. Moderate: plus vomiting, wheeze. Severe: seizures, extreme dyspnea.',
st:[['Severe patient','sb',46,82,30,30,'90/50','Seizing, bronchorrhea'],['After 6 mg atropine IM + midazolam','st',110,92,22,36,'120/70','']],
tx:['IMS, scene safety, decon (dry for vapor, wet for liquid)','Mild: atropine 2 mg IM or 1 DuoDote, self-evacuate','Moderate: 4 mg or 2 kits','Severe: 6 mg or 3 kits, evacuate; seizures → midazolam','Re-evaluate every 3-5 min; exposed responders off duty and transported'],
pit:['Entering without PPE'],db:['What does DUMBELS stand for?'],ref:[71,122,75],dest:'Distributed to multiple EDs per disaster plan.'}
);
