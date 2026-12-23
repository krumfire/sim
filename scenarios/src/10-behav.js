// Behavioral — p61-64, refusal p19-22, LE custody p129
window.SC.push(
{id:'BH01',t:'Severe agitation – chemical restraint',cat:'behav',age:'adult',lvl:2,pt:'34 M, ~100 kg',
disp:'Medic 1 with PD, residence, combative male.',scene:'PD holding him on the floor; yelling, sweating.',hx:'Schizophrenia, off meds.',exam:'Unable to assess safely.',
st:[['Initial','st',134,97,24,34,'168/98',''],['After IM midazolam','st',118,97,18,38,'150/90','Calmer'],['After IV ketamine','st',110,96,16,40,'144/86','Sedated']],
tx:['Verbal de-escalation first; LE involved','Soft padded restraints; never restrict chest wall; no hard restraints by EMS','Midazolam 5-10 mg IM first-line for uncooperative patients (repeat once)','Severe: ketamine 1 mg/kg IV/IO/IN or 4 mg/kg IM; once controlled start IV','Continuous ECG, SpO2, EtCO2; second attendant in the back','BGL and look for medical causes'],
pit:['Prone/hobble restraint','Sedating without monitoring'],db:['What monitoring is required after chemical restraint?'],ref:[62,63,64],dest:'Closest ED (medical cause suspected).'},

{id:'BH02',t:'Excited delirium – sudden quiet',cat:'behav',age:'adult',lvl:3,pt:'28 M, ~76 kg',
disp:'Medic 1, highway, naked man running in traffic.',scene:'PD tased him; still fighting.',hx:'Stimulant use suspected.',exam:'Hot to touch, superhuman strength.',
st:[['Fighting','st',172,94,34,26,'190/110','',{tF:105}],['Suddenly calm','sb',48,82,6,52,'70/40','Ominous'],['Arrest – PEA','sb',40,0,0,0,'0/0','Organized rhythm, no pulse',{}]],
flow:'State 2 should trigger immediate reassessment. If missed, move to arrest (PEA).',
tx:['Rapid chemical restraint (midazolam IM/IN, then ketamine)','Continuous ECG/SpO2/EtCO2 monitoring; contact OLMCP early for cooling (ice packs neck/axilla/groin) and bicarbonate','Sudden quiet/compliant → assess immediately (imminent arrest)','OLMCP: cooling, sodium bicarbonate 50 mEq IV','Taser barbs: leave in sensitive areas; transport with monitoring'],
pit:['Relief when he "finally calms down"'],db:['What is catecholamine-excess arrest?'],ref:[62,64,114],dest:'Closest appropriate ED.'},

{id:'BH03',t:'Suicidal patient refusing transport',cat:'behav',age:'adult',lvl:2,pt:'41 F, ~72 kg',
disp:'Medic 1 with PD, residence, welfare check after concerning texts.',scene:'Calm, says she\'s fine and wants you to leave.',hx:'Texted her sister "goodbye". Pill bottles on the counter.',exam:'Small superficial lacerations to the wrist.',
st:[['Initial','nsr',92,99,16,37,'124/78','']],
tx:['Scene safety; LE present','Patients who attempted or expressed suicide cannot refuse care/transport','Involve LE; consult OLMCP','Wound care; check for ingestion','Document statements'],
pit:['Accepting a refusal'],db:['Which KFD pearl prohibits this refusal?'],ref:[62,20,21],dest:'Closest ED (possible ingestion) per transport reference.'},

{id:'BH04',t:'Panic attack with hyperventilation',cat:'behav',age:'adult',lvl:1,pt:'23 F, ~87 kg',
disp:'Medic 1, university library, student can\'t breathe.',scene:'Crying, tingling hands.',hx:'Exams, history of panic attacks.',exam:'Carpopedal spasm, clear lungs.',
st:[['Initial','st',118,100,34,22,'130/80',''],['After coaching','nsr',90,100,18,33,'122/76','']],
tx:['Initiate EtCO2 monitoring','Rule out medical causes (BGL, 12-lead if indicated)','Coaching and reassurance first','Midazolam up to 2.5 mg titrated only if coaching fails'],
pit:['Paper bag without ruling out medical cause'],db:['How do you make sure hyperventilation is the cause and not a symptom?'],ref:[61,62],dest:'Transport or refusal per criteria.'},

{id:'BH05',t:'Patient in custody – medical clearance',cat:'behav',age:'adult',lvl:1,pt:'30 M, ~84 kg',
disp:'Medic 1, Krum PD, prisoner complaining of chest pain.',scene:'Handcuffed.',hx:'Arrested 1 hour ago, admits snorting cocaine.',exam:'Anxious, diaphoretic.',
st:[['Initial','st',122,98,20,34,'168/100','',{pat:'se'}]],
tx:['12-lead, ACS assessment','Handcuffs applied by LE → officer rides along with the key ("Cuffs = Cop")','Treat per ACS/anxiety protocols','Document custody details'],
pit:['Transporting cuffed without an officer'],db:['What is the KFD rule for hard restraints?'],ref:[63,129,48],dest:'Closest appropriate ED.'},

{id:'BH06',t:'Emergence reaction after ketamine',cat:'behav',age:'adult',lvl:2,pt:'50 M, ~75 kg',
disp:'(Continuation) Femur fracture patient given ketamine 25 mg for pain.',scene:'Now screaming that the walls are melting.',hx:'Fell from a ladder; ketamine given 4 minutes ago for femur pain. No psychiatric history.',exam:'Agitated, hallucinating, vitals stable.',
st:[['Initial','st',118,97,20,36,'152/90','']],
tx:['Reassure, reduce stimulation','Midazolam 5 mg if dissociative/psychotropic side effects','Continue monitoring','Document'],
pit:['Giving more ketamine'],db:['What dose does KFD list for emergence reactions?'],ref:[74,169,164],dest:'Closest appropriate ED.'},

{id:'BH07',t:'Pediatric behavioral emergency',cat:'behav',age:'peds',lvl:3,pt:'12 M, ~34 kg (pediatric: <37 kg)',
disp:'Medic 1, middle school, student out of control.',scene:'Barricaded in a classroom, throwing chairs.',hx:'Autism, ADHD.',exam:'Unable to assess.',
st:[['Initial','st',140,98,24,34,'130/80','']],
tx:['Verbal de-escalation, caregivers, environment changes','Chemical restraint in patients <14 → contact OLMCP','If authorized: midazolam 0.2 mg/kg IN/IM (max 5 mg) or ketamine 2-4 mg/kg IM','Monitoring after sedation'],
pit:['Sedating without OLMCP'],db:['At what age does KFD require OLMCP for chemical restraint?'],ref:[62,63],dest:'Pediatric facility.'},

{id:'BH08',t:'Intoxicated patient wants to refuse',cat:'behav',age:'adult',lvl:1,pt:'45 M, ~100 kg',
disp:'Medic 1, bar, man fell and hit his head.',scene:'Smells of alcohol, wants to go home.',hx:'Fell off a barstool, brief LOC.',exam:'Small scalp laceration, slurred speech.',
st:[['Initial','nsr',96,97,16,36,'148/90','',{g:118}]],
tx:['Competency: intoxication = impaired judgment → not competent to refuse','Implied consent; SMR (intoxication + head injury)','BGL, neuro exam','LE assistance if unsafe; OLMCP for guidance'],
pit:['Letting him walk away'],db:['List KFD\'s competency criteria.'],ref:[20,21,97],dest:'Closest appropriate ED / trauma center per triage.'}
);
