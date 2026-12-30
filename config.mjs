import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = realpathSync(dirname(fileURLToPath(import.meta.url)));
export function loadConfig(path = process.env.IPAD_BRIDGE_CONFIG || join(homedir(), '.config', 'ipad-bridge', 'local.json')) {
  if (!existsSync(path)) throw new Error('Set up an owner-only local config outside the repository. See docs/SETUP.md.');
  if ((statSync(path).mode & 0o077) !== 0) throw new Error('Local config must not be readable by other users (chmod 600).');
  const realConfig=realpathSync(path);
  const outside=(p)=>{const rel=relative(repoRoot,p);return rel.startsWith('..'+sep) || rel==='..' || isAbsolute(rel);};
  if (!outside(realConfig)) throw new Error('Local configuration must live outside this repository.');
  const input = JSON.parse(readFileSync(realConfig, 'utf8'));
  if (!isAbsolute(input.stateDir) || !existsSync(input.stateDir)) throw new Error('Create an absolute private state directory first.');
  const stateDir=realpathSync(input.stateDir);
  if (!outside(stateDir) || !statSync(stateDir).isDirectory() || (statSync(stateDir).mode & 0o077)!==0) throw new Error('State must be an owner-only directory outside the repository (chmod 700).');
  if(typeof input.wdaBundleId!=='string' || !/^[A-Za-z][A-Za-z0-9-]*(\.[A-Za-z0-9-]+){2,}$/.test(input.wdaBundleId) || input.wdaBundleId==='com.example.ipadbridge.wda') throw new Error('Set a unique provisioned WDA bundle ID in the local config.');
  const deviceType=input.deviceType??"iPad";
  if(!["iPad","iPhone"].includes(deviceType))throw new Error("Explicit deviceType must be iPad or iPhone.");
  if(deviceType==="iPhone"&&!process.env.IPAD_BRIDGE_CONFIG&&path===join(homedir(),".config","ipad-bridge","local.json"))throw new Error("Use a separate explicit iPhone configuration.");
  return {stateDir,deviceType,wdaBundleId:input.wdaBundleId,folderTestLabel:input.folderTestLabel,inventoryFolderLabels:input.inventoryFolderLabels,movePlan:input.movePlan,extractionPlan:input.extractionPlan};
}
