# KFD Sim Monitor

A training cardiac monitor plus a bank of 200 paramedic scenarios built on the
**Krum Fire Department EMS Treatment Protocols (effective Jan 1, 2026)**.

- **Monitor** (tablet / laptop / TV): live ECG (any lead), SpO2 pleth, waveform
  capnography, NIBP on demand or auto-cycle, defib (charge/shock/sync),
  transcutaneous pacing with capture threshold, 12-lead and full 15-lead printouts, live streaming 12/15-lead view,
  two screen layouts (Classic or Touchscreen, chosen from Menu),
  event clock, QRS beep.
- **Instructor Controls** (phone): browse/search scenarios, read the dispatch,
  tap patient states to send them to the monitor (vitals glide over a
  chosen time), manual sliders and toggles (CPR artifact, leads off,
  pulseless, shark-fin CO2), show point-of-care values (BGL, temp, SpCO), and a log
  of every shock, pacer change, NIBP and 12-lead the crew does. When the crew
  shocks or reaches pacing capture, the phone asks if you want to advance to the
  next scenario state.
- **Solo screen**: monitor + instructor drawer on one device. Works fully offline.
- **Scenario bank**: search, filter and print scenario cards.

## Training tools on the monitor
- **AED mode** (Menu → Mode → AED): hides manual controls. **Analyze** takes 5 s, refuses to analyze during CPR ("motion detected"), and advises a shock for VF/pulseless-range VT/torsades, then charges automatically (360 J adult, 50 J pediatric). Analyze also works in Manual mode.
- **CPR**: metronome at 110/min with a 2-minute cycle timer and cycle count; warns at 1:50 to pre-charge and at 2:00 to switch compressors. While paused it counts hands-off seconds (turns red past 10 s). Turns on the CPR artifact automatically.
- **Alarms** (adjust each type, priority, limits, volume and timing under Menu → Alarms → Alarm settings): lethal rhythm (VF/VT, asystole), HR, SpO2, EtCO2/RR/apnea and NIBP systolic limits, adult or pediatric. **Silence** mutes for 2 minutes; Menu turns alarms on/off.
- **Trends**: HR, SpO2, EtCO2 and NIBP plotted over time with every shock, analysis, CPR cycle, pacer change, 12/15-lead, alarm and scenario state marked — use it for debrief. The phone can open it on the monitor (Live → Show trends on monitor).

## Screen layouts and features
Menu → Screen layout. **Classic** (similar to LIFEPAK 15) has that monitor's feature set: 12-lead only (no 15-lead, no live 12-lead view), CPR must pause for the AED to analyze, energy 2–360 J. **Touchscreen** (similar to LIFEPAK 35) has that monitor's features: 12- and 15-lead, live 12/15-lead view, AED analysis during compressions, energy 1–360 J. Both layouts keep all numbers in one far-left column in a fixed order: HR, SpO2, EtCO2 (with RR), NIBP, then pressures and temperatures. On Touchscreen, energy, Charge, Shock, Analyze and Disarm are in a narrow column right of the screen; the bottom row has category keys (Print, NIBP with Auto 5/10 min, 12-LEAD, EVENTS, ALARMS, THERAPY) that open menus. On Classic, 12-Lead, Transmit, Code Summary and Print sit left of the screen and everything else is in two columns on the right, including an Alarms key with a flashing light. Touchscreen has the same Event, Transmit, Code Summary, Print, Pause and Alarms keys. LIFEPAK is a Stryker trademark; this app is not made or endorsed by Stryker. The student phone follows the layout. On Classic, a 15-lead request opens a 12-lead, and the findings panel explains how to move electrodes for V4R and V8–V9.

## Channels, pressures, temperatures, ST map
Menu → Pressure and temperature turns on P1 ART, P2 CVP, P3 ICP and temperature probes (Classic: P1–P2 and T1; Touchscreen: P1–P3 and T1–T3). Menu → Waveform channels picks what each channel shows (Classic 3 channels, Touchscreen 5): pleth, CO2, any ECG lead or a connected pressure; Touchscreen also offers impedance respiration and can turn channel 5 off. The arterial line follows the patient's systolic/diastolic and shows the mean; ICP shows CPP when an arterial line is connected. T1 follows the scenario temperature; the instructor sets CVP, ICP and T1–T3 on the Live tab. On Touchscreen, the 12/15-lead printout and the live 12/15-lead view show an ST map (ST at J+40 ms drawn for limb and chest leads, with affected leads listed). Code: `js/channels.js`.

## Practice mode (540 self-running scenarios)

**Airway / RSI (P501–P540):** 40 scenarios that get worse until a definitive airway is placed: head injury with GCS ≤8, status asthmaticus failing treatment (adult and peds), inhalation injury and angioedema where the airway swells shut over time, overdose not reversing with naloxone, COPD/CHF failing CPAP, and septic shock that must be resuscitated before induction. The Event key has an Airway section (suction, OPA/NPA, pre-oxygenation, intubation, tube confirmation, i-gel, surgical and needle cric) and RSI drugs (ketamine 2 mg/kg, etomidate 0.3 mg/kg, midazolam 0.1 mg/kg, rocuronium 1 mg/kg, vecuronium 0.1 mg/kg). Intubation succeeds or fails at random; an occasional esophageal tube shows no EtCO2 waveform. The debrief scores RSI sequence, attempts, confirmation and post-intubation sedation.
Home → Practice opens a separate bank of 540 scenarios (`scenarios/practice.js`, generated by `scenarios/practice/gen.js`). The student runs the monitor alone; `js/practice.js` makes the patient respond: shocks and synchronized cardioversion succeed or fail at random based on energy and drugs given, drugs act after a delay, pacing captures at a hidden threshold, and untreated patients get worse. Drugs and interventions are logged with the Event key. The Patient button shows the history and what the student notices; End & debrief scores critical actions against the KFD 2026 protocols and shows the timeline. Practice runs on one device (no room code).

