# Chatgpt - Macbook-iPhone-iPad Bridge

**One assistant, three devices, one connected workflow.**

A local-first research prototype connecting a MacBook to an owner's physical iPhone and iPad. The goal is to make ChatGPT a natural-language interface for working across those devices: inspect a layout, find a shortcut, organize apps, check a result and eventually coordinate device-specific work from a single conversation — including hands-free requests using ChatGPT Dots in voice mode.

This is a standalone experiment, not an official OpenAI or Apple integration. It uses Apple's normal Xcode pairing and development signing plus Appium's XCUITest driver, rather than jailbreaking, device supervision, a lock-screen bypass or a public remote-control API.

> **Experimental research pre-release (v0.1.0), not production-safe.** Real-device operation is demonstrated for the tested iPad and iPhone. Some gestures have been proven in owner-specific private pilots but are not yet portable public commands. Spoken ChatGPT Dots requests have successfully driven verified wireless iPhone app launch and in-app navigation; the reusable, autonomous voice-driven orchestration layer is still a proposed next phase, not a packaged repository feature.
>
> **Security limitation:** an active iPhone WebDriverAgent status endpoint was observed reachable without authentication on the local network. Host loopback does not isolate the device-side service. Only use short, owner-present sessions on a private trusted network; never public, guest or shared Wi-Fi. Active isolation and crash/disconnect recovery are not verified. Read [SECURITY.md](SECURITY.md) before device use.

## What the bridge can do today

| Capability | iPad | iPhone |
|---|---|---|
| Identify and pin the approved physical device | Verified | Verified |
| Installed-app inventory (names and bundle identifiers only) | Verified | Verified |
| Direct USB connection | Verified | Verified |
| Direct same-network wireless UI control | Verified without USB | Verified without USB: Home Screen capture and reversible folder open/close |
| Home Screen screenshots and visible icons | Verified | Verified over USB and local Wi-Fi |
| Open/close folders and read visible contents | Verified | Open/close verified over USB and local Wi-Fi |
| Swipe visible pages | Multi-page folder swipes verified | Home Screen page swipe verified over USB; wireless swipes not yet tested |
| Create and rename folders, move apps and shortcuts | Verified private pilot | Verified private pilot over USB |
| Place an existing app in the Dock / resurface it from App Library | Verified private pilot | Not yet demonstrated |
| Add Safari Home Screen web shortcuts | Verified private pilot | Existing shortcuts moved and inspected; creating new ones not yet demonstrated |
| Match selected personal web shortcuts across devices | Seven of eight matched on iPad | Eight collected on iPhone |

The eighth matching shortcut requires the owner's normal sign-in on the iPad; the bridge rejected the authentication page instead of installing it as a shortcut. Installed-app inventory is not the same as visible Home Screen placement. All observations apply to the tested hardware and software versions, not every configuration.

See the [capability catalog](docs/CAPABILITIES.md) and [verification matrix](docs/VERIFICATION.md) for evidence and remaining limits.

## How it works

```mermaid
flowchart LR
    Owner["Owner authorizes a bounded task"] --> Mac["MacBook: control host"]
    Mac --> Guard["Select and verify pinned device"]
    Guard --> Tooling["Xcode + local Appium/XCUITest"]
    Tooling --> Pad["iPad: USB or local Wi-Fi"]
    Tooling --> Phone["iPhone: USB or local Wi-Fi"]
    Tooling --> Check["Read back result, stop runner"]
```

1. The Mac verifies the exact paired, owner-approved physical device, its connection, display state and Developer Mode.
2. It starts a short-lived, separately signed WebDriverAgent test session through the local tooling.
3. The bridge inspects the permitted UI, selects the exact visible target, performs the bounded task and verifies the actual resulting state.
4. Private proof stays outside the repository. The session ends, the dedicated runner is stopped, and host listeners are checked.

For the iPhone, enabling normal Finder Wi-Fi visibility resolved discovery. After two XCTest startup timeouts and one correctly rejected unexpected foreground, a fresh cable-free session passed the full basic Home Screen test: three non-black screenshots, one exact existing folder opened and closed, and unchanged visible root icon inventory. The dedicated runner was stopped. This proves cable-free basic read/input, not wireless regression of every previously wired edit operation.

