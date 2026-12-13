import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {assetTreesMatch} from '../tools/file-tree.mjs';
test('mirror reuse needs exact bytes and complete file set, not size or mtime',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-asset-match-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const origin=path.join(root,'origin'),mirror=path.join(root,'mirror');
 fs.mkdirSync(origin);fs.mkdirSync(mirror);
 assert.equal(assetTreesMatch(origin,mirror),true);
 const a=path.join(origin,'a.wav'),b=path.join(mirror,'a.wav');
 fs.writeFileSync(a,'abcd');assert.equal(assetTreesMatch(origin,mirror),false);
 fs.copyFileSync(a,b);assert.equal(assetTreesMatch(origin,mirror),true);
 const old=fs.statSync(b);fs.writeFileSync(b,'abce');fs.utimesSync(b,old.atime,old.mtime);
 assert.equal(assetTreesMatch(origin,mirror),false);
 fs.copyFileSync(a,b);fs.writeFileSync(path.join(mirror,'extra.wav'),'x');assert.equal(assetTreesMatch(origin,mirror),false);
 fs.rmSync(path.join(mirror,'extra.wav'));assert.equal(assetTreesMatch(origin,mirror),true);
 fs.rmSync(mirror,{recursive:true});assert.equal(assetTreesMatch(origin,mirror),false);
});
test('asset mirror refuses linked roots or nested linked entries',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'mg-asset-link-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const origin=path.join(root,'origin'),mirror=path.join(root,'mirror');fs.mkdirSync(origin);fs.mkdirSync(mirror);
 const source=path.join(origin,'a');fs.writeFileSync(source,'x');
 try{fs.symlinkSync(source,path.join(mirror,'a'),'file');}catch(e){if(e.code==='EPERM'||e.code==='EACCES'){t.skip('symlink unavailable');return;}throw e;}
 assert.throws(()=>assetTreesMatch(origin,mirror),/Symlink/);
});
