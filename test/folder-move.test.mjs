import test from 'node:test';
import assert from 'node:assert/strict';
import {folderDropActions,validateMovePlan,folderExtractionActions,validateExtractionPlan} from '../folder-move.mjs';
test('explicit source and destination are required',()=>{
 assert.deepEqual(validateMovePlan({appLabel:'Example App',destinationFolderLabel:'Example Folder'}),{appLabel:'Example App',destinationFolderLabel:'Example Folder',destinationHoldMs:4500});
 assert.throws(()=>validateMovePlan({appLabel:'Example App'}));
 assert.throws(()=>validateMovePlan({appLabel:'Example',destinationFolderLabel:'Example'}));
});
test('element-relative gesture reproduces the successful hold, drag, hold, release',()=>{
 const [finger]=folderDropActions('source-id','destination-id').actions;
 assert.equal(finger.parameters.pointerType,'touch');
 assert.deepEqual(finger.actions,[
  {type:'pointerMove',duration:0,origin:{'element-6066-11e4-a52e-4f735466cecf':'source-id'},x:0,y:0},
  {type:'pointerDown',button:0},{type:'pause',duration:1000},
  {type:'pointerMove',duration:400,origin:{'element-6066-11e4-a52e-4f735466cecf':'destination-id'},x:0,y:0},
  {type:'pause',duration:4500},{type:'pointerUp',button:0}
 ]);
 assert.throws(()=>folderDropActions('same','same'));assert.throws(()=>folderDropActions('','target'));
});

test('fast hold options are explicit; unverified timing is rejected',()=>{
 for(const duration of [200,500,1000,4500]){
  assert.equal(folderDropActions('source-id','destination-id',duration).actions[0].actions[4].duration,duration);
  assert.equal(validateMovePlan({appLabel:'Example App',destinationFolderLabel:'Example Folder',destinationHoldMs:duration}).destinationHoldMs,duration);
 }
 assert.throws(()=>folderDropActions('source','target',100));
 assert.throws(()=>validateMovePlan({appLabel:'Example App',destinationFolderLabel:'Example Folder',destinationHoldMs:100}));
});

test('extraction requires bounded explicit element-relative offset and preserves exact timing',()=>{
 const data=folderExtractionActions('source',{x:-400,y:0}).actions[0].actions;
 assert.deepEqual(data[3],{type:'pointerMove',duration:500,origin:{'element-6066-11e4-a52e-4f735466cecf':'source'},x:-400,y:0});
 assert.equal(data[2].duration,1000);assert.equal(data[4].duration,2500);
 assert.throws(()=>folderExtractionActions('source',{x:1000,y:0}));
 assert.throws(()=>folderExtractionActions('source',{x:0,y:0}));
 assert.throws(()=>validateExtractionPlan({appLabel:'A',sourceFolderLabel:'B',offsets:[]}));
 assert.equal(validateExtractionPlan({appLabel:'A',sourceFolderLabel:'B',offsets:[{x:-400,y:0},{x:-400,y:0}]}).offsets.length,2);
});
