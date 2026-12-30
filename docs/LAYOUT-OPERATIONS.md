# Reproducing iPad Home Screen layout control

This is the operational reference for another owner or assistant following the project. Results were observed on one paired physical iPad with the existing signed WebDriverAgent (WDA) runner and project-pinned Appium/XCUITest versions. They are not a guarantee on other devices, orientations or software versions.

## Before every layout action

1. Follow [Setup](SETUP.md) for Xcode, a unique signed runner, explicit trust and Developer Mode. Keep the Mac online, iPad unlocked, and trusted local Wi-Fi connected (or USB attached).
2. Run `npm run status`. Confirm the pinned physical device and transport. Do not proceed from a locked screen, another app, an ambiguous device or an unexpected permission prompt.
3. Agree with the owner on the specific app(s), source and destination. Capture a private before layout and keep an app-by-app change journal. Distinguish installed apps, Home Screen placements and web clips. Never infer that an app absent from a visible page is uninstalled.
4. Verify exact elements, including icon type, label, visibility and folder app count. Folder names can duplicate app names. Do not manipulate the last app in a folder you intend to keep; iPadOS can remove the empty folder. See [Apple's organizing guide](https://support.apple.com/guide/ipad/ipad997db08a/26/ipados/26).
5. Never tap remove/delete controls or accept purchase, login or other unexpected prompts. Do not reset the Home Screen layout as a recovery strategy.

## 1. Enter edit mode and open an existing folder

- Locate the exact folder icon by its accessibility name, icon type and numeric app-count value; long press it for 1.3 seconds.
- Wait 600 ms. Locate the native menu element `com.apple.springboardhome.application-shortcut-item.rearrange-icons`; verify the label is **Edit Home Screen**. Tap and wait 700 ms.
- Reacquire all icon elements. Do not reuse coordinates from the previous non-edit screen. To work inside an existing folder, tap its verified icon; check the visible folder name and that edit-mode controls are present.
- A folder context menu was the reliable edit-mode entry point in the experiment. Individual app context menus sometimes differ and may not expose the same action.

## 2. Insert a root-level app into an existing folder

The successful method uses a W3C touch pointer sequence with both source and destination **element objects as origins**, not screenshot pixels.

| Order | Action | Duration |
|---|---|---:|
| 1 | Move to source element center (offset 0, 0) | 0 ms |
| 2 | Pointer down, button 0 | — |
| 3 | Hold source | 1,000 ms |
| 4 | Move to current destination folder element center (offset 0, 0) | 400 ms |
| 5 | Hold destination | 200, 500, 1,000 or 4,500 ms (see evidence below) |
| 6 | Pointer up, button 0 | — |

The initial successful trial used 4,500 ms. Shorter trials showed that the final hold is not the only variable. An approach that passes through occupied grid space can make the folder shift to another position. In that case a drag that returned successfully may only have reordered the app and folder.

**Practical method:** Try a verified element-relative drop. If the app remains on the root page and the target count is unchanged, inspect the resulting layout. If the app is now adjacent to the intended folder, obtain fresh element references and retry the intended move only after confirming the new positions and absence of unrelated effects. Do not reuse stale target coordinates or loop blindly. Prefer an unobstructed approach; a generalized path-around-occupied-icons planner is not yet implemented. The left-adjacent-to-right-folder approach was observed to succeed; other directions and layouts are not automatically equivalent.

### Measured destination holds

Source hold and move duration stayed at 1,000 ms and 400 ms in these trials.

| Target hold | Approach/result | Verified outcome |
|---:|---|---|
| 4,500 ms | Adjacent element-origin approach in earlier experiment | App inserted; screenshot and owner confirmation. |
| 1,000 ms | Nonadjacent approach | Folder displaced; app stayed on root. |
| 1,000 ms | Reacquired adjacent app/folder | PASS: source absent, folder count +1, app visible inside. |
| 500 ms | Nonadjacent approach | Folder displaced; app stayed on root. |
| 500 ms | Reacquired adjacent app/folder | PASS: source absent, folder count +1, app visible inside. |
| 200 ms | Nonadjacent approach | No insertion, app remained on root. |
| 500 ms | Setup drag to adjacent position | Folder shifted; app and target became adjacent. |
| 200 ms | Reacquired adjacent app/folder | PASS: source absent, folder count +1, app visible inside. |

**200 ms is the shortest successful hold observed**, not a proven universal minimum. Use 500 ms as a reasonable fast trial for an explicitly verified adjacent layout; the longer 4,500-ms baseline remains the conservative config default, and it does not eliminate the need to recheck geometry. Reducing the hold from 4,500 to 200 ms reduces that one pause by about 96%; it does not reduce session startup or verification time by the same percentage.

## 3. Move an app from a folder to the Home Screen

In the tested landscape layout, the first leftward drag moved the app to the first position of its row inside the folder. A second identical leftward offset from the **newly located** app extracted it to the Home Screen.

1. Confirm the source folder contains at least two apps. Open it in Home Screen edit mode and positively identify the intended source app.
2. Review available space outside the folder; choose an owner-approved, bounded element-relative offset. The tested case used `x: -400, y: 0` from the source element center. It is a device/layout-specific offset, not a hardcoded universal coordinate.
3. Move to source element center, pointer down, hold 1,000 ms; move to the approved element-relative offset over 500 ms; hold 2,500 ms; pointer up. Wait 650 ms and inspect.
4. If the app is still in the folder but changed location, reacquire the new element bounds, verify no unrelated change and consider the separately planned second gesture. The successful case repeated the leftward offset once. Other attempted offsets (vertical +450 and left −500) did not extract the app and one exited edit mode. Stop on an unexpected screen, an absent app or lack of a verified edit state.
5. Exit edit mode and verify source folder is still present, app count reduced by exactly one, and exact app is visible on the root page. The repeated test passed on two folders, including a later round trip.

The rendered display and accessibility frames can use different axes: the test display was landscape while the accessibility window reported portrait-shaped bounds. A supplied offset is not necessarily the same displacement as screenshot pixels. This is why target element origins worked better than absolute viewport coordinates.

## 4. Move between two existing folders

A **two-step** transfer is verified, not one continuous drag across folders:

1. Extract to the Home Screen using section 3. Verify source count −1 and root presence.
2. Insert into destination using section 2. Verify root absence, destination count +1, exact app visible inside the destination, and source remains intact.

A later single-gesture cross-folder transfer was observed and verified when the release landed on an existing target folder: source count −1, destination +1, correct app inside. It also twice landed in an unintended existing folder, which was identified by count changes and corrected. This is geometry-dependent, not a general one-gesture algorithm. Home Screen cross-page icon transfer remains unverified.

## 5. Commands and example configuration

Only copy synthetic example fields into your private, owner-only external configuration, preserving actual device/signing configuration. Never put your real app labels, screenshots, IDs or logs into the public project.

```json
{
  "movePlan": {
    "appLabel": "Example App",
    "destinationFolderLabel": "Example Destination",
    "destinationHoldMs": 500
  },
  "extractionPlan": {
    "appLabel": "Example App",
    "sourceFolderLabel": "Example Source",
    "offsets": [{ "x": -400, "y": 0 }, { "x": -400, "y": 0 }]
  }
}
```

The offset array is an illustrative tested case, not safe for every device. The exact user-authorized current layout must be reviewed before selecting offsets. Use one or two separately reviewed steps only.

```sh
node screenshot-pilot.mjs --owner-confirmed-extract-app
node screenshot-pilot.mjs --owner-confirmed-move-app
```

The reusable source in `folder-move.mjs` implements the timing builders, bounded extraction and insertion guards, and verification. Tests cover explicit plans, timing, distinct references and bounded offsets. The underlying live private experiment is verified; the generalized wrappers and alternate layouts still need separate physical-device regression. Current wrappers limit insertion/extraction to one visible app and existing folders with <=16 apps, keep the source folder nonempty, and stop on ambiguity. No bulk unattended loop.

## 6. Finish and verify

- For every attempted gesture, capture before/after evidence and record result as pass only when the intended location and counts are confirmed. Failed attempts may have reordered the grid; inspect and accurately record side effects.
- Return Home, end the session, terminate the dedicated runner, verify host listeners are clear. Store the exact change history in private state; publish only the generalized evidence and synthetic examples.
- Keep [Verification](VERIFICATION.md), [Capability catalog](CAPABILITIES.md) and [Experiment log](EXPERIMENT-LOG.md) current and distinguish observed results from proposed or unit-tested functionality.


## 7. Later verified operations: create folders, Dock, App Library

### Create and name a folder from two apps

- Verify both distinct visible root app icons, original folder names/counts, and explicit intended new name. Enter edit mode, then reacquire both icons.
- For adjacent icons, the W3C source-center hold/drag/destination-center method in section 2 worked with a 4,500-ms target hold. A 1,000-ms trial did not create the folder. For widely separated icons, native `mobile: dragFromToWithVelocity` with `fromElementId`, `toElementId`, `pressDuration: 0.8`, `holdDuration: 1.5`, `velocity: 350` succeeded. It also sometimes only repositioned the app; re-inspect and use the adjacent technique if appropriate.
- Check both root app icons are gone and find the new two-app folder. iPadOS might select a name that duplicates an existing folder. Disambiguate by **exact name, count and verified two members**, not name alone. Open the folder, verify both exact apps, close, then reacquire the identical two-app folder. Use its native Rename action and verify the old name field before replacing it. Confirm the desired name, same count and original similarly named folder intact.
- Four actual new folders were verified in the later owner-authorized session, including two whose default names matched an existing folder. The test code was private; a generic creation wrapper needs separate implementation/validation.

### Move a root app into the Dock

- Inspect accessibility source for a visible `XCUIElementTypeOther` named `user icon list view`, label `Dock`. Do not guess screenshot coordinates.
- Enter edit mode, verify exact root app and unique Dock container. Element-relative W3C drag and a coordinate-offset attempt did not succeed in the trial. Native `mobile: dragFromToWithVelocity`, exact app and Dock element IDs, press 0.8 seconds, hold 1.5 seconds, velocity 350, succeeded.
- Confirm the app is a descendant of the Dock user icon list, and no duplicate root placement exists. Exit edit mode, verify again. This does not change installed applications.

### Add an already installed app from App Library to Home Screen

- On the last Home Screen page, swipe left to App Library (not the hidden category). For an exact app name, locate the visible search field `dewey-search-field`, tap it and type the exact name. Search results expose a cell, static text and icon; select only the uniquely visible `XCUIElementTypeIcon` matching the name.
- Long-press that exact icon for 1.3 seconds. Check the native menu for `com.apple.springboardhome.application-shortcut-item.add-to-home-screen` with label **Add to Home Screen**. Select only that action. Do not open the app, install, purchase or change app protection.
- Return Home and verify the exact icon exists on the Home Screen. If already visible, do not create an unnecessary duplicate. Two already-installed apps were added and grouped into a new folder; pre/post installed inventory was unchanged.

### Multi-page and direct transfer observations

Extraction from page 2 of a multi-page folder was verified by checking the folder title and page indicator before movement. Temporary empty edit-mode pages are not actual populated pages. Right-edge offset and native coordinate drags for Home Screen page transfer did not move the intended folder to a new page. Keep a single-page layout if adequate; do not claim cross-page transfer support yet. Long W3C drag paths can navigate to Today View or App Library when input does not pick up the intended icon; stop and re-read Home Screen rather than continuing with stale state.
