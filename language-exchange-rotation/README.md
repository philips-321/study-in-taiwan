# Language Exchange Rotation Generator

Static, responsive event organizer. Public path: https://study-in-taiwan.com/language-exchange-rotation/.

## Use

1. Select the interface language in the upper-right corner (English, Korean, Japanese, Traditional Chinese, Indonesian).
2. Edit event settings and participants; 20 fictional participants are loaded on first visit. Clear or replace them at any time. Add custom language codes independently of the interface language.
3. Generate the arrangement. Tables differ in size by at most one participant; each participant is assigned exactly once per round. If seats are insufficient, correct table count or capacity. The last round may be shorter.
4. Select a round or all rounds, or use presentation mode. The viewing controls do not jump the event timer. Use the timer controls to advance, rewind, pause or reset the active round. Timer starts when Start is clicked; configured start time is the planned schedule. Regenerate future rounds preserves the current and completed prefix, including rounds previously completed before a manual rewind.
5. Save and name sessions; drafts and active named sessions autosave in browser storage. Save with a new name creates another saved session. JSON is the portable backup. Sessions do not expire when the timer ends.
6. Export current/all rounds as PNG, print, text, or assignments CSV. Export or import a JSON session or participant CSV. CSV headers: `name,language,gender,secondary_language`; comma/TSV and quoted fields are supported. Missing gender is U; M/F/O/U are accepted. Unknown language codes are added as custom categories. Duplicate names use distinct internal IDs. CSV cells beginning with spreadsheet formula characters are escaped.

## Algorithm

Hard constraints: fixed balanced table capacities, unique participant IDs, exactly one assignment each round, no over-capacity table. Soft objective: repeated meetings, primary-language distribution and gender distribution, with configurable weights. For equal groups with a prime number of tables, group size and round count no greater than table count, a cyclic construction guarantees no repeat; shuffled seat allocation is optimized across all rounds. For other cases, randomized greedy placement plus local swaps minimizes weighted penalties. This heuristic does not certify the global optimum. The reported unavoidable-repeat lower bound is a pigeonhole bound; observed excess is not necessarily mathematically inevitable. Language/gender deviation counts deviations beyond floor/ceiling proportional targets. Secondary language is informational, not part of the primary balance objective.

## Privacy and limits

No registration, analytics, remote APIs, CDN fonts, external database or backend. All participant data stays on the current browser/device except when the organizer explicitly exports/copies it. Browser storage is not encrypted by this app; clearing site data or using private browsing may remove it. Export JSON for durable backup. Do not commit real data. Supports up to 250 participants, 100 tables, 100 rounds and 10 MiB import files to bound browser work; custom category count is not artificially capped. PNG uses Canvas at up to 2x scale, reducing scale to respect canvas dimensions/memory for unusually large events; individual-round exports are recommended for such events. Fonts come from the user's system, so device-specific glyph support varies. Notification sound requires browser audio permission/user interaction; a sleeping device may delay sound, but elapsed time uses timestamps.

## Files and testing

- `index.html`, `styles.css`: responsive semantic interface.
- `translations.js`: five full UI dictionaries.
- `rotation.js`: independent generator, validation, diagnostics.
- `storage.js`: namespaced local session store.
- `export.js`: CSV parser/serializer and PNG renderer.
- `app.js`: UI, event state, timer, session management and exports.
- `tests/rotation.test.cjs`: `node tests/rotation.test.cjs`.
- `tests/browser_test.py`: `python tests/browser_test.py` (Playwright + Chromium + Pillow). Default offline Chromium render uses exact local source and storage/clipboard test doubles when browser navigation is restricted. Set `ROTATION_URL` to the hosted page for native-origin tests. Browser downloads and Canvas are real, print content is checked via a print-handler stub.

See REQUIREMENTS.md for acceptance scope. No build step; deployment uses the repository's existing static hosting. No changes to root site settings, DNS, hosting, or unrelated paths.

## Live Event Mode (dynamic attendance)

Enable **Live attendance → Enable live mode** before or during the event. The initial setting remains ordinary fixed-roster mode for compatibility with existing sessions. The roster is permanent for the event, and status changes do not delete IDs. Use the Participants form to add arrivals (including bulk imports); use attendance controls to mark not arrived, temporarily away, left, or active/returned. Time-stamped changes and encounter pairs are saved with the session. The roster shows active and registered counts, present participants by language/gender, current unseated participants and upcoming capacity.

- **Next round** (default): keep current and completed seat assignments; update all future rounds automatically. **Immediately / Apply now** removes departing attendees and fits arrivals into available unlocked seats without relocating existing attendees where possible. **Manual seating** lets the organizer choose tables and optionally apply the roster changes now. A full table or locked source/destination cannot be manually changed; departures can still be removed from locked tables. Rebalancing the entire current round requires all current tables unlocked.
- Additional tables are permitted by default, with a visible physical-space warning. Disable this to keep the configured capacity for future rounds; excess participants remain on the waiting list, prioritizing previously seated active participants. Existing occupied extra tables may remain in the current round until the next rotation. No automatic increase in the per-table maximum. Future tables may grow/shrink with attendance. Empty tables are allowed.
- The timer is independent of attendance changes. Current seating is preserved until the organizer explicitly applies changes now or rebalances. Completed rounds are frozen. Timer rewind is disabled in live mode once started; review earlier rounds using the round viewer. Schedule/capacity and existing participant metadata are locked during live events; explicit Reset / Generate new arrangement / Clear / Load sample starts a new timeline after confirmation. Active attendance is retained on Reset. Undo/Redo is limited to 30 changes within the current round and current browser page; it does not rewind the timer or erase known encounters for retained participant IDs. Reload restores live data but not undo stacks.
- When automatic future regeneration is off, a change is marked pending until the organizer applies it or the next timer boundary safely regenerates the remaining schedule. Dynamic generation uses known pair encounters from earlier rounds, including multiple seating changes in one round, counted once per pair per round. The optimizer is heuristic; zero repeat is not guaranteed. Round exports show the final seating snapshot for that round; the complete JSON session retains attendance events and encounter pairs. Live participant CSV includes an attendance column for reference (participant CSV import adds new attendees; use JSON to restore the full live session). No extra data is transmitted.
- New modules: `live.js` (roster and historical-pair model), `live-ui.js` (attendance controls). Tests: `node tests/live.test.cjs`, `python tests/live_browser_test.py`. Browser test uses offline Chromium with a storage test double, real Canvas/JSON downloads, and synthetic records. Production-origin verification is separate.
