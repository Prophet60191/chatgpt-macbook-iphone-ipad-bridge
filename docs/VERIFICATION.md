# Verification and acceptance

## Original physical pilot (2026-12-29)

| Check | Result | Evidence (redacted summary) |
|---|---|---|
| Local server / versions | PASS | Appium `/status`, pinned versions, loopback host binding; stopped. |
| Physical identity | PASS | Real device details and earlier simulated device distinguished; pairing and Developer Mode verified. |
| Wired app inventory | PASS | 107 app names and bundle IDs, no app containers. |
| Signed runner and profile | PASS | Unique bundle, actual target included in profile; validity approximately one year. |
| Wired Home Screen | PASS | SpringBoard foreground plus visually inspected 2732×2048 PNG. |
| Wired folder interaction | PASS | Exact accessibility match, open and return; screenshots verify unchanged layout. |
| Host listener isolation | PASS | Both Appium host and WDA forward listened only on 127.0.0.1 while running. |
| Wireless app inventory | PASS | USB absent, localNetwork, all 107 original apps plus runner. |
| Wireless screen and input | PASS | Discovery after Finder setting, before/open/after captures proved input and return without cable. |
| Session termination | PASS WITH NOTE | Host ports absent and dedicated runner process zero independently verified; process listing on Wi-Fi briefly stale. |
| Device-side network isolation | NOT TESTED | Host loopback observation alone cannot establish direct LAN reachability of WDA. |
| Reboot/lock/reconnect/other networks | NOT TESTED | Do not claim persistence or unattended capability. |
| Drag/drop and actual layout editing | NOT TESTED | A tap and return are not proof of reorder behavior. |
| Fresh installation of extracted project | PARTIAL | Existing signed runner: real-device Wi-Fi regression passed. New-owner provisioning and fresh setup still pending. |

## Future repeatable acceptance runs

1. Log date, version, transport, test case, owner authorization and result; use synthetic/anonymous identifiers. Store raw evidence externally.
2. Verify exact physical target, connection, unlocked Home Screen, and no existing project runner or occupied host ports. No other tools/apps accepted automatically.
3. Verify one read-only screenshot; verify input only for a specified harmless control. For layout tests, record starting layout privately and demonstrate reversible change/restore first.
4. Confirm host listeners loopback-only during use. Test reachability of the device-side test runner from the local network in a controlled authorized environment; no probing unrelated devices. Reject permanent exposure; if isolation is not established, limit to trusted local temporary use or redesign before any public release.
5. End session; check host ports and exact runner process. If any residual process cannot be verified stopped, mark check incomplete and prevent subsequent sessions. Test failure, interruption, lock and disconnect paths deliberately.
6. Redact names, IDs, screenshots, profile specifics and app labels from public verification notes. Review the public candidate tree before commit and before push.

## Extracted project follow-on

- Wireless status and 108-item inventory repeated from the extracted project with the pinned actual device; PASS.
- Scoped folder inventory from extracted project: exact known folders, skipped ambiguous icons without touching, corrected selection, verified title and page indicator for pagination, and returned Home after each. All selected visible folders, including a multi-page folder, no editing during inventory. PASS for observed one Home Screen; not a general multi-home-page mapper or hidden-app enumeration.
- Verified dedicated runner cleanup on both inventory sessions; no host listener retained.

- **Existing folder rename (one device): PASS.** Exact original folder, native Rename menu and existing name field verified; new name confirmed on Home Screen; dedicated runner stopped and host listeners absent. This is a private owner-authorized pilot, not yet a general rename API.

- **Home Screen edit mode and native icon repositioning: PASS (one device).** Native element-to-element drag moved an icon to another grid position; folder insertion **NOT VERIFIED**, because the root icon remained. No claims of creating/moving between folders, or drag reliability on other devices.

- **Root app → existing folder: PASS (one device, owner also visually confirmed).** Previous native holds and absolute-coordinate touch drags either reordered the icon or failed to insert it. The successful W3C sequence targeted the two verified accessibility elements directly, held the app for 1,000 ms, moved over 400 ms, held the destination for 4,500 ms, and released. Exact source absent from root; exact app found inside the opened destination, with private screenshot. Dedicated runner stopped and host ports absent. Reusable wrapper has exact gesture and input-validation unit tests; independent hardware regression of the extracted wrapper is not yet performed.


## Extended folder transfer and timing trials

