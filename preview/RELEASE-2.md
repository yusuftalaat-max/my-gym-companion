# My Gym Companion · Release 2 preview
14 December 2026 · Build 2.0.2 · [Preview](https://yusuftalaat-max.github.io/my-gym-companion/preview/) · [Stable](https://yusuftalaat-max.github.io/my-gym-companion/)

**Decision — retain Release 1 at the existing URL.** Use practice mode to review the interaction flow. The release still needs licensed short demonstrations, verified equipment and qualified review before practical use.

## Changelog and defect register

|Finding|Resolution|State|
|---|---|---|
|Only walking swaps|Four bidirectional pairs with session busy list, individual clearance, area exclusions, target, movement, goal and level filters|Implemented, individual review required|
|Unconfirmed machines hidden|Confirm and use in the same tap. Missing equipment stays excluded until corrected. Unknown is separate from missing.|Fixed|
|Skipped exercises lost|Move to queue tail and label on return. Last remaining step can be held or skipped.|Fixed|
|Refresh loses workout|Separate preview state with queue, prior results, phase and time. Interrupted walks resume paused.|Fixed|
|Session resets to A|Rotate A, cardio and B from completed history. Suggest cardio after recent strength. Optional walk is manual.|Fixed for current plan|
|Rest leaks to next step|Dedicated rest page with next exercise. Advance to instructions only. Current library uses one set per exercise.|Fixed for current plan|
|Repeated logging|Use defaults, editable reps and last recorded load for that exercise. No automatic weight increase.|Fixed|
|Manual cardio|Start, pause, resume and confirm completion. Demo uses 8 seconds of cardio and 5 seconds of rest.|Fixed|
|Repetitive screening|Persistent restrictions and individual exercise permission, short daily screen and a pain stop that clears permission.|Fixed|
|Visual identification and demonstrations|Removed diagrams. Embedded videos start on tap, with looping requested. Manufacturer product photos linked. Optional on-device photos and clips.|Partial|
|Spoken cues|Optional browser speech in Arabic and English. Voice availability depends on OS.|Implemented|

## Executed checks

Automated in Edge at 390 × 844 on Windows using synthetic records. Also exercised the published Pages site manually in a separate browser, including a 390 × 844 viewport. The accelerated journeys used the browser clock. Short practice timers ran in real time.

|Test|Result|Evidence|
|---|---|---|
|English full workout|Passed|A, timed walk, three strength steps, history, next plan|
|Arabic full workout|Passed|Same sequence, RTL and saved load|
|Treadmill ↔ level walk|Passed|Both directions selected and busy reverse excluded|
|Leg press ↔ sit to stand|Passed|Both directions selected and busy reverse excluded|
|Chest press ↔ wall press-up|Passed|Both directions selected and busy reverse excluded|
|Supported row ↔ seated cable row|Passed|Both directions selected and busy reverse excluded|
|Availability and no option|Passed|Confirmed unknown, removed missing chair, blocked knee-dependent cable row, safe skip|
|Deferral|Passed|Moved to tail, auto-returned, tested last-step hold. Hosted treadmill return also verified.|
|Pain and restrictions|Passed|Stopped, cleared assessment and persisted knee restriction, filtered steps|
|Countdown and rest|Passed|Pause, resume, expiry, early rest end, automatic transition|
|Restart recovery|Passed|Reload, close tab, quit and reopen Edge with same profile|
|History and previous load|Passed|Read 3.5 kg fixture after reload, recommended cardio, practice excluded|
|Release 1 migration|Passed|Read synthetic mgc-v1 Arabic history and preserved record. One-time copy per browser origin, no sync back.|
|Audio switch and bilingual dispatch|Passed|Observed en-US and ar-SA calls into real speech synthesis|
|Audible sound quality and pronunciation|Not tested|No physical audio verification|
|Mobile width and RTL|Passed|Checked horizontal overflow on captured screens and visually inspected Arabic swap and strength screens|
|Physical Android, installation and OS interruption|Not tested|Mobile viewport only|
|Offline|Passed|Cached reload, practice start and swap selection with browser network offline|
|Update|Passed|Local cache change with history retained. Live update prompt switched to the replacement walking video.|
|Photo and local clip handling|Passed|PNG fixture decoded. Synthetic WebM loaded with loop flag and persisted across reload.|
|Embedded video starts|Passed after correction|Initial walking video failed due to paid membership. Replacement played after an ad. Observed elapsed playback on all eight final references.|
|Short uninterrupted human loops for all steps|Failed|Publisher videos vary from 16 seconds to over five minutes. Continuous replay was not verified. Ads possible.|
|Inline stock Technogym photos and visual setup guides|Failed|Manufacturer links plus player posters and text cues only. Local photos require user input.|
|Attribution review|Passed|Checked source records, kept publisher players, no redistribution of third-party files. See media.md.|
|Professional technique review and exact branch inventory|Not tested|No independent assessment or branch confirmation.|
|Backup round trip on v2|Not tested|Migration checked separately.|

## Remaining limits

Only individually cleared options are selectable in recorded mode. Practice simulates choices with no exercise or history. Equipment changes can persist in practice. The alternative pairs are candidate movement matches only. A different machine, bodyweight movement or balance demand may require different clearance. Session suggestions are a simple rotation, not a medical decision. All videos are external and require connectivity. The test browser used for screenshots had no external media access, so the pictures show fallback states. The separate hosted run verified playback. Phone media and restriction settings are excluded from history backups. Clearing site data removes them. Do not use several tabs for the same workout.

## Next priorities

1. Obtain permitted photographs of the actual machines and short reviewed bilingual video loops, then replace the web player references.
2. Confirm setup, loads, exclusions and alternatives with a qualified professional.
3. Run a physical Android field test including interruption, install, sound and recovery.