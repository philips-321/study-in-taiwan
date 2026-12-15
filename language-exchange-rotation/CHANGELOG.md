# Changelog

## 2026-12-15 — Initial release

- Added standalone five-language application, balanced rotation generator, timer, local sessions, participant management, imports and exports.
- Added independent Node assertions and Chromium browser smoke suite, and documented offline/native-origin verification distinction.
- No modifications outside the target application directory in the website repository.

## 2026-12-15 — Live attendance extension

- Added optional live event mode, dynamic attendance, variable table counts, capacity warning/waitlist, historical encounter pairs, manual seating, table locks and round-local undo/redo.
- Preserved current/completed seating and timestamp-based timer across attendance changes; old fixed-roster sessions remain compatible. Added five-language controls, variable-table PNG and session metadata.
- Added Node and Chromium live regression suites; existing tests retained. No changes to hosting or unrelated pages.

## 2026-12-15 — Live UI translation cache fix

- Versioned the URLs of local JavaScript and CSS assets to prevent a new page from loading old cached translations.
- Preserve readable HTML labels if a translation key is missing; strengthen five-language browser assertions to reject raw keys.
