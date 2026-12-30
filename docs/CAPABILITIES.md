# Capability catalog

Updated 2026-12-29. Evidence in [Verification](VERIFICATION.md) and [Experiment log](EXPERIMENT-LOG.md). Status applies only to the tested physical iPad and iPhone and existing development identity, not other devices or future software versions. The table below describes the original iPad results; the subsequent iPhone and cross-device matrix adds distinct outcomes. Use [Layout operations](LAYOUT-OPERATIONS.md) as the exact procedure and timing reference.

| Capability | Status | What was verified |
|---|---|---|
| Identify physical iPad and distinguish simulator | Verified | Device-target pin, pairing status, model, OS, developer services and Developer Mode checks. |
| USB connection | Verified | Owner-approved ordinary Apple trust/pairing and signed runner. |
| Wireless connection without USB cable | Verified | Same-network Finder Wi-Fi discovery, local network transport and active tunnel. Mac remains required. |
| App inventory | Verified | Installed-app names and bundle IDs via Xcode device tooling; excludes app contents. Includes some system components and runner, so counts are not counts of visible icons. |
| Home Screen screenshot | Verified | Physical device capture with SpringBoard foreground check, written only to private external state. |
| Identify folder icons | Verified | Accessibility name, icon type and app-count value; skip ambiguous matches. |
| Open and close an existing folder | Verified | Exact folder tap, verify title, return to Home Screen. |
| Read folder contents | Verified | Filtered SpringBoard accessibility tree with visible icons, folder title and page indicators. |
| Swipe between folder pages | Verified | Native swipe; before/after page indicators and title checked. Multi-page folder inventory completed. |
| Long press | Verified | Native context menus appeared for folder and app icons. |
| Rename a folder | Verified private pilot | Open native Rename action, validate old name field, enter replacement, verify new name and absence of old name on Home Screen; preserve before/after evidence outside repository. Not yet packaged as a general-purpose command. |
| Enter Home Screen edit mode | Verified | Exact native Edit Home Screen action exposed by a folder context menu. |
| Drag and reorder Home Screen icons | Verified private pilot | Native element-to-element press-and-drag with hold visibly moved an existing app to a different Home Screen grid position. Post-action readback confirmed the app remained on the root page. |
| Move a Home Screen app into an existing folder | Verified private pilot | Element-relative W3C touch actions: source center, press, 1-second hold, 400-ms move to destination center, 4.5-second hold, release. Source absent from root; app subsequently visible inside exact folder and confirmed by owner. Later trials verified 1,000, 500 and 200 ms holds from an adjacent position; nonadjacent approaches failed or displaced the folder. Generic wrapper and timing tests added; wrapper awaits a separate real-device regression. |
| Extract app from folder to Home Screen | Verified private pilot | Two element-relative leftward drags, reacquiring the source between moves; source folder count −1 and app visible at root. Offset is specific to tested geometry. |
| Move between existing folders | Verified private pilot | Two verified steps; later direct transfer also observed with count/membership verification. Direct drop can land in a different folder depending on geometry; do not assume target. |
| Create and rename folders | Verified private pilot | Four new folders created using two exact app origins; native element drag succeeded for separated icons. Automatic names can collide, so check count and members before renaming. |
| Move existing app to Dock | Verified private pilot | Native element-to-element drag to the Dock user icon list; verified Dock descendant and root absence. |
| Add installed app to Home Screen from App Library | Verified private pilot | Exact visible App Library app search/icon and native Add to Home Screen action, then root readback; no installation. |
| Extract from a multi-page folder | Verified private pilot | Page 2 verified in an 18-app folder; two targeted removals, source counts verified. |
| Move populated icons or folders between Home Screen pages | Not yet verified | Right-edge and native coordinate attempts did not produce a populated second page. |
| Inventory every Home Screen page and App Library | Partial | All selected visible folders on one page verified; full multi-home-page enumeration and App Library-only/offloaded-app distinctions remain to implement. |
| Return to Home Screen | Verified | Documented native Home button action used after reading and editing folders. |
| Compare phone and tablet layouts | Verified workflow, separate surfaces | iPhone Mirroring on Mac can expose visible Home Screen, Dock and folders; compare displayed labels with iPad inventory. App Store history mixes installed and older downloads, and the iPhone alphabetical installed list is not verified. iPhone Mirroring is not the direct bridge; native iPhone UI control was subsequently verified using a separate signed runner over USB. |
| Session teardown | Verified | End session, terminate only dedicated runner, confirm no host listeners remain. |
| Unattended access while locked; cross-network access; full native app automation | Not verified / not authorized | Do not bypass lock, authentication or permissions. No persistent public endpoint. |

