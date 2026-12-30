import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, chmodSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repo = dirname(dirname(fileURLToPath(import.meta.url)));

// Use disposable fixtures and mock executable names on PATH. These tests
// never call the actual Apple tools, sign in, start a runner or touch a device.
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'bridge-reproducibility-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const home = join(root, 'home'), stateDir = join(root, 'state'), bin = join(root, 'bin');
  for (const dir of [home, stateDir, bin]) mkdirSync(dir, { mode: 0o700 });
  const config = join(root, 'config.json'), response = join(root, 'fixture.json'), log = join(root, 'calls.txt');
  const phone = {
    identifier: 'synthetic-phone',
    hardwareProperties: { deviceType: 'iPhone', udid: 'synthetic-phone-udid', reality: 'physical', marketingName: 'Synthetic phone' },
    deviceProperties: { developerModeStatus: 'enabled', osVersionNumber: '27.3', ddiServicesAvailable: true },
    connectionProperties: { pairingState: 'paired', transportType: 'wired', tunnelState: 'connected' },
  };
  const tablet = structuredClone(phone);
  tablet.identifier = 'synthetic-tablet';
  Object.assign(tablet.hardwareProperties, { deviceType: 'iPad', udid: 'synthetic-tablet-udid' });
  const data = {
    devices: [phone, tablet], details: structuredClone(phone),
    apps: [{ name: 'Synthetic App', bundleIdentifier: 'org.example.synthetic.app', dataContainer: 'do-not-retain' }],
    lock: { passcodeRequired: false, unlockedSinceBoot: true },
    displays: [{ primary: true, backlightState: 'activeOn' }],
  };
  const configValue = { stateDir, deviceType: 'iPhone', wdaBundleId: 'org.example.synthetic.wda', folderTestLabel: 'Example Folder' };
  // Explicit module type avoids inheriting an enclosing package's type when
  // TMPDIR itself is beneath a different Node project.
  writeFileSync(join(bin, 'package.json'), JSON.stringify({ type: 'commonjs' }), { mode: 0o600 });
  writeFileSync(join(bin, 'xcrun'), `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
if (args[0] !== 'devicectl') process.exit(95);
const key = args.slice(1, 4).join(' ');
fs.appendFileSync(process.env.BRIDGE_MOCK_LOG, key + '\\n');
const data = JSON.parse(fs.readFileSync(process.env.BRIDGE_MOCK_FIXTURE, 'utf8'));
let result;
if (key.startsWith('list devices')) result = {devices: data.devices};
else if (key === 'device info details') result = data.details;
else if (key === 'device info apps') result = {apps: data.apps};
else if (key === 'device info lockState') result = data.lock;
else if (key === 'device info displays') result = {displays: data.displays};
else process.exit(96);
fs.writeFileSync(args[args.indexOf('--json-output') + 1], JSON.stringify({result}));
`, { mode: 0o700 });
  writeFileSync(join(bin, 'security'), '#!/bin/sh\nprintf "synthetic-signing-stop\\n" >> "$BRIDGE_MOCK_LOG"\nexit 98\n', { mode: 0o700 });
  const env = {
    HOME: home, TMPDIR: root, PATH: [bin, dirname(process.execPath), '/usr/bin', '/bin'].join(':'),
    IPAD_BRIDGE_CONFIG: config, BRIDGE_MOCK_FIXTURE: response, BRIDGE_MOCK_LOG: log,
  };
  function saveConfig(value = configValue, mode = 0o600) {
    writeFileSync(config, JSON.stringify(value), { mode });
    chmodSync(config, mode);
  }
  function saveResponse(value = data) {
    writeFileSync(response, JSON.stringify(value), { mode: 0o600 });
  }
  function run(script, args, expected, message = '') {
    writeFileSync(log, '', { mode: 0o600 });
    const r = spawnSync(process.execPath, [join(repo, script), ...args], { cwd: repo, env, encoding: 'utf8', timeout: 15000 });
    assert.equal(r.status === 0, expected, r.stdout + r.stderr);
    if (message) assert.ok((r.stdout + r.stderr).includes(message), r.stdout + r.stderr);
    return { ...r, calls: readFileSync(log, 'utf8') };
  }
  saveResponse();
  return { stateDir, configValue, data, saveConfig, saveResponse, run };
}

test('synthetic fresh checkout refuses missing, readable, placeholder and invalid configuration before device query', t => {
  const f = fixture(t);
  assert.equal(f.run('pilot.mjs', ['status'], false, 'owner-only local config').calls, '');
  f.saveConfig(f.configValue, 0o644);
  assert.equal(f.run('pilot.mjs', ['status'], false, 'must not be readable').calls, '');
  f.saveConfig({ ...f.configValue, wdaBundleId: 'com.example.ipadbridge.wda' });
  assert.equal(f.run('pilot.mjs', ['status'], false, 'unique provisioned').calls, '');
  f.saveConfig({ ...f.configValue, deviceType: 'unknown' });
  assert.equal(f.run('pilot.mjs', ['status'], false, 'Explicit deviceType').calls, '');
  chmodSync(f.stateDir, 0o755); f.saveConfig();
  assert.equal(f.run('pilot.mjs', ['status'], false, 'State must be an owner-only').calls, '');
  chmodSync(f.stateDir, 0o700);
});

