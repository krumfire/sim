// Pediatric medical + refusal/DNR/special — KFD 2026
window.SC.push(
{id:'PD01',t:'Pediatric septic shock',cat:'peds',age:'peds',lvl:3,pt:'2 F, ~12 kg',
disp:'Medic 1, residence, toddler very sleepy with fever.',scene:'Mother says sick for 5 days.',hx:'Vomiting, not drinking, few wet diapers.',exam:'Lethargic, mottled, cap refill 4 s, temp 104°F.',
st:[['Initial','st',178,93,40,22,'72/40','',{tF:104,g:62}],['After 20 mL/kg','st',164,95,36,26,'78/46',''],['After 40 mL/kg + push-dose','st',150,96,32,28,'86/52','']],
tx:['Peds sepsis: infection + 2 of temp >101.3, abnormal cap refill, sick ≥5 days','NS 20 mL/kg (240 mL) regardless of BP, repeat once (40 mL/kg)','IO (distal femur preferred in young children) if IV difficult','BGL 62: treat per Diabetic protocol (D25 2 mL/kg or D10)','Push-dose epi 0.1 mL/kg of diluted solution (1.2 mL calculated → capped at 1 mL total) for refractory hypotension','Sepsis Alert; peds antibiotics → OLMCP'],
pit:['Waiting for hypotension to diagnose sepsis'],db:['Why not rely on BP in pediatric sepsis?'],ref:[76,65,105],dest:'Pediatric facility (Sepsis Alert).'},

{id:'PD02',t:'Pediatric anaphylaxis',cat:'peds',age:'peds',lvl:2,pt:'5 M, ~18 kg',
disp:'Medic 1, birthday party, child with hives and vomiting after cake.',scene:'Swollen lips, coughing.',hx:'Egg allergy.',exam:'Wheeze, urticaria, BP low for age.',
st:[['Initial','st',150,92,32,30,'72/40',''],['After epi IM + fluids','st',128,96,26,34,'90/56','']],
tx:['Epinephrine 1 mg/mL 0.01 mg/kg (0.18 mg) IM, repeat','NS 20 mL/kg (360 mL), repeat once to SBP >80 (70 + 2×5)','Diphenhydramine 1 mg/kg (18 mg), methylprednisolone by age (5 yo = 50 mg)','Push-dose epi 0.1 mL/kg (1.8 mL → max 1 mL) of diluted solution'],
pit:['Not capping the push-dose volume at 1 mL'],db:['Calculate the peds hypotension threshold for 5 years.'],ref:[59,168],dest:'Pediatric facility.'},

{id:'PD03',t:'Pediatric hypoglycemia',cat:'peds',age:'peds',lvl:2,pt:'7 M, ~22 kg',
disp:'Medic 1, school, diabetic child confused.',scene:'Nurse says he skipped lunch.',hx:'Type 1, insulin pump.',exam:'Diaphoretic, confused, BGL 40.',
st:[['Initial','st',130,98,22,36,'100/60','',{g:40}],['After D25','st',108,99,20,37,'104/64','',{g:126}]],
tx:['Suspend the insulin pump','If can swallow: oral glucose up to 15 g; otherwise D25 2 mL/kg (44 mL) IV/IO or D10 titrated','D25: waste 25 mL from D50 and add 25 mL NS','Recheck BGL; transport (minor)'],
pit:['Full D50 to a child'],db:['How do you make D25?'],ref:[65],dest:'Pediatric facility.'},

{id:'PD04',t:'Severe dehydration – infant',cat:'peds',age:'peds',lvl:2,pt:'8-month-old F, ~7 kg',
disp:'Medic 1, residence, infant vomiting and diarrhea.',scene:'Listless baby.',hx:'Rotavirus at daycare.',exam:'Sunken fontanel, no tears, cap refill 3 s.',
st:[['Initial','st',180,98,40,28,'70/40',''],['After 20 mL/kg','st',156,99,36,32,'78/46','']],
tx:['IV or IO (distal femur)','NS 20 mL/kg (140 mL), repeat once; more → OLMCP','BGL','N/V <1 year → OLMCP for antiemetics'],
pit:['Ondansetron without OLMCP under 1 year'],db:['Peds hypotension for an 8-month-old?'],ref:[72,70,105],dest:'Pediatric facility.'},

{id:'PD05',t:'Child with fracture – pain control',cat:'peds',age:'peds',lvl:1,pt:'9 F, ~30 kg',
disp:'Medic 1, trampoline park, child with an arm injury.',scene:'Crying, holding her arm.',hx:'Fell off the trampoline.',exam:'Deformed forearm, pulses intact.',
st:[['Initial','st',122,99,22,36,'108/66','']],
tx:['Splint in position found; check CMS before and after','Fentanyl up to 2 mcg/kg IN (60 mcg), titrate; total max 150 mcg','Alternative: ketamine 10 mg; ibuprofen 10 mg/kg PO for minor pain','Ice and elevation'],
pit:['Adult fentanyl maximum'],db:['What is KFD\'s pediatric fentanyl maximum?'],ref:[73,108],dest:'Pediatric facility.'},

{id:'PD06',t:'Pediatric asthma – meets refusal?',cat:'peds',age:'adult',lvl:1,pt:'14 M, ~78 kg',
disp:'Medic 1, residence, teen with mild asthma.',scene:'Mother present.',hx:'Asthma, inhaler empty.',exam:'Mild wheeze, SpO2 94% RA.',
st:[['Initial','st',104,94,22,36,'118/72','',{cap:'shark'}],['After one neb','nsr',88,98,16,37,'116/70','Clear']],
tx:['Albuterol 2.5-3 mg + ipratropium 0.5 mg neb','Refusal criteria (incl. a responsible adult present for a minor)','Mother consents for the minor','Education on refilling the inhaler'],
pit:['Letting the teen sign alone'],db:['Who can refuse for a minor?'],ref:[34,35,19,20],dest:'Refusal per criteria with the parent.'},

{id:'PD07',t:'Non-accidental trauma – infant',cat:'peds',age:'peds',lvl:3,pt:'4-month-old M, ~5.5 kg',
disp:'Medic 1, residence, baby not acting right.',scene:'Boyfriend says the baby rolled off the couch.',hx:'Story changes. Vomiting, sleepy.',exam:'Bulging fontanel, bruising on the chest in finger patterns.',
st:[['Initial','sb',96,96,28,42,'78/40','Irritable/lethargic']],
tx:['Treat injuries; airway; SMR as able','Mechanism doesn\'t match → suspect abuse; mandatory report','Document statements objectively','Pediatric Level I trauma center'],
pit:['Confronting the caregiver'],db:['What findings suggest NAT?'],ref:[120,17,97],dest:'Pediatric Level I trauma center.'},

{id:'PD08',t:'Infant fever – lethargic',cat:'peds',age:'peds',lvl:2,pt:'5-week-old F, ~4.2 kg',
disp:'Medic 1, residence, newborn with fever.',scene:'Parents worried.',hx:'Born at term; feeding poorly today.',exam:'Temp 101.6°F, lethargic.',
st:[['Initial','st',180,96,52,30,'70/40','',{tF:101.6,g:68}]],
tx:['Any fever in a young infant is serious; assess perfusion','BGL 68 → D10 IV/IO titrated to normal mental status (pediatric diabetic protocol)','Fluids 20 mL/kg if poor perfusion','Transport to a pediatric facility; OLMCP as needed'],
pit:['Antipyretic and refusal'],db:['Why is fever in a 5-week-old an emergency?'],ref:[76,65,88],dest:'Pediatric facility.'},

{id:'OP01',t:'Competent refusal – documentation',cat:'ops',age:'adult',lvl:1,pt:'45 M, ~77 kg',
disp:'Medic 1, minor MVC.',scene:'Driver wants to leave.',hx:'No complaints.',exam:'AOx4, normal vitals, no injuries.',
st:[['Initial','nsr',80,99,14,38,'128/78','']],
tx:['Assess competency (AOx4, communicates, no impairment, normal vitals)','Explain risks/benefits/alternatives','Refusal form, signature, witness','Advise to call back'],
pit:['Skipping vitals before a refusal'],db:['Which vital ranges make an adult incompetent to refuse?'],ref:[19,20,21],dest:'Refusal.'},

{id:'OP02',t:'Minor needs care – parent unreachable',cat:'ops',age:'peds',lvl:1,pt:'15 F, ~78 kg',
disp:'Medic 1, high school, student with an ankle injury.',scene:'Parents not answering.',hx:'Twisted ankle in PE.',exam:'Swollen ankle, stable.',
st:[['Initial','nsr',90,99,16,37,'112/70','']],
tx:['Minor cannot self-consent (not emancipated, married, military, pregnant-care)','School with written authorization or grandparent/adult sibling/aunt/uncle may consent','Life-threatening only → implied consent','Splint, ice'],
pit:['Letting the minor refuse'],db:['List who may consent for a minor.'],ref:[19,20],dest:'Per consent.'},

{id:'OP03',t:'MCI – START triage',cat:'ops',age:'adult',lvl:2,pt:'12 patients',
disp:'All units, church van rollover on I-35, multiple patients.',scene:'12 patients.',hx:'Youth group returning from camp; van rolled at highway speed.',exam:'Mix of walking wounded and critical.',
st:[['Critical patient','st',138,90,32,24,'82/50','']],
tx:['Establish IMS; triage','MCI patients are exempt from the DNR/TOR policy','Rapid life-saving interventions only (TQ, airway position)','Distribute to multiple facilities per disaster response'],
pit:['Tunnel vision on one patient'],db:['What does KFD exempt from the TOR policy during an MCI?'],ref:[122,23],dest:'Distributed per disaster plan.'},

{id:'OP04',t:'MPOA asks to stop resuscitation',cat:'ops',age:'adult',lvl:2,pt:'76 M, ~82 kg',
disp:'Medic 1, residence, man not breathing.',scene:'Daughter with medical power of attorney (no OOH-DNR form) asks you to stop CPR.',hx:'End-stage dementia.',exam:'Pulseless, asystole.',
st:[['Initial','asys',0,0,0,0,'0/0','']],
tx:['Begin resuscitation (no valid OOH-DNR)','MPOA directing withholding → contact OLMCP','Document the agent and OLMCP name','Support family'],
pit:['Stopping without OLMCP'],db:['How does an MPOA differ from an OOH-DNR at KFD?'],ref:[28],dest:'Per OLMCP.'},

{id:'OP05',t:'PICC line access in a crashing patient',cat:'ops',age:'adult',lvl:2,pt:'60 F, ~83 kg',
disp:'Medic 1, residence, cancer patient weak and hypotensive.',scene:'Home health nurse present.',hx:'Chemo via a PICC line.',exam:'Hypotensive, no peripheral veins.',
st:[['Initial','st',124,94,24,22,'78/44','',{tF:101.8}]],
tx:['Shock + functioning PICC → may access','Clean port 10 s, aspirate 10 mL blood (stop if unable), flush 10 mL','Sepsis treatment; fluids','Flush after meds; close the line'],
pit:['Accessing a line with site infection'],db:['What are the PICC access indications?'],ref:[112,76],dest:'Closest appropriate ED.'},

{id:'OP06',t:'Radio report – STEMI patient',cat:'ops',age:'adult',lvl:1,pt:'60 M, ~90 kg',
disp:'(Continuation) Transporting a STEMI patient; give the radio report.',scene:'En route.',hx:'Anterior STEMI, ASA, fentanyl given.',exam:'Stable.',
st:[['Initial','nsr',84,97,16,37,'132/80','',{pat:'ant'}]],
tx:['Concise report: unit, age/sex, chief complaint, 12-lead findings, vitals, treatments, ETA','Transmit the 12-lead','Announce meds given during handoff (MACC principles)','Reconfirm handoff'],
pit:['Rambling report'],db:['Give the report in under 60 seconds.'],ref:[131,107],dest:'STEMI receiving center.'}
);
