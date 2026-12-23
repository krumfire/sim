/* KFD Sim Monitor — version and release history. Add new releases at the top. */
self.KFD_VERSION = '3.6.2';
self.KFD_HISTORY = [
  { v: '3.6.2', d: '2026-12-22', t: 'App icon fix for installed apps', n: [
    'Fixed: installing the app on a Windows desktop could still show the old patch icon. The icons now have new file names, so no saved copy of the old icon can be used',
    'Added 48, 96, 144 and 256 px icons for the Windows desktop, Start menu and taskbar, with rounded corners',
    'The app has a fixed install ID, so a new install shows up as KFD Sim Monitor with the new icon; remove the old installed copy first'] },
  { v: '3.6.1', d: '2026-12-22', t: 'Pediatric doses added to Events', n: [
    'Added pediatric diphenhydramine 1 mg/kg (up to 25 mg) to Events, with the dose calculation check',
    'Added the other weight-based doses in the 2026 KFD protocols that were missing: methylprednisolone by age (IV/IO) and 2 mg/kg IM, morphine 0.1 mg/kg (up to 2 mg), fentanyl up to 2 mcg/kg, ibuprofen 10 mg/kg, dextrose 10% 5 mL/kg and 25% 2 mL/kg, calcium chloride 20 mg/kg, calcium gluconate 20 and 40 mg/kg, magnesium 50 mg/kg, TXA 30 mg/kg, midazolam 0.2 mg/kg IM/IN, ketamine 1 mg/kg and 4 mg/kg IM, etomidate 0.1 mg/kg',
    'Methylprednisolone by age checks against the KFD age chart (6.25 mg under 2 months through 62.5 mg at 10–13 years); the patient age comes from the scenario, or the box asks for it',
    'Fentanyl up to 2 mcg/kg accepts any dose within the limit (total 150 mcg peds, 300 mcg adult)',
    'Doses like 12.5 mg and 6.25 mg are now recorded exactly'] },
  { v: '3.6.0', d: '2026-12-22', t: 'Protocol pages, dose calculations, patient chart pin', n: [
    'Every protocol page reference (scenario bank, instructor scenarios, practice debrief, 12-lead Findings, study guide) is now a link: tap it to open that page of the 2026 KFD EMS Treatment Protocols in a window, with Prev/Next, Zoom and Open in KFD Protocols (krumfire.github.io/protocols)',
    'All 186 protocol pages are built into the app, so the window works offline',
    'Weight-based drugs (pediatric epinephrine, amiodarone, adenosine, atropine, naloxone, bicarb, fluid boluses, RSI drugs, acetaminophen) open a Dose calculation box: enter the dose you are giving, or Skip',
    'Doses are checked against the KFD protocol dose and limits for the patient\'s weight (for example midazolam max 5 mg, adult rocuronium 100 mg, atropine minimum 0.1 mg); the practice debrief lists each dose with the correct dose and the math when it was wrong or skipped',
    'The instructor log and code summary show each dose with ✓ or ✗ and the correct dose; the student phone has the same dose box',
    'Every instructor scenario now states the patient weight (added to the patient line), and the weight goes to the monitor with each state; if no weight is known the box asks for one',
    'The practice patient chart now pushes the monitor to the right instead of covering the vital signs (tablets and computers), and can be pinned open; unpinned, it closes when you tap outside it',
    'Fixed: a correct pediatric epinephrine dose was flagged as an adult dose in the practice debrief'] },
  { v: '3.5.0', d: '2026-12-21', t: 'New app icon', n: [
    'New KFD monogram app icon: bold KFD on EMS blue with a pulse line and a red SIM tag',
    'Used for the home-screen icon (iPhone, iPad and Android), the installed-app icon, the Android adaptive (maskable) icon and the browser tab',
    'The Krum Fire patch stays on the home screen header and the printed study guide'] },
  { v: '3.4.2', d: '2026-12-18', t: 'Menu matches the layout', n: [
    'Fixed: Menu showed the other layout\'s channel and pressure options (Classic listed 5 channels and P3, T2–T3; Touchscreen listed 3). The waveform channels and pressure/temperature options now always match the selected layout, at start and after every switch'] },
  { v: '3.4.1', d: '2026-12-17', t: 'Lactated Ringer\'s', n: [
    'Added Lactated Ringer\'s 500 mL, 1000 mL and 20 mL/kg to Drugs and fluids (KFD protocols allow NS or LR; Standing Directive 2026-02 prefers LR during the NS shortage)',
    'Added Normal saline 1000 mL (crush, sickle cell)',
    'Practice counts LR as a fluid bolus exactly like NS; LR in a head-injury patient adds a debrief note (Directive 2026-02 exception: use NS for TBI)',
    'Search finds fluids by "LR", "ringer", "saline" or "bolus"'] },
  { v: '3.4.0', d: '2026-12-17', t: 'Event list A to Z with search', n: [
    'Event panel and the student phone list every drug, airway step and intervention in alphabetical order (numbers in numeric order, so Amiodarone 5 mg/kg, 150 mg, 300 mg)',
    'Search box at the top of the Event panel and the student phone list: type part of a name or note (epi, amio, IM, peds, cric) to filter; Enter logs the item when only one matches; Clear resets',
    'All medications and fluids are in the Drugs and fluids section: Oxygen moved there from Interventions',
    'Added KFD medications named in the scenarios: ondansetron 4 mg, promethazine 25 mg IVPB, tranexamic acid 2 g, acetaminophen 1 g and 15 mg/kg, labetalol 10–20 mg, glucagon 1 mg, hydroxocobalamin 5 g and DuoDote'] },
  { v: '3.3.1', d: '2026-12-17', t: 'Tap outside to close', n: [
    'Menu, Event, Alarm settings, Version history, the transmission pop-up and the practice brief and debrief now close with a tap anywhere outside the window',
    'The practice patient panel, the Solo Screen instructor drawer and the student phone menus close when you tap anywhere else; that tap still does its job',
    'On a computer, Escape closes the top window, including printouts, trends and the study guide',
    'Windows that fill the whole screen (printouts, trends, study guide) still use their Close button on touch screens'] },
  { v: '3.3.0', d: '2026-12-17', t: 'Airway and RSI practice scenarios', n: [
    'Practice bank grows to 540: 40 new Airway / RSI scenarios (P501 to P540) where the patient gets worse until a definitive airway is placed',
    'Head injury with GCS 8 or less (some hypotensive), status asthmaticus failing treatment (adult and pediatric), inhalation injury and angioedema that swell shut over time, overdose not reversing with naloxone, COPD and CHF failing CPAP, and septic shock that must be resuscitated before induction',
    'Medical therapy and BVM buy time but do not fix it; untreated patients become hypoxic and bradycardic, then arrest',
    'Intubation succeeds or fails at random (harder as swelling progresses); SpO2 drops during each attempt; an occasional esophageal tube shows no EtCO2 waveform and must be recognized',
    'New Airway section on the Event key: Suction, OPA/NPA, Pre-oxygenation (NRB + NC), Intubation (ETT + bougie), Tube confirmed (waveform EtCO2), i-gel, Surgical and Needle cricothyrotomy; new RSI drugs: ketamine 2 mg/kg, etomidate 0.3 mg/kg, midazolam 0.1 mg/kg, rocuronium 1 mg/kg, vecuronium 0.1 mg/kg',
    'Debrief scores the RSI sequence per KFD protocol: BVM and adjunct, pre-oxygenation, induction before paralytic, 2 attempts then i-gel, needle cric under 12, waveform confirmation, post-intubation sedation, resuscitation before induction and no midazolam with SBP under 90',
    'Practice search finds airway cases with RSI or intubation; the list shows all scenarios'] },
  { v: '3.2.3', d: '2026-12-16', t: 'Study guide starts with nothing selected', n: [
    'ECG Study Guide opens with every Print checkbox and the Cover page box unticked; tick the ECGs (and the cover) you want, or use Select all'] },
  { v: '3.2.2', d: '2026-12-16', t: 'Home screen wording', n: [
    'Instructor Remote renamed Instructor Controls',
    'Removed the dashes from the home screen descriptions'] },
  { v: '3.2.1', d: '2026-12-16', t: 'Unselected ECGs stay readable', n: [
    'ECGs that are not ticked for printing are no longer grayed out, so every ECG can be studied on screen; only the Print checkbox shows the difference'] },
  { v: '3.2.0', d: '2026-12-16', t: 'ECG Study Guide print layout', n: [
    'Renamed the 12-lead study guide to ECG Study Guide',
    'Printouts and PDFs now have a cover page with the Krum Fire patch and a list of the ECGs included. The cover can be turned off',
    'Every page has a Krum Fire Department header with the patch, ECG x of y and the date, plus a footer with page numbers and a training-use note',
    'Letter landscape, 0.45 in by 0.5 in margins, one ECG per page; the quiz version adds answer lines and a Name/Date line on the cover',
    'Home screen titles and buttons are in title case (for example Open Solo, Open Study Guide)'] },
  { v: '3.1.1', d: '2026-12-16', t: 'Choose which 12-leads to print', n: [
    'Study guide: a Print checkbox on each ECG and in the contents list (they stay in step), with Select all / Select none',
    'Print / Save as PDF prints only the ticked ECGs, one per page, and shows how many are selected'] },
  { v: '3.1.0', d: '2026-12-16', t: 'Transmission pop-up and 12-lead study guide', n: [
    'Every 12/15-lead transmission now shows a pop-up on the monitor (Transmitting… then Transmitted with the time) — from the Transmit key, the printout, the student phone, the instructor or practice mode; it closes itself, with OK, or from the student phone',
    'New 12-lead study guide on the home screen: all 24 teaching ECGs (15-lead for RV and posterior) with findings circled and Identify / Interpret / Treat under KFD protocol, one per page',
    'Print / Save as PDF from the study guide; a Quiz version shows the tracings without the answers'] },
  { v: '3.0.1', d: '2026-12-16', t: 'Instructor values moved out of the way', n: [
    'Values the instructor sends to the monitor (BGL, temperature, SpCO or typed text) now show as a smaller box in the bottom-right corner of the waveforms on Touchscreen and the bottom-left corner on Classic, instead of over the top of the screen'] },
  { v: '3.0.0', d: '2026-12-16', t: 'Practice mode with 500 self-running scenarios', n: [
    'New Practice section on the home screen: a separate bank of 500 scenarios the student runs alone — arrests (adult and peds), SVT, AFib/flutter, VT, torsades, bradycardia and blocks, STEMI, overdose, hypoglycemia, anaphylaxis, shock, tension pneumothorax, respiratory distress, hypothermia, WPW and TCA',
    'The patient responds automatically to the monitor (shocks, synchronized cardioversion, pacing, CPR, 12/15-lead) and to drugs and interventions logged with Event',
    'Outcomes are randomized: cardioversion and defibrillation succeed or fail by energy and what has been given; drugs take effect after a delay and may not work; pacing captures at a hidden threshold; untreated patients deteriorate',
    'Patient panel during the run: history, findings, what you notice, Pulse check, glucose check and Reassess',
    'Debrief scores critical actions against the KFD protocols, lists errors and notes, and shows a timeline with the chance rolled for each attempt; Run again re-rolls the outcomes',
    'Event list now includes IM epinephrine, pediatric doses, glucose, aspirin, nitroglycerin, fentanyl, nebs, steroids, sedation, oxygen/BVM, Valsalva, needle decompression, CPAP, rewarming and OLMCP'] },
  { v: '2.10.0', d: '2026-12-14', t: 'Student phone matches the monitor layout', n: [
    'Student phone now shows the same key layout as the monitor it is connected to, and switches when the monitor changes layout',
    'Classic: 12-Lead, Transmit, Code Summary and Print on the left; the two right-hand columns in the same order as the monitor (Analyze/Energy, CPR/Charge, Sync/Shock, Lead/Disarm, NIBP/Pacer, Auto/Rate, Alarms/Current, Event/Pause, Trends/Beep)',
    'Touchscreen: energy, Charge, Shock, Analyze and Disarm on the right; Print, NIBP, 12-LEAD, EVENTS, ALARMS and THERAPY along the bottom with the same menus as the monitor',
    'AED mode hides the same keys as the monitor; banners float over the keys so buttons do not jump'] },
  { v: '2.9.2', d: '2026-12-14', t: 'Student can return to the monitor', n: [
    'Student phone: when a printed strip, 12/15-lead printout, code summary, event list or alarm settings is open on the monitor, a blue "Close … — back to monitor" button appears at the top',
    'ECG & BP tab also has a permanent "Close printout — back to monitor" button'] },
  { v: '2.9.1', d: '2026-12-14', t: 'Auto 10 NIBP, print key moved', n: [
    'Touchscreen NIBP menu adds Auto 10m (cuff every 10 minutes); Auto 5m and Auto 10m switch between each other, tap again to stop',
    'Student phone shows Auto 10m on Touchscreen',
    'Print key moved to the far left of the Touchscreen bottom row'] },
  { v: '2.9.0', d: '2026-12-14', t: 'Student phone has every control', n: [
    'New Events tab on the student phone: tap an ACLS drug or intervention (including ones added on the monitor) to time-stamp it on the monitor; shows what has been logged',
    'CPR tab: Silence alarms (light flashes during an alarm) and Code summary; Pacer tab: Pause (hold); ECG & BP tab: Transmit and Print strip',
    'All new student actions follow the Allowed/Blocked student-control setting'] },
  { v: '2.8.0', d: '2026-12-14', t: 'Touchscreen category keys', n: [
    'Touchscreen bottom row is now grouped like the newer monitor: NIBP, 12-LEAD, Print, EVENTS, ALARMS and a yellow THERAPY key; each opens a menu above it',
    '12-LEAD: acquire 12-lead or 15-lead, live 12/15, transmit, change ECG lead. EVENTS: drugs & events, code summary, trends. ALARMS: silence, alarm settings, beep. THERAPY: CPR, sync, pacer with rate, current and pause. NIBP: start or auto',
    'The ALARMS key flashes its red light during an alarm; the right column keeps energy, Charge, Shock, Analyze and Disarm',
    'Menus close on a tap outside; Therapy and Alarms stay open while you adjust them; upright phones keep the soft-key tabs'] },
  { v: '2.7.1', d: '2026-12-14', t: 'Same features on Touchscreen', n: [
    'Touchscreen now has Transmit, Code Summary and Print under the therapy keys, Pause with the pacer soft keys, and the Event key',
    'The Alarms key (with the flashing red light) replaces Silence on every layout and on phones; Shock glows when charged on both layouts'] },
  { v: '2.7.0', d: '2026-12-14', t: 'Classic keys like the LIFEPAK 15, Event drug log', n: [
    'Classic: left of the screen holds 12-Lead, Transmit, Code Summary and Print; everything else is in two columns right of the screen (monitoring keys inside, therapy keys outside)',
    'Alarms key with a red light that flashes while an alarm is sounding (press to silence)',
    'Event key: tap an ACLS drug or intervention to time-stamp it; add your own drugs or events; shows time since the last epinephrine; entries appear in the instructor log and the code summary',
    'Print shows a 10-second strip of the monitored lead with time and vitals; Transmit sends the last 12-lead; Code Summary opens the event and trend summary',
    'Pause: hold to drop the pacing rate to a quarter so the underlying rhythm shows',
    'Touchscreen and phones also get the Event key'] },
  { v: '2.6.2', d: '2026-12-14', t: 'Pink respiration', n: [
    'Respiration waveform and its label are now pink'] },
  { v: '2.6.1', d: '2026-12-14', t: 'Fixed number order', n: [
    'Both layouts keep the left numbers in a fixed order, top to bottom: HR, SpO2, EtCO2 (RR shown under it), NIBP, then any pressures or temperatures',
    'The respiration waveform is just a channel choice now; RR stays under EtCO2 instead of getting its own box'] },
  { v: '2.6.0', d: '2026-12-14', t: 'Respiration waveform and 4-channel option', n: [
    'Touchscreen: new Respiration (impedance) waveform choice in Menu → Waveform channels',
    'Touchscreen: channel 5 can be set to Off for a 4-channel screen with taller waveforms'] },
  { v: '2.5.2', d: '2026-12-14', t: 'Classic number column', n: [
    'Classic keeps every number in one column at the far left: HR (a little shorter), SpO2, CO2, then a taller NIBP, then any pressures or temperatures',
    'Classic waveforms use the full height beside that column; upright phones now use the same left column'] },
  { v: '2.5.1', d: '2026-12-14', t: 'Classic numbers beside their waveforms', n: [
    'Classic now also shows HR, SpO2 and CO2 to the left of their own waveforms; NIBP, temperature and pressures sit in a row under the waveforms',
    'The side button columns are unchanged; upright phones keep the numbers in a row'] },
  { v: '2.5.0', d: '2026-12-14', t: 'Touchscreen numbers beside their waveforms', n: [
    'Touchscreen shows each number to the left of its own waveform: HR beside the ECG, SpO2 beside the pleth, CO2 beside capnography, and each pressure beside its trace',
    'Rows with no number of their own (extra ECG leads) hold NIBP and temperatures; anything left over sits in a strip under the waveforms',
    'Numbers resize to fit their row; upright phones keep the numbers in a row across the top'] },
  { v: '2.4.0', d: '2026-12-14', t: 'Touchscreen keys placed like the newer monitor', n: [
    'Touchscreen now has a narrow column of therapy keys right of the screen, top to bottom: energy, Charge, Shock, Analyze, then Sync and Disarm',
    'All other functions are soft keys along the bottom of the screen: 12/15-lead, live view, NIBP, Auto, Lead, Beep, then CPR, Trends, Silence, then the pacer controls',
    'Tablets in portrait and smaller laptops get two rows of soft keys; AED mode hides the pacer keys'] },
  { v: '2.3.0', d: '2026-12-14', t: 'Classic keys on both sides of the screen', n: [
    'Classic now puts the therapy keys (Analyze, energy, Charge, Shock, Sync, Disarm, Pacer, rate, mA) in a column on the right of the screen and the monitoring keys (CPR, Trends, Silence, 12-Lead, NIBP, Auto, Lead, Beep) on the left',
    'Menu → Button sides swaps the two columns if your units are set up the other way',
    'Landscape phones use a compact version of the same layout so Shock stays on screen; portrait phones keep the soft-key tabs'] },
  { v: '2.2.1', d: '2026-12-14', t: 'Layout names linked to the real monitors', n: [
    'Menu → Screen layout now reads Classic (similar to LIFEPAK 15) and Touchscreen (similar to LIFEPAK 35), with a note that the app is not made or endorsed by Stryker'] },
  { v: '2.2.0', d: '2026-12-14', t: 'More channels, pressures, temperatures, ST map', n: [
    'Touchscreen shows 5 waveform channels (Classic keeps 3); choose what each channel shows in Menu → Waveform channels: pleth, CO2, any ECG lead, or a pressure',
    'Invasive pressures: P1 arterial line (waveform, systolic/diastolic and mean), P2 CVP, P3 ICP with CPP; Classic offers P1–P2, Touchscreen P1–P3',
    'Temperatures: T1 on Classic, T1–T3 on Touchscreen, in °F with °C below; T1 follows the scenario temperature',
    'Turn each line or probe on in Menu → Pressure and temperature; the instructor sets CVP, ICP and T1–T3 on the Live tab',
    'Touchscreen ST map on the 12/15-lead printout and the live 12/15-lead view: ST elevation and depression drawn for limb and chest leads, with a summary of affected leads'] },
  { v: '2.1.0', d: '2026-12-14', t: 'Layout features match each monitor', n: [
    'Classic now has only the 12-lead monitor features: no 15-lead and no live 12/15-lead view (buttons removed on the monitor, the printout and the student phone)',
    'On Classic, a 15-lead request from the instructor or a debrief link opens a 12-lead; the findings panel explains how to move electrodes for V4R and V8–V9',
    'Touchscreen keeps 15-lead and live 12/15-lead, and adds analyze during compressions in AED mode',
    'Pediatric energy starts at 1 J on Touchscreen and 2 J on Classic',
    'Menu shows which features each layout has'] },
  { v: '2.0.0', d: '2026-12-13', t: 'Teaching ECG findings', n: [
    'Findings view on the 12/15-lead printout: key findings circled in red and numbered, with Identify, Interpret and Treat (KFD protocols, page numbers) beside the tracing',
    'Shown on the monitor screen for the class; covers all 24 12-lead patterns plus rhythm notes',
    'Open it from the instructor phone (each 12/15-lead in the Log, or Live → Show ECG findings on monitor), from the debrief Trends screen, or with the Findings button on any printout'] },
  { v: '1.9.2', d: '2026-12-13', t: 'Cleaner home screen', n: [
    'Removed the decorative ECG strip from the home screen'] },
  { v: '1.9.1', d: '2026-12-12', t: 'New room code button and daily codes', n: [
    'Each monitor gets a fresh room code automatically the first time it starts each day (a monitor left running keeps its code until restarted)',
    'Menu → Room code → New room code makes a fresh code (tap twice to confirm); connected phones disconnect and rejoin with the new code',
    'Pacer button on the student phone simply reads Pacer and toggles pacing on and off'] },
  { v: '1.9.0', d: '2026-12-12', t: 'Student phone controls', n: [
    'New Student controls option on the home screen: a student joins the monitor with the room code and runs its buttons from their phone',
    'Defib (Analyze, energy, Charge, Shock, Sync, Disarm), CPR, Pacer (rate and mA), 12/15-lead, live leads, NIBP and lead select',
    'Phone shows energy and charge status, pacer settings, CPR timer, alarms and monitor messages; Shock flashes when charged',
    'Follows the monitor: AED mode hides manual controls; instructor can block student control in Menu',
    'Instructor phone and student phone can be connected at the same time; student actions show in the instructor log'] },
  { v: '1.8.0', d: '2026-12-12', t: 'Reset monitor between scenarios', n: [
    'Menu → Tools → Reset monitor (end scenario), with a tap-again confirmation',
    'Instructor phone: End scenario & reset monitor button on the scenario page and the Live tab',
    'Reset clears the patient (sensors off, "no patient" state), pacer, sync, charge, NIBP, alarms, CPR timer, live leads, trends and the scenario clock; energy returns to 360 J'] },
  { v: '1.7.1', d: '2026-12-12', t: 'Alarms independent of the beep', n: [
    'Sound button renamed Beep and now only mutes the heartbeat (QRS) beep',
    'Alarms always sound at the alarm volume set in Alarm settings (0% mutes them)',
    'Charge, shock and CPR metronome tones always play'] },
  { v: '1.7.0', d: '2026-12-12', t: 'Adjustable alarms and EMS blue theme', n: [
    'Menu → Alarms → Alarm settings: turn each alarm type on or off, set its priority (high, medium, low) and its adult and pediatric limits',
    'Alarm volume and heartbeat-beep volume with test tones',
    'Repeat timing for each priority, silence length (1-5 min) and apnea delay',
    'Alarm banner color follows priority; settings are saved on each device, with Restore defaults',
    'Selected buttons now EMS blue; titles, labels and button text white'] },
  { v: '1.6.0', d: '2026-12-12', t: 'Live 12-lead and 15-lead view', n: [
    'Live button (ECG & BP) streams all 12 leads on the monitor in real time; tap again for all 15 leads (adds V4R, V8, V9), again to return',
    'Live leads follow every rhythm and pattern change, pacing and CPR artifact as they happen'] },
  { v: '1.5.0', d: '2026-12-12', t: 'Version number and history', n: [
    'Version shown on the home screen and in Menu',
    'Version history screen (this list), plus CHANGELOG.md in the app folder'] },
  { v: '1.4.0', d: '2026-12-12', t: 'Menu redesign and iPhone fixes', n: [
    'Menu reorganized into sections: room code, screen layout, defibrillator mode, alarms, tools',
    'Room code hidden in solo mode',
    'Phones: button bar now pages like soft keys (Defib, CPR, Pacer, ECG & BP) so Shock is never off screen',
    'Instructor button moved into the top bar so it no longer covers the vitals',
    'Top bar and vital tiles resized to fit iPhone SE through Pro Max and landscape'] },
  { v: '1.3.0', d: '2026-12-12', t: 'AED mode, CPR timer, alarms, trends', n: [
    'AED mode with Analyze (refuses during CPR, advises shock for VF/VT/torsades, auto-charges)',
    'CPR metronome at 110/min with 2-minute cycle timer, cycle count and hands-off counter',
    'Alarms for lethal rhythms, HR, SpO2, EtCO2/RR/apnea and NIBP, adult and pediatric limits, 2-minute silence',
    'Trends & events debrief screen; instructor can open it on the monitor'] },
  { v: '1.2.0', d: '2026-12-12', t: '15-lead and screen layouts', n: [
    'Full 15-lead printout (adds V4R, V8, V9) with its own monitor button and phone push',
    'Classic and Touchscreen monitor layouts, remembered per device'] },
  { v: '1.1.0', d: '2026-12-12', t: 'High-resolution KFD patch', n: [
    'Patch keeps its true proportions; rebuilt from the high-res artwork',
    'New home-screen and browser icons'] },
  { v: '1.0.1', d: '2026-12-12', t: 'Protocol audit corrections', n: [
    'Independent check of all 200 scenarios against the 2026 Krum protocols; 3 errors and 31 smaller issues fixed',
    'Pediatric patients follow the protocol definition (<37 kg); neonate label limited to ≤28 days'] },
  { v: '1.0.0', d: '2026-12-12', t: 'First release', n: [
    'Training monitor: ECG, SpO2 pleth, waveform capnography, NIBP, defib/sync, pacing, 12-lead',
    'Instructor phone remote linked by room code; solo screen mode',
    '200 scenarios built on the 2026 Krum EMS Treatment Protocols, searchable and printable'] }
];
