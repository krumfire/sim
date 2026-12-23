// OB & neonatal — KFD 2026 p84-91, p96
window.SC.push(
{id:'OB01',t:'Imminent delivery – uncomplicated',cat:'ob',age:'adult',lvl:1,pt:'27 F, G3P2, 39 weeks, ~97 kg',
disp:'Medic 1, residence, woman in labor, says the baby is coming.',scene:'On the bathroom floor, crowning.',hx:'Two prior fast deliveries. Contractions 2 minutes apart for an hour. Prenatal care, no complications.',exam:'Crowning with contractions, urge to push.',
st:[['Mother','st',108,99,22,34,'124/78',''],['Newborn at 1 min','st',150,65,46,0,'62/38','Crying, pink body, blue hands',{spo2Off:0}]],
tx:['Do not let her use the toilet; decide deliver vs transport — crowning = deliver','NRB 10-15 L, IV access; supine with knees apart','Control delivery, don\'t push/pull; check for nuchal cord','Guide head down for upper shoulder, up for lower','Keep baby at abdomen level; clamp 6-8 in from navel and cut','Dry, warm, skin-to-skin; APGAR at 1 and 5 min','Bring the placenta'],
pit:['Pulling on the baby','Letting the newborn get cold'],db:['Score this newborn\'s APGAR.'],ref:[86,88],dest:'Closest facility with obstetrics; mother and baby together.'},

{id:'OB02',t:'Nuchal cord',cat:'ob',age:'adult',lvl:2,pt:'31 F, G2P1, 40 weeks, ~89 kg',
disp:'Medic 1, residence, woman delivering now.',scene:'Head delivered on your arrival.',hx:'No complications.',exam:'Cord wrapped tightly around the neck.',
st:[['Mother','st',112,99,22,34,'128/80','']],
tx:['Attempt to slip the cord over the head','If too tight: two clamps and cut between','Complete delivery; neonatal assessment','Dry, warm, stimulate'],
pit:['Pulling the head to make slack'],db:['When do you clamp and cut before delivery?'],ref:[86],dest:'Facility with obstetrics.'},

{id:'OB03',t:'Depressed newborn – BVM',cat:'ob',age:'neo',lvl:2,pt:'Newborn, ~3.2 kg',
disp:'(Continuation) Baby just delivered; not crying.',scene:'Warm room, mother stable.',hx:'Term delivery, clear fluid.',exam:'Limp, apneic, HR 80.',
st:[['Birth','sb',80,55,0,0,'48/26','Apneic',{co2Off:1}],['After 30 s BVM','st',120,72,40,30,'56/32','Gasping, pinking'],['Vigorous','st',150,88,50,34,'64/38','Crying']],
tx:['Warm, dry, stimulate ≥30 s','Apneic or HR <100 → BVM 40-60 breaths/min; reassess at 30 s','HR <60 after ventilation → compressions','SpO2 on the right hand; targets 1 min 60-65% … 10 min 85-95%','Keep warm, skin-to-skin'],
pit:['Starting compressions at HR 80','Over-oxygenation goals'],db:['What are KFD\'s SpO2 targets by minute?'],ref:[88,86],dest:'Facility with NICU capability.'},

{id:'OB04',t:'Neonatal resuscitation with compressions and epi',cat:'ob',age:'neo',lvl:3,pt:'Newborn, ~3 kg',
disp:'(Continuation) Precipitous delivery, baby limp.',scene:'Mother bleeding moderately.',hx:'No prenatal care; 37 weeks by dates.',exam:'Apneic, HR 40.',
st:[['Birth','sb',40,0,0,0,'30/16','No effort',{co2Off:1}],['After PPV – HR 50','sb',50,48,40,18,'36/20','Start compressions'],['After epi','st',120,70,40,30,'54/30','HR rising']],
tx:['Warm/dry/stimulate, BVM 40-60/min','HR <60 → compressions, reassess every 30 s','Intubate (3.5 mm ETT for >3000 g at 9 cm) and ventilate','IO distal femur; epinephrine 0.01 mg/kg (0.03 mg = 0.3 mL of 0.1 mg/mL) every 3-5 min','NS 20 mL/kg (60 mL) IO; BGL <70 → D10 5 mL/kg'],
pit:['Adult epi concentration errors'],db:['Calculate the neonatal epi dose for 3 kg.'],ref:[88],dest:'Facility with NICU.'},

{id:'OB05',t:'Breech delivery',cat:'ob',age:'adult',lvl:3,pt:'24 F, G1P0, 38 weeks, ~72 kg',
disp:'Medic 1, residence, labor with something "coming out".',scene:'Buttocks visible at the perineum.',hx:'Known breech, scheduled C-section next week.',exam:'Frank breech presenting.',
st:[['Mother','st',116,99,22,34,'126/80','']],
tx:['Position for delivery; let the delivery progress naturally','Support the body, don\'t pull','If head delayed: two fingers in a "V" to keep the baby\'s airway open','Initiate rapid transport; OLMCP','Neonatal resuscitation ready'],
pit:['Pulling on the legs'],db:['What is the "V" maneuver for?'],ref:[87],dest:'Closest facility with obstetrics.'},

{id:'OB06',t:'Limb presentation',cat:'ob',age:'adult',lvl:2,pt:'30 F, 36 weeks, ~87 kg',
disp:'Medic 1, residence, labor, an arm is out.',scene:'Single arm protruding.',hx:'G2P1.',exam:'Arm presenting.',
st:[['Mother','st',118,99,22,34,'130/82','']],
tx:['Do NOT attempt delivery','Mother supine with hips elevated; discourage pushing','Rapid transport; OLMCP','IV, O2'],
pit:['Pulling on the arm'],db:['Why can\'t a limb presentation be delivered in the field?'],ref:[87],dest:'Closest facility with obstetrics (rapid).'},

{id:'OB07',t:'Prolapsed cord',cat:'ob',age:'adult',lvl:3,pt:'28 F, 39 weeks, ~86 kg',
disp:'Medic 1, residence, water broke and something came out.',scene:'Cord visible at the vaginal opening.',hx:'G3P2.',exam:'Pulsating cord.',
st:[['Mother','st',120,99,22,34,'124/78','']],
tx:['Knee-chest or left side with head down','Gently check cord pulsation without compressing','Gloved hand in the vagina to lift the presenting part off the cord','Do NOT attempt delivery; rapid transport; OLMCP'],
pit:['Pushing the cord back in'],db:['What position takes pressure off the cord?'],ref:[87],dest:'Closest facility with obstetrics (rapid).'},

{id:'OB08',t:'Postpartum hemorrhage – TXA',cat:'ob',age:'adult',lvl:3,pt:'33 F, ~81 kg',
disp:'(Continuation) 15 minutes after a field delivery, heavy bleeding.',scene:'Placenta delivered; blood soaking pads.',hx:'Fifth baby.',exam:'Boggy uterus, ~800 mL blood loss.',
st:[['Initial','st',124,98,22,30,'94/58',''],['After fluids + massage','st',112,98,20,32,'102/62',''],['Worsening','st',132,97,24,24,'86/50','Meets TXA criteria']],
tx:['Fundal massage','500 mL NS IV/IO, repeat once if SBP <100','SBP <100 AND HR >100 sustained → TXA 2 g slow IV/IO','Breastfeeding/skin-to-skin may help; rapid transport'],
pit:['Missing the TXA criteria'],db:['What are the PPH TXA criteria at KFD?'],ref:[87,96,180],dest:'Closest facility with obstetrics.'},

{id:'OB09',t:'Placental abruption after a fall',cat:'ob',age:'adult',lvl:3,pt:'29 F, 33 weeks, ~76 kg',
disp:'Medic 1, residence, pregnant woman fell, now severe abdominal pain.',scene:'On the couch, pale.',hx:'Tripped on stairs 30 min ago.',exam:'Rigid tender uterus, dark vaginal bleeding.',
st:[['Initial','st',122,98,22,30,'96/58','']],
tx:['Shock position, O2, IV','SBP <100 → 500 mL bolus, repeat','Fetal movement/contractions assessment','Pregnancy >20 wk trauma → Level I-III trauma center; tilt left','Rapid transport; OLMCP'],
pit:['Treating it as a minor fall'],db:['How does abruption differ from previa?'],ref:[87,92,17],dest:'Trauma center with obstetrics.'},

{id:'OB10',t:'Third-trimester painless bleeding – previa',cat:'ob',age:'adult',lvl:2,pt:'35 F, 30 weeks, ~86 kg',
disp:'Medic 1, residence, pregnant woman bleeding.',scene:'Bright red blood on the sheets.',hx:'Told she had a "low placenta".',exam:'Soft uterus, painless bright red bleeding.',
st:[['Initial','st',108,99,20,33,'108/68','']],
tx:['Third-trimester bleeding = life-threatening; rapid transport','External pad only — no vaginal exam','IV; NS 500 mL to SBP >90','OLMCP'],
pit:['Vaginal exam'],db:['Why no vaginal exam?'],ref:[84,87],dest:'Closest facility with obstetrics.'},

{id:'OB11',t:'Pre-eclampsia – headache and visual changes',cat:'ob',age:'adult',lvl:2,pt:'22 F, 34 weeks, ~98 kg',
disp:'Medic 1, residence, pregnant woman with a severe headache.',scene:'Seeing spots.',hx:'First pregnancy.',exam:'BP 168/108, facial and hand edema, alert.',
st:[['Initial','nsr',96,99,18,36,'168/108',''],['Becomes confused','st',110,98,18,36,'176/112','AMS']],
tx:['Criteria met: SBP >140, headache, visual changes, edema','Left lateral; immediate transport','AMS → consider magnesium sulfate 4-5 g over 15-20 min','Seizure → eclampsia dosing (over 5 min)'],
pit:['Labetalol/NTG instead of the OB protocol'],db:['What is the pre-eclampsia Mg infusion time?'],ref:[89],dest:'Closest appropriate facility with obstetrics.'},

{id:'OB12',t:'Postpartum eclampsia – 10 days after delivery',cat:'ob',age:'adult',lvl:3,pt:'30 F, ~56 kg',
disp:'Medic 1, residence, woman had a seizure.',scene:'Baby is 10 days old.',hx:'Normal delivery; headaches 2 days.',exam:'BP 172/104, postictal.',
st:[['Initial','st',112,96,18,38,'172/104','Postictal'],['Seizing again','st',128,90,10,46,'180/110','']],
tx:['Recognize postpartum eclampsia (up to 6 weeks)','Magnesium 4-5 g in up to 500 mL over 5 min','Midazolam 5 mg if seizure continues (max 20 mg)','Mg toxicity → OLMCP for calcium'],
pit:['Treating as an epilepsy seizure only'],db:['How long after delivery can eclampsia occur?'],ref:[90,91,89],dest:'Closest facility with obstetrics.'},

{id:'OB13',t:'Ruptured ectopic pregnancy',cat:'ob',age:'adult',lvl:3,pt:'26 F, ~66 kg',
disp:'Medic 1, residence, female with severe lower abdominal pain, fainted.',scene:'Pale on the bathroom floor.',hx:'LMP 7 weeks ago, spotting.',exam:'Peritoneal abdomen, shoulder pain.',
st:[['Initial','st',130,98,22,24,'80/48',''],['After fluids','st',122,98,22,26,'92/56','']],
tx:['Consider pregnancy in every female of childbearing age','Shock: NS 500 mL bolus to SBP >90','Hemorrhagic shock criteria → TXA 2 g','Rapid transport, OLMCP'],
pit:['Calling it gastroenteritis'],db:['Which obstetric causes of shock are listed in Non-Traumatic Shock?'],ref:[84,72,96],dest:'Closest appropriate facility with obstetrics/surgery.'},

{id:'OB14',t:'Miscarriage at 14 weeks',cat:'ob',age:'adult',lvl:1,pt:'32 F, ~79 kg',
disp:'Medic 1, residence, pregnant woman bleeding and cramping.',scene:'Tearful, passed tissue.',hx:'14 weeks.',exam:'Moderate bleeding, stable vitals.',
st:[['Initial','nsr',98,99,18,36,'118/74','']],
tx:['Assess for shock; treat per hemorrhagic guidelines if needed','Collect products of conception and transport with her','Emotional support','<20 weeks → transportation'],
pit:['Leaving tissue behind'],db:['What changes at 20 weeks?'],ref:[90,84],dest:'Closest appropriate facility with obstetrics.'},

{id:'OB15',t:'Baby Moses at the fire station',cat:'ob',age:'neo',lvl:1,pt:'~2-week-old infant, ~3.7 kg',
disp:'Walk-in at Station 1: a woman hands you a baby and says she can\'t keep him.',scene:'Station lobby.',hx:'Mother is anxious and wants to leave.',exam:'Infant well appearing, warm, feeding cues.',
st:[['Infant','st',148,98,40,0,'78/48','',{co2Off:1}]],
tx:['Accept the infant (≤60 days)','Do not detain or pursue the parent; she may remain anonymous','Offer the anonymous medical questionnaire','Assume patient care; notify dispatch and BC','Transport to a pediatric-medical facility; document handoff'],
pit:['Asking for ID or calling police to stop her'],db:['What are the key protections of the Baby Moses law?'],ref:[85],dest:'Facility capable of pediatric-medical patients.'},

{id:'OB16',t:'Pregnant trauma – MVC at 28 weeks',cat:'ob',age:'adult',lvl:2,pt:'25 F, ~70 kg',
disp:'Medic 1, MVC on I-35, pregnant driver.',scene:'Moderate front-end damage, airbags deployed.',hx:'28 weeks, seatbelt across the belly.',exam:'Abdominal tenderness, contractions.',
st:[['Initial','st',110,99,20,34,'112/70','']],
tx:['Trauma assessment; SMR with 20-30° left tilt if needed','Assess fetal movement, bleeding, contractions','Pregnancy >20 weeks → Level I-III trauma center','IV, O2'],
pit:['Supine flat transport'],db:['Why tilt left?'],ref:[92,17,98],dest:'Level I-III trauma center with obstetrics.'}
);