- **Folder → root: PASS.** Exact source folder in edit mode, source app verified, two bounded element-relative leftward drags with fresh source identity after internal reorder. Source folder retained with count −1; app visible on root. Repeated on both source and destination in round-trip tests.
- **Folder → different existing folder via root: PASS.** Source count 10→9; target count 6→7; verified exact app inside target. No single-gesture cross-folder claim.
- **Shorter holds: PASS for 1,000, 500 and 200 ms from adjacent positions.** Nonadjacent attempts at the same durations either displaced the target or did not insert. This supports a directional/geometry effect; minimum reliable hold across devices remains unknown. Full trial table and exact gesture in [Layout operations](LAYOUT-OPERATIONS.md).
- **Final state:** app correctly in intended destination folder; source retained; no app installed or deleted. Dedicated runner terminated and both host listeners absent. User's original Home Screen inventory remains preserved externally.
- **Generalized wrapper tests:** timing and extraction plan/offset validation passed. Wrapper independent live regression and alternative layout directions remain pending.


## Later practical layout regression
- **New folder creation and rename: PASS**, four distinct folders. Adjacent W3C gesture at 4,500 ms and native element-to-element drag both worked, some attempts only reordered/navigated and were stopped. Two automatic duplicate names safely disambiguated using exact app count and both members before rename; existing original folder retained.
- **Direct cross-folder drop: observed PASS** on one intended app with exact destination verification; unintended drops also observed and corrected through verified intermediate positions. Not a general geometry algorithm.
- **Dock: PASS** using native element-to-element drag to exact visible Dock user icon list. Root absence and Dock descendant confirmed.
- **Existing App Library app to Home Screen: PASS twice.** Exact visible search result and native Add to Home Screen action; both root placements verified and grouped.
- **Multi-page source extraction: PASS** from page 2 of an 18-app folder; source ultimately reduced to 16 and both apps verified in new folder.
- **Home Screen page transfer: NOT VERIFIED.** Edge and coordinate attempts left intended folder on page 1; normal Home Screen remained one populated page.
- **Inventory preservation: PASS.** Same 108 device inventory entries before and after; zero added or removed. No downloads, deletions or app content access. Last dedicated runner stopped, both host listeners absent. Personal before/after layouts external only.

## Later iPhone and iPad cross-device verification

- **iPhone wired control: PASS.** Distinct owner-approved signed runner, one unlocked awake physical display, real non-black captures, folder open/close, root page swipe, create and rename folder, insertion and extraction verified. Mirroring activity and an off display caused failures; wireless discovery did not establish Appium UI forwarding.
- **iPhone folder alignment: PASS for eight selected owner-approved shortcuts.** Exact member identities, source and destination counts read back after changes. A disconnect during a drop was reconciled in a new session without blindly repeating it. Only the dedicated runner was added to installed inventory; zero removed.
- **iPad cross-device shortcuts: PASS for seven selected items.** Six new Safari Home Screen shortcuts plus one reused existing shortcut; exact creation-form URLs, titles and membership verified. Original native inventory remains 108. One private app redirects to sign-in; stopped before Add. Normal sign-in will be completed by owner.
- **Original voice acceptance gate:** at this point the proposed voice interface had not been tested. Subsequent live voice-origin app-launch proof is recorded below; repeatable packaged orchestration and safe blocked cases remain open.
- **Release gates: OPEN.** Eight unit tests and candidate text-tree scans passed; no license or initial commit/remote, clean-room install and public manual/privacy/security review pending. Private live pilots are not proof that generic wrappers handle all layouts.

- **iPhone wireless follow-up: BLOCKED, no hardware UI test.** CoreDevice localNetwork discovery succeeded; Finder and Appium wireless USBMux did not list the device. A brief USB reconnection is needed to inspect normal Wi-Fi visibility and repeat the cable-free acceptance checklist. No runner/listener remained.
- **Rename regression: PASS for local code checks.** One physical project directory retained, external local former-path compatibility link resolves to it; installed XCUITest driver listed successfully, eight tests and 24-file publication-candidate path and secret-pattern scan passed. New wireless UI session not part of this check.

- **iPhone Finder Wi-Fi setup and cable-free transport: PASS.** Initially unchecked Finder Wi-Fi visibility option enabled and Applied, no automatic sync; cable absent from wired USBMux, intended iPhone present on wireless USBMux and CoreDevice localNetwork; live unlocked primary display.
- **iPhone wireless signed runner launch: PASS; UI automation startup: BLOCKED.** Existing dedicated signed runner launched on the cable-free path. XCTest reported timeout enabling automation mode (code 1000; Xcode exit 65). No screenshot or touch was attempted/completed, so wireless screen/input acceptance is open. Dedicated runner and host listeners cleared. Owner checks normal Developer UI Automation option before retry; cause not yet established.

