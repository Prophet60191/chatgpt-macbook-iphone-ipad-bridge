# Upstream sources

Checked during the initial experiment. Version-specific behavior should be verified before upgrades.

- [Apple: Developer Mode on a device](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device/)
- [Apple: Managing simulated and physical devices](https://developer.apple.com/documentation/xcode/managing-your-simulated-and-physical-devices-in-device-hub)
- [Apple: Developer account basics and Personal Team limits](https://developer.apple.com/help/account/basics/about-your-developer-account)
- [Apple: Sync content over Wi-Fi using Finder](https://support.apple.com/guide/mac-help/sync-content-between-your-mac-and-iphone-or-ipad-over-wi-fi-mchlada1d602/mac)
- [Apple Configurator: Edit device information and Home Screen layout](https://support.apple.com/guide/apple-configurator-mac/cadbf9c2a0/mac) (alternative; not used)
- [Appium driver management](https://appium.io/docs/en/latest/guides/managing-exts/)
- [Appium server CLI](https://appium.io/docs/en/latest/reference/cli/server/)
- [XCUITest device preparation](https://appium.github.io/appium-xcuitest-driver/latest/real-device-config/)
- [XCUITest capabilities](https://appium.github.io/appium-xcuitest-driver/latest/reference/capabilities/)
- [XCUITest automatic signing configuration](https://appium.github.io/appium-xcuitest-driver/latest/getting-started/provisioning-profile/auto-config/)
- [XCUITest execute methods](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)
- [XCUITest driver scripts](https://appium.github.io/appium-xcuitest-driver/latest/reference/scripts/)
- [Remote XPC tunnels](https://appium.github.io/appium-xcuitest-driver/v13/guides/remotexpc-tunnels-real-devices/)
- [Remote XPC library and USBMux wireless discovery](https://github.com/appium/appium-ios-remotexpc)
- [Apple USB-C iPad displays](https://support.apple.com/en-us/108894) and [ESP32 Bluetooth HID](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/bluetooth/esp_hidd.html) (hardware alternative; not used)

- Apple, [Organize your apps in folders on iPad](https://support.apple.com/guide/ipad/ipad997db08a/26/ipados/26): standard folder behavior; guard against emptying a folder and treat new-folder creation as a distinct operation.

- [XCUITest capabilities](https://appium.github.io/appium-xcuitest-driver/latest/reference/capabilities/) describes `wdaBindingIP` as simulator-only; installed driver source inspection is not proof that physical-device binding works. See the stopped-state and active-test limitations in [Security](../SECURITY.md).
