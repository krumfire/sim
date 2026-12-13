/* KFD Sim Monitor — version and release history. Add new releases at the top. */
self.KFD_VERSION = '2.0.0';
self.KFD_HISTORY = [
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
