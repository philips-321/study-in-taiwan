# Language Exchange Rotation Generator — Requirements and acceptance

Source: owner specification, 2026-12-15. Responsive static app at `/language-exchange-rotation/` in `philips-321/study-in-taiwan`.

| Area | Implemented scope |
|---|---|
| Interface | English, 한국어, 日本語, 繁體中文, Bahasa Indonesia; stored selection; localized labels, controls, messages, settings and exports |
| Participants | Add/edit/remove, search, bulk paste, CSV import, clear, fictional sample, language/gender totals, Unicode names, unique IDs even for identical names |
| Languages | EN, KR, JP, ZH, ID, VI, TH, FR, DE, ES, Other; custom categories and optional secondary language; independent of interface language |
| Event | Name/date/start time; 120 minutes, 30-minute rotations, 5 tables, capacity 4, 20 sample people; editable duration/interval/table count/capacity/optimization priority; auto round count, short final round |
| Rotation | Balanced sizes, hard assignment constraints, primary-language and gender balancing, repeat minimization, four priorities, uneven counts, empty tables, repeated-pair/conflict diagnostics; no false optimality guarantee |
| Display | Cream theme, table labels A…Z, AA…, rounded seats with language badges, male green/female pink/other neutral; responsive desktop/mobile and fullscreen presentation |
| Controls | Previous/next/select, all/current rounds, generate, future regeneration preserving current/completed prefix |
| Timer | Start, pause/resume/reset, previous/next active round, current/total remaining, next rotation, completion, optional notification tone, timestamp-based elapsed time |
| Sessions | Multiple named sessions, save/load/rename/delete, autosave, restore on refresh, complete JSON snapshot, no time-based deletion |
| Export | Individual/all PNG at up to 2x scale, JSON import/export, CSV participant import/export and assignments, current/all print and clipboard |
| Privacy | Browser-local data only; no accounts, external database, APIs or real participant records in repository; escaped user input and CSV formula protection |

## Acceptance evidence from local workspace

- Node: nine rotation scenarios and assertions for duration, capacity, duplicate-name IDs, locked prefix, Unicode CSV and escaping passed.
- Chromium: default 20/5/4 with zero repeated pairings, five locales, round navigation/presentation, future regeneration, custom categories, Unicode CRUD, imports, real PNG/JSON/CSV downloads, print content, session workflows, timestamp-based timer including shorter final round and mobile viewport passed with zero reported JS errors.
- Browser environment blocked normal URL navigation (including localhost). Offline rendering used the exact source with storage/clipboard doubles and a print-handler stub. Native-origin storage/clipboard and real print dialog remain to be verified on the deployed URL. Desktop 1440px and mobile 390px screenshots inspected; no horizontal overflow on mobile.
- Deployment/production reachability must be checked independently after commit; a commit alone is not proof of live publication.

Design choice: deterministic local application, no AI; no costly dependencies or external resources. Bounds: 250 participants, 100 tables and rounds, 10 MiB imports. The Korean reference screenshot was not present in the current request; use explicit cream/rounded-card/color specifications rather than inventing screenshot details.

## Live attendance extension (2026-12-15)

Implemented optional live mode with active/not arrived/temporarily away/left statuses, arrival/return events with timestamps, current/next/manual application, automatic future regeneration, historical encounter pairs, optional extra tables and waiting list, manual moves and current table locks, bounded current-round undo/redo, five localized interfaces, session/JSON compatibility and variable-table PNG output. Completed-round assignments and elapsed timer are retained. Existing fixed-roster functionality remains the default. Live mode does not rewind completed time; prior rounds remain available in the viewer. Current-round manual seating can be uneven; regenerated future rounds remain balanced. See README for capacity, history and export semantics.

Validation: Node legacy rotation tests and new dynamic roster tests; Chromium legacy regression plus live attendance test (20→21→22, fixed-capacity waitlist, current/completed round preservation, timer continuity, undo/redo, manual seating, table locking, five languages, real PNG/JSON downloads, simulated storage reload, pending safety and responsive viewport). Native-origin/deployment verification remains separate.
