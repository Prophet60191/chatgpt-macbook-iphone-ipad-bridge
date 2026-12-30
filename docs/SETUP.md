# Setup and repeatable operation

## 1. Prerequisites

A Mac capable of running Xcode; an owner-authorized physical iPad and/or iPhone; USB cable for the initial trust/setup; the Mac and selected mobile device on a trusted local Wi-Fi network for wireless work. The original steps below use the iPad default configuration. To extend to an iPhone, follow [iPhone bridge](IPHONE-BRIDGE.md) for its separate explicit config, pin and signing requirements. The legacy `IPAD_BRIDGE_CONFIG` variable and `ipad-bridge` config/state names are retained for compatibility; the three-device project display name does not imply migrating existing private state. Tested versions are Xcode 27.3, Node 22.23.1, npm 10.9.8, Appium 4.1.0 and XCUITest driver 13.17.2. Python 3 is also required for the scoped layout-inventory XML parser. Run commands from the extracted project directory (quote its path if it contains spaces). The original real test device ran iPadOS 26.7.1; the later physical iPhone ran iOS 27.3.1. These are observations, not a compatibility promise. See the upstream requirements before upgrading. No global Appium installation is required.

On the Mac, from the project directory:

```sh
node --version
npm --version
python3 --version
xcodebuild -version
npm ci
npm test
npm run check:public
./node_modules/.bin/appium driver list --installed
```

The local driver must show XCUITest 13.17.2; do not install a global replacement to repair this project. Review `npm audit` (the initial dependency audit returned zero known findings). A clean extracted candidate also passed normal lifecycle scripts offline with the existing npm cache; it was not a fresh machine, network install or first owner signing test. The upstream driver doctor is `./node_modules/.bin/appium driver doctor xcuitest`; its optional checks may inspect simulator/tunnel availability and invoke an optional tunnel-creation probe. Use it only during a separately authorized troubleshooting session; do not accept automatic changes or run sudo. In the original pilot, all required checks passed and one optional simulator permissions utility was absent. Local driver listing/import and mock tests are the device-free reproducibility checks.

## 2. Private working state

Create a private directory outside the project and the local config directory. Copy the example, set the unique development bundle ID and optionally the exact harmless folder name to be tested. Do not put the real config in a repository or paste it into a chat. Existing installations may keep their original private state and WDA build; no transfer or duplication is required.

```sh
mkdir -p "$HOME/.config/ipad-bridge" "$HOME/.local/share/ipad-bridge"
chmod 700 "$HOME/.config/ipad-bridge" "$HOME/.local/share/ipad-bridge"
config="$HOME/.config/ipad-bridge/local.json"
if [ -e "$config" ] || [ -L "$config" ]; then
  printf 'Existing config retained: %s\n' "$config"
else
  (umask 077; cp -n local.example.json "$config")
  chmod 600 "$config"
fi
```

Edit the local file privately: replace `stateDir` with the absolute path to the owner-only state directory created above (no tilde, shell variable or relative path inside JSON), select `deviceType` and replace the synthetic bundle identifier with a unique, legitimate development identifier. The example is intentionally nonfunctional until these values are supplied. Do not replace an existing pin, state directory or signed runner. The bridge refuses a config or state directory located inside the repository or accessible to other users. No keychain export, certificate file, password, device ID or Apple account field belongs in the example. A custom config path may be provided through `IPAD_BRIDGE_CONFIG`.

## 3. Establish owner-authorized wired access

1. Connect and unlock the physical iPad; the owner confirms Trust if prompted. Ensure Xcode detects the physical device, not a simulated iPad. The device picker explicitly excludes simulations and other device types.
2. After the owner confirms this is the intended connected iPad, use `node pilot.mjs pin --owner-confirmed-wired-ipad` once. It selects exactly one wired trusted physical iPad and writes its exact identity only to the external private state directory; it does not overwrite an existing pin.
3. Run `npm run status`. It reports only model, OS and access states, never raw identifiers.
4. On the actual iPad, open Settings → Privacy & Security → Developer Mode. The owner explicitly enables it, restarts, unlocks, and completes the system confirmation. This permits development-signed apps and automation; it is not a passcode bypass. The project must stop if this permission is withdrawn. See [Apple Developer Mode](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device/).
5. Run `npm run inventory` while connected. It uses Xcode devicectl app listing, filters to app name and bundle identifier, and saves only to local private state. It requests no application containers, messages, or app-private data. The command outputs a count rather than a full inventory.

## 4. Initial WebDriverAgent setup (owner approval required)