- **Fresh iPhone wireless API session: PASS; UI screen/input: NOT TESTED.** Third cable-free trial after owner confirmed UI Automation enabled: WDA HTTP ready, Appium session 200, active-app query 200. Exact foreground guard rejected non-SpringBoard foreground and stopped before capturing or input. Runner/ports cleared. Require actual Home Screen read and reversible input in new authorized session.

- **Fresh cable-free iPhone screen/input: PASS (basic folder test).** Wired connection absent; exact pinned device CoreDevice localNetwork throughout; fresh WDA/Appium session; three non-black 1290 × 2796 captures before/open/after; exact harmless existing folder opened and closed; final visible root icons identical to initial; exit 0, runner stopped and host ports cleared. Full wireless layout-edit regression not attempted. Earlier automation-mode timeouts and owner confirmation of UI Automation are historical; no causation established.
- **Host listener isolation: PASS; device-side isolation: RELEASE BLOCKER.** Host Appium/forward listeners loopback. One direct same-Mac unauthenticated GET to the runner-advertised LAN status endpoint returned HTTP 200. Other clients/endpoints untested. Short owner-present sessions on private trusted Wi-Fi only, no public/guest/shared network, no persistent runner. Require isolation/authentication verification before broader release.

- **Voice-origin wireless iPhone app launch: PASS (task-specific pilot).** During a normal ChatGPT Dots call, the owner spoke a request to open an installed media app. The Mac dispatched the command; exact foreground app verified via active-app readback and independently visually confirmed by the owner after the call. App remained open, no playback changes, dedicated runner count zero and host ports cleared. No initiating-call device was established. Screenshot API returned successfully but pixel-analysis subprocess stalled, so no independent non-black screenshot acceptance for this task; earlier neutral wireless folder captures passed. This is not lock-screen or unattended voice activation or a packaged voice adapter.
- **Latency measurement: partial.** Appium startup 7.653 s; activation 1.176 s; foreground readback 0.138 s; screenshot API 1.354 s. Owner perceived roughly one minute end-to-end, not a measured total. Dispatch, preflight, feedback and cleanup overhead remain to profile. Direct supported launch path not trialed or proven faster.

- **Direct Apple developer-tool launch candidate: DRY-RUN PASS; actual launch NOT TESTED.** Private helper requires the exact pinned iPhone, exact installed-app allowlist and awake, unlocked primary display with no Mirroring. Three parallel read-only preflights measured 2.25, 1.57 and 1.44 seconds; the fourth refused when display preflight failed. Eleven synthetic positive/negative guard tests passed. The supported `devicectl device process launch --activate` path needs no WDA, termination or sudo. It has not been executed for an actual launch, foreground readback and end-to-end voice benchmark remain open, and the private helper is excluded from the staged repository.

- **Second voice-origin fast-path app launch: PASS (private pilot).** During a normal Dots voice call, Apple `devicectl device process launch --activate` returned success and PID for the exact installed media app. Native launch 0.779 s; complete local helper 4.988 s (roughly 3 s exact identity, 1.209 s preflight). No WDA or host listeners used for this launch. A later separate bounded wireless WDA session independently confirmed the foreground app. Owner-perceived second total voice latency not measured or reported. Private helper remains outside staged tree; no universal or portable performance claim.
- **Follow-on voice-origin app navigation: PASS.** Separate spoken request, exact foreground app verified in bounded WDA session, unique collection shortcut tapped, actual navigation-bar title and collection-level controls verified. Shortcut label alone did not count as destination proof. No playback/library changes; page left open, runner/ports cleared. Scope: one specific UI navigation path, not arbitrary in-app control. No collection content or account information retained publicly.

- **In-app navigation performance profiling: measured components.** The first and second WDA sessions initialized in 7.800 and 8.928 s. Summed server requests were 9.809 and 20.018 s, including full-source reads of 2.468 and 5.967 s respectively (total ~29.8 s server requests; not additive to those contained stages). Attempts were 50.5 s apart. These measurements exclude orchestration/preflight/cleanup; no total voice latency claim.
- **Single-session streamlined navigation candidate: SYNTHETIC PASS; live UI NOT TESTED.** Private helper uses parallel read-only preflight, exact foreground, narrow destination/shortcut checks, unique authorized tap and guarded fallback, real destination verification, cleanup. Six synthetic scenarios and syntax passed; no real action yet. No full collection list, screenshot or persistent session. The helper is outside the staged tree and demonstrates a future generic pattern rather than reusable app-specific templates for every installed app.

