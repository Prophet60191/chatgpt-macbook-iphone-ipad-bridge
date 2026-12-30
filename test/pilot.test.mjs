import test from 'node:test';
import assert from 'node:assert/strict';
import {selectIpad, selectDevice, summarizeDevice, normalizeApps} from '../pilot.mjs';
const d={identifier:'private-test-id', hardwareProperties:{deviceType:'iPad',marketingName:'Test physical iPad',reality:'physical'},deviceProperties:{osVersionNumber:'26.1'},connectionProperties:{pairingState:'paired',transportType:'wired',tunnelState:'disconnected'}};
test('matches only the intended paired iPad and never exposes identifier in status',()=>{assert.equal(selectIpad([d,{hardwareProperties:{deviceType:'iPhone'}},{...d,hardwareProperties:{...d.hardwareProperties,reality:'simulated'}}]),d);assert.equal(summarizeDevice(d).identifier,undefined);assert.throws(()=>selectIpad([]));assert.throws(()=>selectIpad([d,d]));});
test('app list strips all extra fields and sorts names',()=>{assert.deepEqual(normalizeApps({apps:[{name:'Zeta',bundleIdentifier:'test.z',dataContainer:'/private/path'},{name:'Alpha',bundleIdentifier:'test.a',groups:['private']},{name:'ignored'}]}),[{name:'Alpha',bundleId:'test.a'},{name:'Zeta',bundleId:'test.z'}]);assert.throws(()=>normalizeApps({}));});

test("wireless selection requires the previously pinned physical device",()=>{const w={...d,hardwareProperties:{...d.hardwareProperties,udid:"test-udid"},connectionProperties:{...d.connectionProperties,transportType:"localNetwork"}};assert.throws(()=>selectIpad([w]));assert.equal(selectIpad([w],{identifier:d.identifier,udid:"test-udid"}),w);assert.throws(()=>selectIpad([w],{identifier:d.identifier,udid:"other"}));});

test('iPhone and iPad pins are isolated; wired first pin and no implicit type fallback',()=>{
 const phone={...d,identifier:'phone-id',hardwareProperties:{...d.hardwareProperties,deviceType:'iPhone',udid:'phone-test'}};
 const tablet={...d,hardwareProperties:{...d.hardwareProperties,udid:'tablet-test'}};
 assert.equal(selectDevice([phone,tablet],'iPhone'),phone);
 assert.equal(selectDevice([phone,tablet],'iPad'),tablet);
 const pin={identifier:'phone-id',udid:'phone-test',deviceType:'iPhone'};
 assert.equal(selectDevice([phone,tablet],'iPhone',pin),phone);
 assert.throws(()=>selectDevice([phone,tablet],'iPad',pin));
 assert.throws(()=>selectDevice([phone], 'iPhone',{identifier:'phone-id',udid:'phone-test'}));
 assert.throws(()=>selectDevice([phone], 'iPhone',{...pin,udid:'different'}));
});
