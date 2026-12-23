// Environmental — Heat/Cold p67, Drowning p66, bites p92
window.SC.push(
{id:'EN01',t:'Exertional heat stroke – football practice',cat:'env',age:'adult',lvl:2,pt:'16 M, ~95 kg',
disp:'Medic 1, Krum High School practice field, player collapsed.',scene:'Afternoon, 101°F. Athletic trainer has him in an ice tub.',hx:'Two-a-day practices, vomited earlier.',exam:'Confused, combative, temp 107°F rectal by AT.',
st:[['Initial','st',152,96,30,30,'98/54','',{tF:107}],['After 12 min cooling','st',118,98,22,34,'112/66','More oriented',{tF:102.4}]],
tx:['Aggressive cooling first: continue ice tub; work with the AT — may stand by 10-15 min while cooling','Do not allow shivering','NS 500 mL bolus, repeat once in 5 min if needed (adult-size teen)','BGL, ECG; seizure precautions','Transport after cooling'],
pit:['Pulling him out of the tub to transport immediately'],db:['What does KFD say about athletes in an ice bath on your arrival?'],ref:[67],dest:'Closest appropriate ED.'},

{id:'EN02',t:'Heat exhaustion – roofer',cat:'env',age:'adult',lvl:1,pt:'35 M, ~94 kg',
disp:'Medic 1, construction site, worker dizzy.',scene:'In the shade, sweating heavily.',hx:'Working since 6 a.m., minimal water.',exam:'Temp 101.2°F, alert, cramps in legs.',
st:[['Initial','st',122,98,20,32,'104/66','',{tF:101.2}],['After cooling + fluids','st',98,99,16,36,'118/72','',{tF:99.4}]],
tx:['Cool environment, remove heavy clothing, external cooling','Oral fluids if not nauseated and alert','NS 500 mL IV, repeat once in 5 min if needed','Do not massage cramps'],
pit:['Massaging cramps'],db:['What separates heat exhaustion from heat stroke at KFD?'],ref:[67],dest:'Transport or refusal per criteria.'},

{id:'EN03',t:'Moderate hypothermia – elderly at home',cat:'env',age:'adult',lvl:2,pt:'84 F, ~65 kg',
disp:'Medic 1, residence, welfare check, elderly female on the floor.',scene:'Power out for 2 days, house 45°F.',hx:'Fell last night, couldn\'t get up.',exam:'Confused, shivering stopped, temp 86°F.',
st:[['Initial','sb',42,90,10,30,'92/50','Osborn-like changes',{tF:86}],['Rough handling → VF','vf',0,0,0,0,'0/0','If moved roughly',{sh:0}]],
tx:['Gentle handling — VF risk at 85-89°F','Remove wet/cold clothing, active external rewarming','Bradycardia from cold → rewarm before ALS interventions (no atropine/pacing first)','Check BGL; warm fluids if available','Arrest → 1 shock only, then OLMCP'],
pit:['Pacing a cold bradycardia','Rough extrication'],db:['Why rewarm before treating the bradycardia?'],ref:[67,52],dest:'Closest appropriate ED (ECMO-capable if <28°C/82°F).'},

{id:'EN04',t:'Frostbite – hands',cat:'env',age:'adult',lvl:1,pt:'45 M, ~90 kg',
disp:'Medic 1, rural road, hunter with frozen hands.',scene:'Truck broke down overnight.',hx:'No gloves for hours.',exam:'White, waxy fingers, numb.',
st:[['Initial','nsr',90,98,16,36,'138/84','',{tF:96.2}]],
tx:['Warm environment, remove wet clothing, rewarm','Do not rub; do not allow refreezing','Loose, light dressing; no tape/tight bandages','Pain management: fentanyl as rewarming hurts'],
pit:['Rubbing with snow'],db:['Why not thaw if refreezing is possible?'],ref:[67,73],dest:'Closest appropriate ED (burn center consult for severe frostbite).'},

{id:'EN05',t:'Nonfatal drowning – lake',cat:'env',age:'adult',lvl:2,pt:'28 M, ~83 kg',
disp:'Medic 1, Lake Ray Roberts, swimmer pulled out coughing.',scene:'On the dock, coughing up water.',hx:'Swam out too far, went under.',exam:'Crackles, SpO2 88% on NRB, alert.',
st:[['Initial','st',118,88,28,32,'128/80',''],['After CPAP','st',104,94,22,35,'124/78','']],
tx:['Report as "nonfatal drowning"','O2; persistent hypoxia → CPAP','Albuterol 3-5 mg + ipratropium for wheeze','SMR — drowning patients are a mandatory SMR criterion (p97)','Encourage transport — symptoms can develop up to 24 h; ECMO center if hypoxic'],
pit:['Allowing refusal'],db:['Why does KFD encourage hospital evaluation of all drownings?'],ref:[66,33,97],dest:'ECMO-capable facility if hypoxic.'},

{id:'EN06',t:'Diving injury with drowning',cat:'env',age:'adult',lvl:3,pt:'19 M, ~72 kg',
disp:'Medic 1, private pond, swimmer dove in and didn\'t come up.',scene:'Friends pulled him out face down.',hx:'Shallow end.',exam:'Can\'t move his arms or legs, breathing with belly, SpO2 90%.',
st:[['Initial','sb',52,90,22,40,'82/44','Neurogenic shock']],
tx:['Spinal motion restriction (drowning + neuro deficit)','O2/ventilation support; drowning airway management','Neurogenic shock: fluids per Universal Trauma; push-dose epi with OLMCP','Level I/II trauma center; consider air'],
pit:['Releasing SMR because he\'s "only" a drowning'],db:['What vital pattern suggests neurogenic shock?'],ref:[66,97,13,17],dest:'Level I/II trauma center.'},

{id:'EN07',t:'Rattlesnake bite',cat:'env',age:'adult',lvl:2,pt:'52 M, ~81 kg',
disp:'Medic 1, ranch, man bitten by a rattlesnake.',scene:'Snake killed by the patient — don\'t touch it.',hx:'Bitten on the left hand 20 min ago.',exam:'Swelling to the wrist, two puncture marks, metallic taste.',
st:[['Initial','st',108,98,18,34,'138/84',''],['Progressing','st',124,96,20,32,'98/60','Swelling to the elbow']],
tx:['Remove rings and constricting bands; immobilize at heart level','Wash wound; mark swelling progression with time','Pain management (fentanyl)','Snake bites → Level 1 or 2 trauma center'],
pit:['Tourniquet, ice, or cutting','Handling the dead snake'],db:['Where does KFD send snake bites?'],ref:[92,73],dest:'Level I/II trauma center.'},

{id:'EN08',t:'Lightning strike',cat:'env',age:'adult',lvl:2,pt:'40 F, ~60 kg',
disp:'Medic 1, golf course, golfer struck by lightning.',scene:'Storm ongoing; move to safety first.',hx:'Brief LOC.',exam:'Ferning burns on the chest, confused, ruptured eardrum.',
st:[['Initial','st',112,97,20,35,'130/80','']],
tx:['Scene safety (ongoing storm)','12-lead, continuous monitoring','Electrical/lightning burns are major burns → burn center','SMR if fall/unable to clear'],
pit:['Releasing because burns look minor'],db:['Why are all lightning injuries "major burns" at KFD?'],ref:[94,95,97],dest:'Burn center.'}
);