The pilot discovered exactly one valid Apple Development signing identity already in the Mac keychain. It did not export a private key. Existing provisioning did not include the physical target. The owner explicitly approved registering the iPad and creating a dedicated development provisioning profile for the runner. A successfully created profile included the target and had a one-year validity period; do not assume yours will last that long. A free Personal Team may have a shorter validity period. Apple manages registration, signing and renewal through the owner's Xcode account.

The initial pilot used Appium's XCUITest driver with `xcodeOrgId` and `xcodeSigningId` selected locally from the existing valid certificate, a unique owner-configured `updatedWDABundleId`, a private `derivedDataPath`, and `allowProvisioningDeviceRegistration` enabled for that authorized initial run only. Use the official [real-device preparation](https://appium.github.io/appium-xcuitest-driver/latest/real-device-config/) and [signing configuration](https://appium.github.io/appium-xcuitest-driver/latest/getting-started/provisioning-profile/auto-config/) to perform the one-time Xcode signing/build. Use a valid unique bundle ID and the private state directory's `wda-build` for derived data; register only the confirmed physical device. Do not enable automatic registration routinely, reuse another project's runner, or change the user's signing account. A fresh machine still needs a guided first-provisioning workflow; this is a release gate. The current screenshot pilot assumes a provisioned prebuilt runner and uses `allowProvisioningDeviceRegistration: false`.

The first build took several minutes, with temporary WDA connection-refused messages before the signed test runner came up. Do not confuse compilation with a failure; inspect the private log and wait within the bounded timeout. If signing requires a system prompt, the owner handles it directly. No keychain, trust or code prompt is accepted automatically.

## 5. Demonstrate visibility and limited input

With the owner confirming the iPad is unlocked and on the Home Screen, run:

```sh
node screenshot-pilot.mjs --owner-confirmed-home-screen
```

The command creates a bounded local session, uses a prebuilt signed WDA test runner, verifies the active foreground is SpringBoard, and captures a PNG to private state. It stops on an unexpected app. To test an already-existing harmless folder, with the owner's explicit approval of the exact local-config folder name, run:

```sh
node screenshot-pilot.mjs --owner-confirmed-folder-test
```

The current extracted test checks an unambiguous accessible label/name and positive rectangle, taps it, verifies foreground, captures an open-state screenshot, then uses the Home action and captures the return state. It does not by itself fully prove the element is a folder or the images contain non-black pixels. Choose a uniquely identifiable harmless folder and confirm this in the actual UI before authorizing. Inspect all three images privately and verify the actual opened folder and restored layout; only then record the visual acceptance result. Generalized hardware verification remains a release gate. The test does not move, delete, download or open any containing app.

## 6. Wireless path

The first wireless inventory worked via CoreDevice (`localNetwork`) with USB unplugged. Appium discovery initially failed because its USBMux device list could not see the iPad, even though Apple's tooling could. With the cable temporarily reattached, open Finder, select the actual iPad → General → Options, enable **Show this iPad when on Wi-Fi**, and Apply. Keep **Automatically sync when this iPad is connected** off; do not click Sync. Disconnect the cable, leave the iPad unlocked on the same trusted Wi-Fi network, and check `npm run status` for `transport: localNetwork`. `npx --no-install appium driver run xcuitest list-real-devices -- --connection wireless` can verify discovery locally; it may disclose identifiers, so keep its raw output private. In the iPad pilot, the same screenshot and folder interaction passed wirelessly after this Finder change. No root-level tunnel was required.

For iPhone, use its own external config as documented in [iPhone bridge](IPHONE-BRIDGE.md), keep iPhone Mirroring closed, and require a live unlocked, awake physical screen. For initial Wi-Fi visibility, select the intended iPhone in Finder while briefly connected by USB, enable **Show this iPhone when on Wi-Fi** and Apply; leave automatic sync unchecked and do not click Sync. After unplugging, verify the exact intended phone on wireless USBMux and CoreDevice localNetwork and absent from wired USBMux. This procedure enabled actual cable-free discovery and the existing signed runner launch in the iPhone pilot. Two XCTest trials timed out enabling automation mode. After the owner confirmed normal Developer UI Automation was enabled, a fresh cable-free trial passed WDA/Appium API readiness but was stopped at the foreground guard because the phone was not on Home Screen. The subsequent fresh cable-free session passed an actual non-black Home Screen and exact existing-folder open/close test, with unchanged root icon inventory and verified cleanup. Do not assume every wired operation now works wirelessly; repeat the device-specific acceptance checklist and use fresh verified state.

## 7. End every session