The Mac is required and must be available. The selected mobile device must be awake and unlocked. iPhone Mirroring is a separate Apple feature; the direct bridge is not built on it. First-time pairing, trust and development signing use USB and normal on-device owner approval; proven cable-free use is a later same-network session with an already trusted device. Local Wi-Fi is not remote-from-anywhere access. No claim is made that locked devices, cross-network connections, or a Mac that is offline can be controlled.

## Voice control: two live proofs

In a normal ChatGPT Dots voice call, the owner asked the assistant to open an installed media app on the wirelessly connected iPhone. The assistant dispatched a bounded Mac-side command, verified the exact app became foreground, and the owner independently confirmed the app was open after the call. Playback was not changed; the app was left open and the dedicated test runner and host listeners were stopped. This proves a voice-origin request can lead to a verified device action. It does not prove automatic wake-word or lock-screen activation, direct voice transport, arbitrary application control, or continuous unattended access.

The owner estimated roughly one minute for the whole interaction. Measured stages were 7.653 s for Appium session startup, 1.176 s for app activation, 0.138 s for foreground readback and 1.354 s for the screenshot API response (pixel-level verification stalled, so this action has no independently verified non-black image). These narrow stages are not total elapsed time; assistant dispatch, preflight, return and cleanup add overhead.

A private, bounded direct Apple developer-tool launch helper was developed as an optimization: three real read-only preflights took 2.25, 1.57 and 1.44 s; a fourth correctly refused when the display check failed. Eleven synthetic guard checks passed.

A second normal voice call then successfully used this native launch path. Apple’s direct process launch/activate command returned success and a PID in 0.779 s; the full local helper took 4.988 s, including roughly 3 s for exact device identity and 1.209 s of preflight. No WDA or host listener was used for launch. A follow-on spoken request, in a separate bounded wireless WDA session, independently verified the app foreground and navigated through the real UI to the requested collection, confirming the actual page title and collection controls rather than just a shortcut label. No playback or library changes; page left open, test runner and listeners cleared. The 4.988 s measurement is the local helper duration, not voice-to-action or full call latency.

In-app navigation remained slower: two WDA attempts consumed about 29.8 s in summed server requests alone (including startup, source reads and interactions), before orchestration and cleanup. A corrected private one-session helper then verified the requested destination in 24.732 s of Mac-side work (2.239 s preflight, 6.903 s fresh session, 15.590 s navigation including necessary waits and a narrow fallback). Earlier attempts stopped on wrong foreground or failed the destination check; the owner observed that one tap appeared to run before the app finished loading, but that cause was not independently established. Two consistent actionable-target reads and targeted post-action verification corrected the workflow. The owner visually confirmed the corrected attempt worked well and still perceived some delay; the total voice latency and its causal breakdown have not been measured. This is one successful observed route, not a universal speedup or total voice latency measurement. The private helpers are not packaged here.

## Where this could go

**Vision: use ChatGPT Dots as the voice interface.** Speak a request such as:

- “Find the research shortcut on my iPhone and put its matching shortcut in the iPad's work folder.”
- “Compare the apps and folders on my two mobile devices, then show me what differs.”
- “Prepare the meeting materials on my Mac and open the relevant document on my iPad.”

A future integration could route those intents to the right device, check authorization and capabilities, act through supported interfaces, and verify the outcome before responding in plain language. Read-only tasks can be simple; meaningful changes should have clearly scoped approval, and sign-in, biometric, payment and device-security prompts remain with the owner. Hands-free conversation is the ambition, not a promise of unrestricted device control or unattended execution.

The next voice milestones are a repeatable bounded voice-to-folder round trip, a safe blocked case, and independent testing of each target across the three-device workflow. The app-launch proofs did not establish the initiating device. Starting voice mode or unlocking a device still uses normal owner interaction.