## ECG Study Guide
Home → ECG Study Guide builds every teaching ECG with the findings circled and Identify / Interpret / Treat text, one per page, with a Krum Fire cover page (optional), a letterhead and page numbers. Tick the ECGs you want (checkbox on each one or in the contents, plus Select all / none); Print / Save as PDF prints only those (landscape); the Quiz option hides the answers. Code: `js/study.js`.

## Student phone
The student phone shows the same key layout as the monitor it is connected to (Classic or Touchscreen) and mirrors every monitor control: Defib (Analyze, energy, Charge, Shock, Sync, Disarm), CPR (with Silence alarms, Trends, Code summary), Pacer (rate, current, Pause), ECG & BP (12/15-lead, live view, NIBP, Auto, lead, Transmit, Print) and Events (drug and intervention time-stamps).

## Event (drug time-stamps)
The Event key opens a list of ACLS drugs (per the 2026 KFD arrest protocols) and interventions. Tap one to time-stamp it with the scenario clock; it goes to the instructor log and the code summary. Add your own drugs or events at the bottom of the list (saved on that device). The panel shows time since the last epinephrine.

## Teaching ECG findings
Any 12/15-lead can be shown in **Findings** view on the monitor: the key findings are circled in red and numbered on the tracing, with an Identify / Interpret / Treat panel (KFD protocol page numbers) beside it, sized for the class to read. Open it from the instructor phone (the button under each 12/15-lead in the Log, or Live → Show ECG findings on monitor), from the debrief Trends screen (button next to each 12/15-lead event), or with the **Findings** button on any printout. Teaching content lives in `js/teach.js`.

## Put it online (GitHub Pages)
1. Create a repo (for example `bjohnson316/kfd-sim`) and upload everything in this folder.
2. Settings → Pages → deploy from the `main` branch, root folder.
3. Open the URL on the monitor device and on your phone. Add both to the home screen.

## Student controls (optional)
A student can run the monitor's buttons from their own phone: home screen → **Student controls** → enter the room code. They get Defib (Analyze, energy, Charge, Shock, Sync, Disarm), CPR, Pacer and ECG & BP pages; every press happens on the monitor, and the student's actions appear in the instructor log. The phone shows charge status, pacer settings, the CPR timer, alarms and monitor messages, and hides manual controls in AED mode. Turn it off any time in the monitor's Menu → Student phone control → Blocked. The instructor phone and a student phone can be connected at the same time.

## Linking the phone to the monitor
1. On the monitor device tap **Start monitor**. It shows a 4-character room code. Each monitor gets a new code automatically the first time it starts each day, and Menu → New room code changes it any time.
2. On your phone tap **Instructor Controls**, enter the code, **Connect**.
3. Both devices need an internet connection to find each other (WebRTC via the free
   PeerJS broker). If a school or hospital network blocks it, use phone hotspot
   or **Solo screen**.

## Running a scenario
- Scenarios tab → pick one → read the dispatch → tap state **1** to load the patient.
- When finished, tap **End scenario & reset monitor** on the phone (or Menu → Reset monitor on the monitor) to clear everything for the next crew. Open Trends first if you want it for the debrief.
- Tap later states as the crew treats (or doesn't). The "Change over" setting in
  the Live tab controls how fast vitals move between states.
- Arrest states start with the CPR artifact off so the rhythm is readable; toggle
  **CPR artifact** in the Live tab while the crew does compressions.
- Point-of-care values (BGL, temp, SpCO) appear as buttons when a state has them —
  tap to show them on the monitor when the crew checks.

## Releasing a new version
Add an entry at the top of `js/version.js` (version, date, title, notes) and update `KFD_VERSION`. The app shows it on the home screen and under Menu → Version history, and installed copies refresh their offline cache automatically because the cache name follows the version. Keep `CHANGELOG.md` in step.

## Editing scenarios
Scenarios live in `scenarios/src/*.js`. After editing run `node build.js`, which
validates every scenario (rhythm codes, 12-lead patterns, BP format, page refs)
and regenerates `scenarios/all.js`. State format:

```
[label, rhythm, HR, SpO2, RR, EtCO2, "SBP/DBP", note, {options}]
options: pat (12-lead pattern), cap:'shark', g (BGL), tF (temp °F), co (SpCO %),
         capTh (pacing capture mA; -1 = never captures), sh (state index after a shock),
         pc (state index after pacing capture), spo2Off, co2Off
```
A BP of `0/0` means pulseless (no pleth, no NIBP reading).

Training use only. Not a medical device. Protocol page numbers refer to the
2026 Krum EMS Treatment Protocols PDF.


## Protocol pages
Protocol page references (p45, p.45, p40–41) are links throughout the app. Tapping one opens that page of the 2026 KFD EMS Treatment Protocols in a window with Prev/Next, Zoom and an *Open in KFD Protocols* link to https://krumfire.github.io/protocols/#read=N. The 186 page images are in `protocols/` (the same pages as the KFD Protocols app), so the window works offline.

## Dose calculations
Weight-based drugs open a *Dose calculation* box on the monitor and the student phone. The dose entered is checked against the protocol dose and limits for the patient's weight (`DOSE` table in `js/keys15.js`). Practice debriefs list every dose with the correct dose and the math; the instructor log and code summary mark each dose ✓ or ✗. Every scenario states a patient weight, which goes to the monitor with each state.

## Patient chart
In practice mode the patient chart pushes the monitor to the right on tablets and computers. *Pin* keeps it open (and opens it at the start of each scenario); unpinned, it closes on a tap outside it.