- **Streamlined single-session live navigation: PASS after corrective iteration.** First trial stopped because expected app was not foreground; second authorized attempt activated app and tapped exact tile but failed destination verification, and owner visually confirmed the destination had not been reached. Owner suggested premature action timing, not a proven cause. Improved helper required two consistent reads of the actionable target and exact foreground, waited after tap, then performed a bounded fresh UI source fallback only when a narrow predicate missed the actual navigation. No blind retry or raw collection content retained.
- **Successful corrected route and timing:** one fresh session; destination verified by navigation-bar title plus Back and Add controls; 2.239 s preflight, 6.903 s session setup, 15.590 s navigation including waits/fallback, 24.732 s total Mac-side; exit 0, dedicated runner stopped. The previous 29.8 s summed server-request measurement is a different scope; no quantified total speedup or end-to-end voice latency claim. One specific route only, no assertion of arbitrary app coverage or portable packaged fast path. Further demonstrations paused at owner's direction.

- **Owner observation:** the corrected attempt worked visually, with residual perceived delay. The owner observed an apparent early tap before app loading finished on the failed attempt; root cause and total voice latency remain unverified. No further live-device test performed during publication preparation.

## Device-free clean-room reproducibility follow-up

Extracted the exact 0.1.0-rc1 source archive into a disposable project path with spaces and isolated HOME. Reviewed the three lockfile lifecycle scripts and their local build/prebuilt paths. Normal `npm ci --offline` with lifecycle scripts using the existing cached dependencies succeeded on the same Mac; installed driver list/import and all original tests/scan passed. Relocated the disposable checkout, verified local driver listing and regenerated the project-local extensions cache; fully mocked status still worked. No real device action, signing, connection or settings change.

The synthetic CLI tests use mock Apple tools: configuration mode/placeholders and state, exact wired pin/ambiguity/type, first wireless refusal, no overwrite, exact identity readback, sanitized private inventory, Developer Mode/disconnected states and locked/dark iPhone refusals. This expands the unit suite without claiming hardware acceptance. Current owner-only first-device Apple trust, registration/signing, hardware UI tests, and fail-closed recovery are still unverified for an independent machine and device. A separate synthetic experiment showed the original primary-display guard did not by itself exclude every multiple-display configuration; do not infer Mirroring state from an awake primary display alone.

## Device-side isolation follow-up

- **Stopped-state checks: PASS for observed exact endpoints.** Both dedicated runner counts zero and host listener absence verified. Direct status requests to the exact mapped paired local device endpoints were refused while stopped. No port/device sweep. This does not establish active-session isolation.
- **Binding source review: candidate only.** Installed Appium XCUITest 13.17.2 / WDA 17.7.4 source propagates `wdaBindingIP` through `USE_IP` to HTTP/MJPEG listener setup; official documentation describes the capability as simulator-only. Physical device loopback behavior not yet verified; active test requires a separately approved available device. Prior unauthenticated active iPhone LAN status response stands, with default WDA lacking an established authentication/TLS boundary. Release blocker remains open.
- **Preflight/recovery limitations:** original iPad awake/unlocked is owner-confirmed; original iPhone primary-display guard does not alone exclude multiple displays (synthetic observation); crash/lock/disconnect cleanup still needs fail-closed validation. No active device session or setting change during this check.

Clean-room packaging found a synthetic test harness portability issue: an extensionless mock executable could inherit an enclosing Node project's ES-module setting when TMPDIR was below that project. Explicitly declaring the fixture executable's CommonJS scope corrected the harness without changing device behavior. The corrected test suite was rerun from the exact candidate archive.

- **Private acceptance preparation: synthetic/host PASS.** Fifteen synthetic scope/refusal cases and isolated ephemeral host-child SIGTERM/port-close check passed. No physical-device active isolation or interruption acceptance implied. No portable stale-runner-zero check yet; ordinary `finally` and `newCommandTimeout` are not sufficient evidence for SIGKILL, disconnect or crash cleanup. Proposed device-scoped dirty lease and exact fail-closed recheck are future gates; no private helper packaged.
