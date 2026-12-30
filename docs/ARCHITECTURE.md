# Architecture and boundaries

```mermaid
flowchart LR
    Owner[Owner explicitly authorizes task] --> Host[Mac: scoped bridge command]
    Host --> Gate[Check selected pinned device and connection]
    Gate --> Xcode[Xcode CoreDevice: status and inventory]
    Gate --> Appium[Appium loopback server]
    Appium --> Forward[WDA host loopback forwarding]
    Forward --> Runner[Dedicated signed runner on iPad or iPhone]
    Runner --> Screen[Home Screen UI and allowed actions]
    Xcode --> State[Owner-only external local state]
    Screen --> State
    Host --> Cleanup[End session and verify stop]
```

## Components

- **Device discovery:** CoreDevice via `xcrun devicectl`. Target identity pinned privately; exact physical device matching, rejects simulators, ambiguous devices and unrecognized transports. Paired device state and Developer Mode are checked before accessing it.
- **Inventory:** app names and bundle identifiers only, saved outside the repository. No container discovery or file copying.
- **Controller:** project-local Appium/XCUITest. Start in-process for an approved test call, bind the host API to `127.0.0.1`, forward a dedicated local port through the authenticated device connection. No arbitrary remote HTTP interface is offered by this project.
- **Screen/input:** WDA test runner signed with the owner's legitimate development identity. Demonstrated tasks include Home Screen capture, precisely selected folder open/close, folder-page swipes, folder rename, native icon repositioning, element-relative insertion into a folder and extraction to the root page. Two-stage folder-to-folder transfer is verified. The W3C action sequence uses current element origins rather than absolute screenshot coordinates; the host checks actual location and folder count after each gesture. Validate SpringBoard and an exact accessibility identifier before action. Do not auto-accept/dismiss alerts; do not reset apps or system state. The assistant is not a privileged mobile OS app. The tested iPad and iPhone use distinct external configurations, pins, signed runners and local state.
- **Artifacts:** private state contains the device pin, signed build, logs, screenshots and app inventory. Config is external and owner-only. The repository contains only generic source, tests, docs and placeholders.
- **Cleanup:** delete session, terminate the local server and match the unique dedicated runner to its installed path before stopping. Verify the process and both host ports are no longer active. If cleanup is uncertain, stop and investigate.

## Known limitations

Basic wireless control is proven on the tested physical iPad and iPhone on a trusted private local network. It does not establish access across different networks, stable behavior after reboots, unattended unlock, arbitrary app manipulation or wireless completeness for every previously wired gesture. A direct same-Mac unauthenticated iPhone runner LAN status response was verified; host loopback alone is not device-side isolation. No assumptions about other clients or endpoints. Device-side isolation/authentication must be tested before public release. Remote XPC may require privileged tunnels in some configurations; none was required or installed here. No persistent public or LAN API is proposed. App sandboxing, credentials, biometrics and owner permissions remain intact.

## Current code vs. actual test

Most of the extracted code follows the proven pilot. The extraction changed paths, made bundle ID/folder label configurable, restricted state storage, and sanitized command output. Unit tests and syntax checks validate the extraction; live regression with the existing signed physical-device runner also passed. Fresh-owner provisioning and independent live regression of the generalized edit wrappers remain unverified. The first-provisioning workflow is currently documented rather than a fully generalized setup command.

The iPhone extension uses an explicit distinct device-type configuration and external pin. The legacy iPad-only function rejects iPhone config. The default iPad setup stays unchanged; iPhone wired control is verified; cable-free wireless discovery, dedicated signed runner launch, Appium/WDA API session and actual non-black Home Screen capture plus reversible folder open/close are verified (see [iPhone bridge](IPHONE-BRIDGE.md)).

## Proposed three-device and voice orchestration (not packaged)

The Mac is the control host; iPad and iPhone are separate owner-approved targets. A future natural-language intent router could classify read-only inventory, reversible layout edits, authorized Safari shortcuts, or task-specific app operations; select a device; check connection, display, capability and authorization; preview meaningful changes; perform one bounded operation; verify its result; log and clean up. Maintain a private approved device registry and desired-state layout manifest rather than a blind synchronization service. Use supported application interfaces and sharing/transfer workflows for files, not app-private container extraction. An always-available Mac host and remote orchestration are future architecture decisions, not demonstrated independent mobile access or a public endpoint.

### Natural-language interface

A first live ChatGPT Dots voice-origin request already demonstrated assistant-mediated dispatch of a bounded Mac-side command to open a specific installed media app on the wireless iPhone. Exact foreground readback and independent owner visual confirmation established the result; the test runner and listeners were stopped, while the app remained open. This was a task-specific assisted workflow, not a packaged automatic voice adapter. A future reusable interface could serve as the owner's single entry point and send narrowly scoped requests to a trusted Mac-side adapter (not directly to raw WDA/Appium APIs). The adapter would resolve an approved device and action, recheck capabilities and connectivity, require task-specific authorization, run the appropriate bounded command, verify the effect, and return a compact status. Voice may make requesting actions hands-free, but does not establish any direct voice-to-device transport by itself. The owner still completes secure prompts and keeps the target available and unlocked. A generic device registry, reusable voice/intent command dispatch, authentication of any future control channel and recovery remain unimplemented and require their own tests. The intended UI planner is app-independent: observe permitted foreground/state, classify the destination versus shortcut, locate a unique allowed action, perform one bounded action, verify the result using independent destination evidence, and clean up. An owner-confirmed shortcut cache may accelerate frequently repeated tasks, but must revalidate actual foreground and element identity; no blanket per-app hardcoding or blind replay. A private one-session navigation helper demonstrates the proposed pattern with parallel preflight, narrow predicates, two consistent actionable-target observations, exact foreground, and fresh targeted post-tap verification. When a narrow predicate missed actual navigation, a bounded source fallback checked only destination evidence; no raw collection content retained. Syntax and six synthetic cases passed, and a corrected single live route reached the real collection after initial failed attempts. This is proof of the pattern in one route, not broad app compatibility, and the helper is outside the staged tree. A private candidate helper now combines exact pinned target, installed-app allowlist and awake/unlocked/no-Mirroring checks via three parallel read-only Apple developer queries, then proposes Apple's supported `devicectl device process launch --activate` operation. It needs no WDA, process termination or sudo. Dry-run preflight and synthetic validation passed, followed by a second normal voice call using the actual launch path: command success and process ID, 0.779 s launch and 4.988 s helper. A separate bounded wireless WDA navigation independently verified the exact foreground app and the destination collection page. No WDA or listener used for the launch itself. Equivalent app-level behavior is established for this task only; the helper is not in the staged repository and still requires portability, repeated acceptance and blocked-case tests before adoption.

```mermaid
flowchart TD
    Voice["ChatGPT Dot: voice or text (proposed)"] --> Intent["Intent + approved scope"]
    Intent --> Router["Private device/action router (proposed)"]
    Router --> Mac["Mac: verified local bridge commands"]
    Mac --> Pad["Pinned iPad"]
    Mac --> Phone["Pinned iPhone"]
    Mac --> Reply["Verified outcome or explicit blocker"]
    Reply --> Voice
```