## Operating workflow

1. Verify the intended physical device is paired, unlocked, awake, owner-approved and reachable; check current transport and device kind. No access to another device.
2. Choose exactly the requested task: status, inventory, screenshot, folder open/close or folder-page inventory. Keep a before snapshot for layout edits.
3. Inspect current UI and uniquely match the intended element. If an element is ambiguous or the expected context menu/field is absent, stop or use a verified alternative; never guess destructive menu choices.
4. Carry out the authorized gesture and re-read the UI. Check actual destination rather than treating a successful command as proof.
5. Close only the scoped test session, stop the dedicated runner, check local ports, and log the result without exposing identifiers or personal app data.

## Privacy boundary

No actual device IDs, owner identities, signing details, screenshots, installed-app names, personal layouts, account contents or secrets in publication candidates. The owner-only state contains exact private evidence. Public docs describe capability and scope, with generic examples only.

## Subsequent iPhone and cross-device results

| Capability | Status | Evidence |
|---|---|---|
| Separate iPhone registration/signing/runner | Verified on owner device | Explicit approval, distinct profile and bundle, no iPad configuration changes. |
| iPhone Home Screen view and folder gestures | Verified wired | Non-black screenshot, unique folder open/close, swipe to second page. |
| iPhone new folder, rename, transfer | Verified private pilot | Native create, W3C adjacent insertion and two-step extraction; eight exact members confirmed. |
| iPhone wireless discovery and signed runner launch | Verified | Enabled Finder Wi-Fi visibility; cable absent, wireless USBMux and CoreDevice localNetwork confirmed; dedicated signed runner launched. |
| iPhone wireless API session | Verified | Third fresh cable-free trial after owner confirmed UI Automation enabled: WDA HTTP ready, Appium session and active-app query both succeeded. |
| iPhone wireless UI capture/input | Verified for a bounded Home Screen test | Fresh cable-free session, CoreDevice localNetwork throughout, three non-black images, exact existing folder open/close, unchanged visible root icons and runner/ports cleared. Two earlier timeouts and one correctly rejected foreground recorded. |
| iPhone wireless layout edits and other gestures | Not yet tested | Previously verified over USB; basic wireless folder round trip is not proof of every edit wrapper. |
| iPhone device-side network isolation | Release blocker | Advertised LAN status endpoint returned HTTP 200 unauthenticated to the same Mac. Host listeners loopback only; other clients/endpoints not tested. Private trusted network, short sessions, no permanent runner. |
| Safari web shortcut recreation on iPad | Verified private pilot | Full Add form URL/title and new icon verified; web-app option retained; seven selected items grouped including one reused shortcut. |
| Private-site authentication | Owner handoff required | A redirect to an identity provider was rejected as a shortcut destination. No credentials accessed or login shortcut created. |
| Cross-device desired-state sync | Proposed | Manual scoped workflow verified, generic orchestration not implemented. |
| Voice-origin ChatGPT Dots app launch | Verified private pilot | Normal voice call → bounded Mac-side task → installed media app opened on wireless iPhone; foreground readback and owner confirmation, no playback changes, app left open and test runner stopped. Initiating call device not established. |
| Direct Apple developer-tool app-launch fast path | Verified private pilot | Second spoken request launched installed media app; command success and PID, 0.779 s native launch, 4.988 s full helper; separate follow-on WDA readback confirmed foreground. No WDA or listeners for launch. Voice-to-action total unmeasured; helper not packaged. |
| Voice-origin in-app navigation | Verified private pilot | Follow-on spoken request; separate bounded wireless WDA session verified foreground and uniquely tapped collection shortcut, then actual destination title and collection controls. No playback or library changes, page left open, runner/listeners cleared. |
| One-session streamlined UI navigation | Verified private pilot (one route) | Initial wrong-foreground guard stopped; another attempt failed destination verification and owner confirmed not there. Corrected stable target reads, post-tap wait and narrow fallback led to actual navigation title plus Back/Add controls, successful cleanup. Mac-side 24.732 s (not voice latency); no raw collection content retained. Not universal or packaged. |
| Reusable UI planner and confirmed shortcut cache | Proposed | App-independent observe/classify/unique action/verify/cleanup workflow with live revalidation of owner-confirmed frequently repeated shortcuts. Not manual templates for every app. |
| Reusable three-device voice orchestration | Proposed | A private task-specific proof is not a packaged automatic adapter. Requires exact device/task authorization, available Mac, unlocked awake targets, verified result and safe blocked cases. No lock-screen voice activation or always-available access. |