Delete the Appium session, terminate the local Appium process, and verify the forwarding and Appium listeners are absent. The dedicated runner may persist after session deletion: match its installed bundle to its exact executable path before terminating only that process, then verify the process disappears. Wireless state may lag briefly; allow a bounded readback retry. Never indiscriminately kill processes. If cleanup cannot be verified, stop further sessions and have the owner close/stop the runner manually; then recheck. Do not leave WDA listening between tasks. Owner may revoke trust or disable Developer Mode via normal Apple controls.

Never expose the raw Appium or WDA APIs via Tailscale, port forwarding, the internet, or a permanent background process. The iPhone runner-advertised LAN status endpoint returned HTTP 200 without authentication to the same Mac; host loopback does not secure that endpoint. Use only short sessions on private trusted local Wi-Fi, with owner present. No public, guest or shared networks. Device-side isolation/authentication, session expiration and failure/recovery must be hardened and independently tested before broader deployment.

### Moving the project folder
Existing private automation helpers and signed build metadata may also contain the former absolute path. For the owner's development checkout only, the original location remains a compatibility symlink outside this repository, resolving to the renamed physical directory; new installations need no such link. Appium's generated project-local extensions cache may contain an absolute driver path. If the project is relocated and the driver fails to load, verify the local driver install and regenerate the project-local cache (or back it up and correct the exact obsolete path); do not change another project's global Appium installation. A same-Mac clean-room checkout containing spaces was installed and then relocated: tests, local driver list/import and a fully mocked status request passed. If the generated cache still points at the former path, back up only that generated cache externally, move the stale `node_modules/.cache/appium/extensions.yaml` out of the tree, and rerun the local driver list to regenerate it. This was verified in the disposable checkout. Verify the pinned driver list and physical-device status, then repeat a short authorized session only when separately approved.


### Reproduce the successful app-to-existing-folder drag

The owner must approve the exact app and folder and keep the physical iPad unlocked on its Home Screen. In the external owner-only local configuration, set `movePlan` with `appLabel` and `destinationFolderLabel` (see the synthetic example). The current command is deliberately limited to one visible root-level app and a uniquely identified existing destination folder with fewer than 16 icons; folder-to-folder, multi-page and new-folder creation need separate verification.

```sh
node screenshot-pilot.mjs --owner-confirmed-move-app
```

The confirmed private session worked with these precise steps:

1. Verify the SpringBoard foreground, exact visible root-level app and folder icons, folder app count, and known starting layout.
2. Long-press the **folder** for 1.3 seconds, wait 600 ms. Find the exact native `com.apple.springboardhome.application-shortcut-item.rearrange-icons` action and check its displayed label is **Edit Home Screen**. Tap it, wait 700 ms.
3. Reacquire exact icon element references after edit mode begins. Use W3C touch pointer moves with **element objects as origins**, center offsets zero. Do not use screenshot pixel coordinates, which may disagree with the accessibility coordinate frame.
4. Execute one touch sequence (see `folderDropActions` in `folder-move.mjs`): move to source center with zero duration, pointer down, pause **1,000 ms**, move to folder center over **400 ms**, pause **4,500 ms**, then pointer up.
5. Wait 650 ms and capture a private screenshot. Press Home to leave edit mode/close any folder. Verify the app is absent from the root and the folder has gained one app. Open that exact folder and verify its title and the app inside; capture private proof. Return Home.
6. End the session and verify the dedicated runner and host listeners are gone. If verification fails, stop rather than repeatedly dragging and potentially reordering the owner's layout.

The gesture was verified on a real device and confirmed by the owner. The extracted command adds guards and tests, and still requires its own separate live regression before claiming it works generally.

For the later extraction, two-stage folder transfer and reduced hold experiments, use [Layout operations](LAYOUT-OPERATIONS.md). The private config accepts 200, 500, 1,000 and 4,500 ms target holds; 200 ms passed only from the observed adjacent layout. No universal minimum is established.


## Device-free reproducibility checks

`npm test` includes disposable synthetic configuration and CLI boundary tests. The test processes replace the Apple tool names on PATH with strict mocked fixture executables and stop before real signing. They demonstrate refusal of invalid config/state modes, wrong target kind, wireless-first or ambiguous pin, locked/dark iPhone and disconnected/disabled inventory; successful synthetic pin writes private state without overwriting it, status omits raw IDs, inventory strips unrelated fields. These tests never call the actual device or Xcode signing APIs. They do not establish physical-device UI success, new-owner trust/pairing, certificate/profile provisioning, device-side LAN isolation or general crash recovery.
