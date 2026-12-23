// Airway & RSI — KFD 2026 p30-41, 109, 113
window.SC.push(
{id:'AW01',t:'RSI for GCS 6 head injury',cat:'airway',age:'adult',lvl:3,pt:'30 M, ~90 kg',
disp:'Medic 1, motorcycle crash on FM 156, rider down, unresponsive.',scene:'Helmet off, snoring respirations.',hx:'Witnesses say about 50 mph. His helmet came off in the crash.',exam:'GCS 6, blood in the mouth, no chest trauma.',
st:[['Initial','st',108,90,8,52,'148/90','Snoring, poor effort'],['Pre-oxygenated','st',104,99,10,44,'144/88','NRB + NC at 15 L'],['Post-intubation','st',98,99,12,38,'140/86','Waveform EtCO2 confirmed']],
tx:['SMR; suction; OPA/NPA and BVM','Pre-oxygenate with NRB + NC both at 15 L; leave NC in place during the attempt','Induction: ketamine 2 mg/kg (180 mg) + midazolam 5 mg slow IV/IO, OR etomidate 0.3 mg/kg (27 mg)','Rocuronium 100 mg (or vecuronium 10 mg), wait 1 minute','Bougie mandatory, ≤30 s attempt, max 2 attempts then i-gel','Confirm: visualization, epigastrium/lungs, chest rise, waveform EtCO2; secure, collar','Post-intubation: ketamine 2 mg/kg + midazolam 5 mg (hold midazolam if SBP <90); ventilate to EtCO2 35-45','Head elevated 15-30°'],
pit:['No bougie','Hyperventilating a TBI patient','Midazolam with SBP <90'],db:['What are the KFD confirmation steps in order?','Why EtCO2 35-45 for head injury?'],ref:[40,41,30,31,92],dest:'Level I/II trauma center.'},

{id:'AW02',t:'Failed intubation → i-gel',cat:'airway',age:'adult',lvl:2,pt:'58 F, ~120 kg',
disp:'Medic 1, residence, respiratory arrest after an overdose.',scene:'Short neck, large tongue, vomit in the airway.',hx:'Took a handful of pills.',exam:'Apneic, gag absent.',
st:[['Initial','st',122,84,0,0,'110/70','BVM with two-person seal'],['During 2nd attempt','sb',88,76,0,0,'104/66','Desaturating — stop and bag'],['i-gel placed','st',110,94,12,38,'118/72','Good waveform']],
tx:['Suction, BVM two-person, OPA/NPA','Two intubation attempts max (bougie, sniffing position)','After 2 failures → supraglottic: i-gel size 5 (>90 kg)','Gastric tube through the i-gel port; confirm with waveform EtCO2','Stop attempts and reoxygenate when SpO2 falls'],
pit:['Third and fourth attempts','Wrong i-gel size'],db:['How is an "attempt" defined at KFD?'],ref:[31,32,38,30],dest:'Closest appropriate ED.'},

{id:'AW03',t:'Can\'t intubate, can\'t oxygenate – surgical cric',cat:'airway',age:'adult',lvl:3,pt:'44 M, ~90 kg',
disp:'Medic 1, highway, assault victim with severe facial injuries.',scene:'Mid-face crushed, blood pouring.',hx:'Struck with a bat.',exam:'Unable to ventilate with BVM; laryngoscopy shows only blood; i-gel fails to seal.',
st:[['Initial','st',134,78,0,0,'100/60',''],['Hypoxic','sb',58,60,0,0,'84/50','Brady from hypoxia'],['After cric','st',118,92,12,36,'110/68','EtCO2 waveform present']],
tx:['Suction, attempt BVM/laryngoscopy/supraglottic','Failed above techniques twice → surgical cricothyrotomy (≥12 yo)','Scalpel: 1 cm vertical skin, 1 cm horizontal membrane; bougie, 6.0 cuffed ETT','Confirm with waveform EtCO2','Notify the EMS Medical Director by end of shift'],
pit:['Delaying the cric while SpO2 drops'],db:['What are the cric contraindications?'],ref:[113,31,30],dest:'Level I/II trauma center.'},

{id:'AW04',t:'Pediatric failed airway – needle cric',cat:'airway',age:'peds',lvl:3,pt:'7 F, ~22 kg',
disp:'Medic 1, residence, child with anaphylaxis, airway swelling.',scene:'Severe tongue and laryngeal swelling despite epi.',hx:'Peanut allergy.',exam:'Can\'t ventilate, can\'t intubate.',
st:[['Initial','sb',60,70,0,0,'70/40',''],['After needle cric','st',120,90,12,30,'84/50','Slow exhalation']],
tx:['Epinephrine IM and nebulized per peds anaphylaxis; BVM','Failed airway <12 yo → needle cricothyrotomy (surgical cric contraindicated)','14 g catheter, 45° caudal; 3.0 ETT adapter to BVM','Ventilate 1 s in, 3-4 s out; definitive airway within 45 min','Notify the Medical Director'],
pit:['Surgical cric on a 7-year-old'],db:['Why only short-term use for a needle cric?'],ref:[109,59,31],dest:'Pediatric facility with airway capability.'},

{id:'AW05',t:'Right mainstem intubation',cat:'airway',age:'adult',lvl:2,pt:'65 M, ~101 kg',
disp:'(Continuation) You just intubated a COPD patient in respiratory failure.',scene:'Tube at 26 cm at the teeth.',hx:'COPD, intubated for hypercapnic respiratory failure after CPAP failed.',exam:'Breath sounds right only, left chest not rising.',
st:[['Mainstem','st',118,88,12,34,'150/90','Left side absent'],['Withdrawn 1-2 cm','st',106,95,12,38,'144/86','Bilateral']],
tx:['Auscultate epigastrium then both sides','Right only → withdraw 1 cm and reassess; may withdraw 1-2 cm more','Reconfirm EtCO2 and document'],
pit:['Pulling the tube completely'],db:['Why does the right mainstem happen more often?'],ref:[30],dest:'Closest appropriate ED.'},

{id:'AW06',t:'Tube dislodged during the move',cat:'airway',age:'adult',lvl:2,pt:'50 F, ~70 kg',
disp:'(Continuation) Intubated overdose patient, moving from bed to cot.',scene:'Tight hallway turn.',hx:'Intubated 10 minutes ago for a mixed overdose; tube taped at 22 cm.',exam:'After the move, the capnography waveform goes flat.',
st:[['Before move','st',100,97,12,38,'120/76',''],['After move – flat CO2','st',118,90,12,0,'124/78','Flat line'],['Reintubated','st',102,97,12,37,'118/74','']],
tx:['Recheck capnography after every move','Flat EtCO2 with a perfusing patient = tube out until proven otherwise — pull and reattempt or place i-gel','DOPE: displacement, obstruction, pneumothorax, equipment','Reconfirm before hospital handoff'],
pit:['Blaming the sensor'],db:['What does KFD require at hospital handoff?'],ref:[30,36,37],dest:'Closest appropriate ED.'},

{id:'AW07',t:'RSI in a hypotensive patient',cat:'airway',age:'adult',lvl:3,pt:'60 M, ~80 kg',
disp:'Medic 1, residence, septic patient in respiratory failure.',scene:'Gray, gasping.',hx:'Pneumonia, immunosuppressed.',exam:'GCS 8, SpO2 82% on NRB.',
st:[['Initial','st',132,82,36,24,'78/44',''],['Push-dose + fluids','st',124,88,34,26,'94/56',''],['Post-RSI','st',118,95,16,32,'90/54','']],
tx:['Resuscitate before induction: fluid 1 L (sepsis), push-dose epi','Induction ketamine 2 mg/kg; withhold midazolam (SBP <90)','Etomidate not recommended in suspected sepsis','Rocuronium 100 mg, wait 1 min','Post: ketamine for sedation; continuous monitoring'],
pit:['Midazolam in shock','Etomidate in sepsis'],db:['Which KFD drug sheet cautions against etomidate in sepsis?'],ref:[40,41,159,76],dest:'Closest appropriate ED.'},

{id:'AW08',t:'Pediatric RSI – status asthmaticus',cat:'airway',age:'peds',lvl:3,pt:'10 M, ~32 kg',
disp:'Medic 1, residence, asthmatic child now drowsy.',scene:'Exhausted, barely moving air.',hx:'Severe asthma.',exam:'SpO2 84%, EtCO2 70, drowsy.',
st:[['Initial','st',150,84,10,70,'110/70','',{cap:'shark'}],['Post-RSI','st',140,93,16,52,'104/66','Long exhalation',{cap:'shark'}]],
tx:['Maximal medical therapy first (nebs, IM epi 0.01 mg/kg, methylprednisolone by age)','RSI: atropine 0.02 mg/kg (0.64 mg) premed; ketamine 2 mg/kg (64 mg) + midazolam 0.1 mg/kg (3.2 mg)','Rocuronium 1 mg/kg (32 mg) or vecuronium 0.1 mg/kg','Ventilate slowly with long exhalation; watch for breath stacking'],
pit:['Fast ventilation causing auto-PEEP'],db:['Why is atropine given before pediatric RSI?'],ref:[40,41,34],dest:'Pediatric facility.'},

{id:'AW09',t:'Unresponsive overdose – BVM vs advanced airway',cat:'airway',age:'adult',lvl:1,pt:'35 M, ~77 kg',
disp:'Medic 1, residence, male snoring and won\'t wake up.',scene:'Bottles of alcohol and pills.',hx:'Unknown.',exam:'GCS 7, snoring, gag present.',
st:[['Initial','sb',58,86,6,58,'108/66',''],['After naloxone/BVM','nsr',84,97,14,40,'126/78','Waking up']],
tx:['Head-tilt/jaw thrust, NPA, BVM','Naloxone 0.5 mg IV/IO (repeat) or 1 mg IM/IN','Consider advanced airway only if not reversed (GCS <8 is one factor)','i-gel contraindicated with an intact gag'],
pit:['i-gel with a gag present'],db:['Which factors guide advanced airway decisions?'],ref:[31,80,38],dest:'Closest appropriate ED.'},

{id:'AW10',t:'CPAP contraindicated – vomiting',cat:'airway',age:'adult',lvl:2,pt:'73 F, ~65 kg',
disp:'Medic 1, residence, female short of breath and vomiting.',scene:'Emesis basin full.',hx:'CHF, nausea.',exam:'Crackles, SpO2 86%.',
st:[['Initial','st',118,86,30,30,'168/96',''],['After antiemetic, positioning','st',110,90,26,32,'160/92','']],
tx:['Recognize CPAP contraindication (active vomiting)','Ondansetron 4 mg; reassess','Upright, high-flow O2; CPAP once vomiting is controlled and she can follow commands','BVM if failing (BP 168/96 does not meet Hypertensive Crisis criteria for NTG)'],
pit:['CPAP while actively vomiting'],db:['List the CPAP contraindications.'],ref:[33,70,69],dest:'Closest appropriate ED.'}
);
