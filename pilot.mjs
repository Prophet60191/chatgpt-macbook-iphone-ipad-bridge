import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadConfig } from './config.mjs';

export function selectDevice(devices,deviceType,pin=null) {
  if(!['iPad','iPhone'].includes(deviceType))throw new Error('Unsupported device type.');
  if(pin&&((pin.deviceType??'iPad')!==deviceType))throw new Error('Pinned device type does not match requested device type.');
  const matches = devices.filter(d => d.hardwareProperties?.deviceType === deviceType && d.hardwareProperties?.reality !== 'simulated' && d.deviceProperties?.provider !== 'com.apple.CoreSimulator.SimulatorCoreDevicePlugin' && d.connectionProperties?.pairingState === 'paired' && (pin ? (d.identifier === pin.identifier && d.hardwareProperties?.udid === pin.udid && ['wired','localNetwork'].includes(d.connectionProperties?.transportType)) : d.connectionProperties?.transportType === 'wired'));
  if (matches.length !== 1) throw new Error('Expected exactly one matching paired physical '+deviceType+'; simulators and other devices are excluded.');
  return matches[0];
}
export function selectIpad(devices,pin=null) { return selectDevice(devices,'iPad',pin); }
export function summarizeDevice(d) {
  return {model: d.hardwareProperties.marketingName, os: d.deviceProperties?.osVersionNumber, pairing: d.connectionProperties?.pairingState, transport: d.connectionProperties?.transportType, tunnel: d.connectionProperties?.tunnelState, developerServices: d.deviceProperties?.ddiServicesAvailable, developerMode: d.deviceProperties?.developerModeStatus};
}
export function normalizeApps(result) {
  if (!Array.isArray(result?.apps)) throw new Error('Unrecognized app inventory response; no apps returned.');
  return result.apps.map(a => ({name: a.name ?? a.displayName ?? a.bundleIdentifier, bundleId: a.bundleIdentifier})).filter(a => typeof a.bundleId === 'string' && a.bundleId.length > 0).sort((a,b)=> String(a.name).localeCompare(String(b.name)));
}
export function deviceJSON(args) {
  const folder = mkdtempSync(join(tmpdir(), 'ipad-bridge-'));
  const output = join(folder,'result.json');
  try {
    execFileSync('xcrun',['devicectl',...args,'--json-output',output],{stdio:['ignore','ignore','pipe'],timeout:30000});
    return JSON.parse(readFileSync(output,'utf8')).result;
  } catch { throw new Error('Xcode device request failed. Check pairing, unlock state, Developer Mode and connection.'); } finally { rmSync(folder,{recursive:true,force:true}); }
}
export function physicalDevice(config=loadConfig()) {
  const deviceType=config.deviceType??'iPad';
  const pinPath = join(config.stateDir,'target.json');
  const pin=existsSync(pinPath)?JSON.parse(readFileSync(pinPath,'utf8')):null;
  if(!pin) throw new Error('First pin the owner-confirmed wired '+deviceType+'.');
  const listed = selectDevice(deviceJSON(['list','devices']).devices,deviceType,pin);
  const d = deviceJSON(['device','info','details','--device',listed.identifier]);
  if (d.identifier !== listed.identifier || d.hardwareProperties?.deviceType !== deviceType || d.hardwareProperties?.reality === 'simulated' || d.hardwareProperties?.udid !== pin.udid) throw new Error('Device identity did not match the physically connected '+deviceType+'.');
  return d;
}
export function physicalIpad(config=loadConfig()) {
  if((config.deviceType??'iPad')!=='iPad')throw new Error('Legacy iPad-only pilot refuses an iPhone configuration.');
  return physicalDevice(config);
}
export function main(args) {
  if(args.length===2 && args[0]==='pin' && ['--owner-confirmed-wired-ipad','--owner-confirmed-wired-iphone'].includes(args[1])){
    const config=loadConfig();const deviceType=config.deviceType??'iPad';if(args[1]!==('--owner-confirmed-wired-'+deviceType.toLowerCase()))throw new Error('Owner confirmation flag must match configured device type.');
    const path=join(config.stateDir,'target.json');if(existsSync(path))throw new Error('Target already pinned; do not overwrite it silently.');
    const d=selectDevice(deviceJSON(['list','devices']).devices,deviceType);if(!d.identifier||!d.hardwareProperties?.udid)throw new Error('Missing physical device identity; stop.');
    writeFileSync(path,JSON.stringify({identifier:d.identifier,udid:d.hardwareProperties.udid,deviceType},null,2),{mode:0o600,flag:'wx'});return {pinned:true,model:d.hardwareProperties.marketingName??deviceType};
  }
  if (!['status','inventory'].includes(args[0]) || args.length !== 1) throw new Error('Use: node pilot.mjs status | inventory | pin --owner-confirmed-wired-ipad/iphone');
  const d = physicalDevice();
  if (args[0] === 'status') return summarizeDevice(d);
  if (d.deviceProperties?.developerModeStatus !== 'enabled') throw new Error('Developer Mode is not enabled. The owner must enable it before the inventory test.');
  if (d.connectionProperties?.tunnelState !== 'connected') throw new Error('The paired device is not connected. Connect and unlock it first.');
  // Inventory only. Never request container locations, group IDs, app data or settings.
  return normalizeApps(deviceJSON(['device','info','apps','--device',d.identifier,'--include-default-apps']));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {const args=process.argv.slice(2);const result=main(args);if(args[0]==='inventory'){const path=join(loadConfig().stateDir,'inventory-'+new Date().toISOString().replaceAll(':','-')+'.json');writeFileSync(path,JSON.stringify(result,null,2),{mode:0o600,flag:'wx'});console.log(JSON.stringify({count:result.length,saved:'owner-only local state'},null,2));}else console.log(JSON.stringify(result,null,2)); }
  catch(e) { console.error(e.message); process.exitCode=1; }
}