The broader design direction is **not a manually coded playbook for every app**. A reusable UI adapter would observe the current permitted UI, classify whether the requested destination is already open or is only a shortcut, select a unique authorized action, verify the actual result, then clean up. Frequently reused owner-confirmed shortcuts can accelerate known actions, but should never bypass live target/foreground checks or substitute for proof. A private streamlined navigation helper is a proof-of-pattern implementation: syntax and six synthetic scenarios passed; after real failures and corrective checks, a single live UI destination was successfully verified. It is not universal app coverage or a publicly packaged planner.

Other possibilities include a private device registry, reproducible layout plans, cross-device web-app access, targeted mobile UI testing, and a more robust local host for repeated tasks. Matching layouts is not the same as syncing personal data or credentials. These ideas are on the [roadmap](docs/ROADMAP.md); they must be implemented and verified individually.

## Start here

| File | Purpose |
|---|---|
| [Setup](docs/SETUP.md) | Prerequisites, private configuration, signing, first test, Wi-Fi and cleanup. |
| [iPhone bridge](docs/IPHONE-BRIDGE.md) | Separate iPhone setup, wired tests, wireless diagnosis and shortcut workflow. |
| [Layout operations](docs/LAYOUT-OPERATIONS.md) | Reproduce tested gestures, timings, directional behavior and readback checks. |
| [Architecture](docs/ARCHITECTURE.md) | Components, boundaries and proposed three-device/voice orchestration. |
| [Verification](docs/VERIFICATION.md) | Physical-device test results, acceptance criteria and release gates. |
| [Capability catalog](docs/CAPABILITIES.md) | Supported observations, private-pilot evidence and limitations. |
| [Security and privacy](SECURITY.md) | Owner authorization, network isolation, private state, cleanup and exclusions. |
| [Roadmap](docs/ROADMAP.md) | Remaining experiments, wireless milestones and packaging gates. |
| [Experiment log](docs/EXPERIMENT-LOG.md) / [Changelog](CHANGELOG.md) | Chronological trials and changes. |
| [Sources](docs/SOURCES.md) / [Project instructions](AGENTS.md) | Upstream documentation and contributor/agent safeguards. |

To check the extracted prototype locally on a Mac with the prerequisites installed:

```sh
npm ci
npm test
npm run check:public
```

Do not start physical-device sessions until the dedicated external configuration, trust/signing setup and exact target have been verified with the owner. Use [Setup](docs/SETUP.md) for the device-specific steps.

## Security boundaries and release status

- Owner-authorized, task-scoped access only; no lock-screen bypass, app-private data extraction, credential transfer, remote spying, silent installs or purchases.
- Appium and host-side forwarding bind to loopback only. **Device-side risk verified:** the iPhone runner advertised a LAN address and returned an unauthenticated status response directly to the same Mac. Host loopback is not device-side isolation. Use only short, owner-present sessions on a private, trusted network; never public, guest, or other shared Wi-Fi. Stop the runner and verify teardown. Stopped-state follow-up confirmed both exact dedicated runners and host listeners absent, and exact mapped direct device endpoints refused connections while stopped. Active-session physical loopback binding remains unverified. Device-side isolation or authenticated access remains a release gate; do not expose raw APIs or run permanent WDA.
- Device identifiers, signing particulars, actual layouts and app lists, screenshots, logs and other personal data stay in private, owner-only storage outside the repository.
- This staged 0.1.0 candidate has generic source, dependency lockfile, synthetic CLI tests and reproducibility notes. A clean extracted source archive on the same Mac passed normal offline dependency installation (including reviewed lifecycle scripts), local driver listing/import and relocation checks. That is not an independent new-owner hardware setup. Fresh-owner provisioning, independent hardware regression of the generalized edit commands, broader compatibility, device-side network isolation, interrupted-session handling, dependency and license review, and owner approval of repository identity/visibility remain release gates. This public experimental pre-release contains the reviewed source and documentation only; the open safety and portability gates remain unresolved.


## License

The project's original source and documentation are available under the [MIT License](LICENSE). Third-party dependencies retain their own licenses; they are installed separately and are not vendored in this repository. The npm manifest remains private (no npm publication).