test('synthetic pin refuses wrong kind, wireless-first target and ambiguity; retained pin is private and never overwritten', t => {
  const f = fixture(t); f.saveConfig();
  f.run('pilot.mjs', ['status'], false, 'First pin');
  f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-ipad'], false, 'must match configured');
  const wireless = structuredClone(f.data); wireless.devices[0].connectionProperties.transportType = 'localNetwork';
  f.saveResponse(wireless);
  f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-iphone'], false, 'Expected exactly one');
  const ambiguous = structuredClone(f.data); ambiguous.devices.push(structuredClone(ambiguous.devices[0]));
  f.saveResponse(ambiguous);
  f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-iphone'], false, 'Expected exactly one');
  const simulated = structuredClone(f.data); simulated.devices[0].hardwareProperties.reality = 'simulated';
  f.saveResponse(simulated);
  f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-iphone'], false, 'Expected exactly one');
  f.saveResponse(); f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-iphone'], true);
  const path = join(f.stateDir, 'target.json'), original = readFileSync(path);
  assert.equal(statSync(path).mode & 0o777, 0o600);
  f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-iphone'], false, 'already pinned');
  assert.deepEqual(readFileSync(path), original);
});

test('synthetic status and inventory preserve privacy, exact pin and connected-state guard', t => {
  const f = fixture(t); f.saveConfig();
  f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-iphone'], true);
  const status = f.run('pilot.mjs', ['status'], true);
  assert.ok(!status.stdout.includes('synthetic-phone-udid'));
  const wireless = structuredClone(f.data);
  wireless.devices[0].connectionProperties.transportType = 'localNetwork';
  wireless.details.connectionProperties.transportType = 'localNetwork';
  f.saveResponse(wireless);
  f.run('pilot.mjs', ['status'], true, 'localNetwork');
  const mismatch = structuredClone(f.data); mismatch.details.hardwareProperties.udid = 'wrong';
  f.saveResponse(mismatch);
  f.run('pilot.mjs', ['status'], false, 'Device identity did not match');
  f.saveResponse(); f.run('pilot.mjs', ['inventory'], true, 'count');
  const inv = readdirSync(f.stateDir).find(n => n.startsWith('inventory-'));
  assert.ok(inv);
  assert.equal(statSync(join(f.stateDir, inv)).mode & 0o777, 0o600);
  assert.deepEqual(JSON.parse(readFileSync(join(f.stateDir, inv))), [{ name: 'Synthetic App', bundleId: 'org.example.synthetic.app' }]);
  const disabled = structuredClone(f.data); disabled.details.deviceProperties.developerModeStatus = 'disabled';
  f.saveResponse(disabled); f.run('pilot.mjs', ['inventory'], false, 'Developer Mode is not enabled');
  const disconnected = structuredClone(f.data); disconnected.details.connectionProperties.tunnelState = 'disconnected';
  f.saveResponse(disconnected); f.run('pilot.mjs', ['inventory'], false, 'not connected');
});

test('synthetic iPhone refuses locked, dark and wireless provisioning states before mocked signing boundary', t => {
  const f = fixture(t); f.saveConfig();
  f.run('pilot.mjs', ['pin', '--owner-confirmed-wired-iphone'], true);
  const locked = structuredClone(f.data); locked.lock.passcodeRequired = true;
  f.saveResponse(locked);
  assert.ok(!f.run('screenshot-pilot.mjs', ['--owner-confirmed-home-screen'], false, 'Unlock').calls.includes('synthetic-signing-stop'));
  const dark = structuredClone(f.data); dark.displays[0].backlightState = 'off';
  f.saveResponse(dark);
  assert.ok(!f.run('screenshot-pilot.mjs', ['--owner-confirmed-home-screen'], false, 'Unlock').calls.includes('synthetic-signing-stop'));
  const wireless = structuredClone(f.data);
  wireless.devices[0].connectionProperties.transportType = 'localNetwork';
  wireless.details.connectionProperties.transportType = 'localNetwork';
  f.saveResponse(wireless);
  assert.ok(!f.run('screenshot-pilot.mjs', ['--owner-confirmed-provision-runner'], false, 'wired device').calls.includes('synthetic-signing-stop'));
  f.saveResponse();
  assert.ok(f.run('screenshot-pilot.mjs', ['--owner-confirmed-home-screen'], false).calls.includes('synthetic-signing-stop'));
});
