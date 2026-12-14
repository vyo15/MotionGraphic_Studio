import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {assertSafeBytes,assertSafeEntries,redactSecrets,checkStaged,installHook} from '../tools/credential-security.mjs';
import {collectEntries,createZip} from '../tools/zip-core.mjs';
import {inspectZip,extractVerifiedZip,extractVerifiedZipSync} from '../tools/zip-preflight.mjs';
import {effectiveCloudMode} from '../tools/drive-archive.mjs';
import {createPortable,rotatePortable,openPortable} from '../tools/drive-portable-credential.mjs';
const fixture=t=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'mg-sec-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));return d;};
const write=(p,b)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b);};
const dummy={installed:{client_id:'fictional-test.apps.googleusercontent.com',client_secret:'fictional fixture secret'}};
const secret=['GOC','SPX-','test'.repeat(8)].join('');
test('secret gate refuses nested raw files, renamed OAuth JSON, high-confidence strings, and opaque ZIP; not plaintext in diagnostics',async t=>{
 for(const [p,b] of [['project/tools/credential/x.txt','ordinary'],['project/x.json',JSON.stringify(dummy)],['project/foo.txt',secret],['project/raw.zip',Buffer.from([0x50,0x4b,3,4])]])assert.throws(()=>assertSafeBytes(p,Buffer.from(b)),e=>e.message.includes('Credential gate')&&!e.message.includes(secret));
 const dir=fixture(t),source=path.join(dir,'plain.txt'),out=path.join(dir,'out.zip');write(source,JSON.stringify(dummy));await assert.rejects(createZip(await collectEntries([{absolute:source,name:'project/renamed.txt'}]),out),/structured secret/);assert.ok(!fs.existsSync(out));assert.equal(redactSecrets(secret),'[SECRET REDACTED]');assert.doesNotThrow(()=>assertSafeBytes('normal.txt',Buffer.from('OAuth API configuration documentation')));
});
test('Git stage guard reads index not worktree; hook installation preserves existing hooks',t=>{const root=fixture(t);const git=(...args)=>{const r=spawnSync('git',args,{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);};git('init','-q');const file=path.join(root,'innocent.txt');write(file,secret);git('add','innocent.txt');write(file,'safe worktree');assert.throws(()=>checkStaged(root),/Credential gate/);git('add','innocent.txt');assert.equal(checkStaged(root),1);assert.equal(installHook(root),true);assert.equal(installHook(root),false);write(path.join(root,'.git/hooks/pre-commit'),'custom hook');assert.throws(()=>installHook(root),/preserved/);assert.equal(fs.readFileSync(path.join(root,'.git/hooks/pre-commit'),'utf8'),'custom hook');});
test('policy stays required without connection and honors explicit offline choice; malformed policy fails closed',()=>{assert.equal(effectiveCloudMode({version:1,required:true},null,false),true);assert.equal(effectiveCloudMode({version:1,required:false},null,true),false);assert.equal(effectiveCloudMode(null,null,true),true);assert.equal(effectiveCloudMode(null,{enabled:true},false),true);assert.equal(effectiveCloudMode(null,{enabled:false},true),false);assert.throws(()=>effectiveCloudMode({version:2},null,false),/invalid/);});
test('portable rotation retains prior encrypted bytes, verifies new envelope, keeps raw input outside',t=>{const d=fixture(t),root=path.join(d,'master'),src=path.join(d,'source.json'),pw='fixture old alpha bravo charlie delta';fs.mkdirSync(root);write(src,JSON.stringify(dummy));const f=createPortable(root,src,pw),before=fs.readFileSync(f);const next={installed:{...dummy.installed,client_secret:'fictional replacement'}};write(src,JSON.stringify(next));const p2='fixture new alpha bravo charlie delta';const backup=rotatePortable(root,src,p2,path.join(d,'backup'));assert.deepEqual(fs.readFileSync(backup),before);assert.deepEqual(openPortable(root,p2),next.installed);assert.throws(()=>openPortable(root,pw),/salah atau/);assert.ok(fs.existsSync(src));assert.doesNotThrow(()=>assertSafeBytes('google-drive.portable.enc',fs.readFileSync(f),{git:true}));assert.throws(()=>assertSafeBytes('google-drive.portable.enc',fs.readFileSync(f)),/Credential gate/);});
test('ZIP preflight rejects local/central path mismatch and bounded extractor rejects declared-size lie',async t=>{const d=fixture(t),src=path.join(d,'source.txt'),zip=path.join(d,'clean.zip');write(src,'safe bytes '.repeat(1000));await createZip(await collectEntries([{absolute:src,name:'safe.txt'}]),zip);const good=inspectZip(zip);await extractVerifiedZip(zip,path.join(d,'valid'));assert.deepEqual(fs.readFileSync(path.join(d,'valid','safe.txt')),fs.readFileSync(src));const a=fs.readFileSync(zip);a[30]=0x78;const broken=path.join(d,'broken.zip');write(broken,a);assert.throws(()=>inspectZip(broken),/name mismatch/);const b=fs.readFileSync(zip),cd=b.readUInt32LE(b.length-22+16);b.writeUInt32LE(1,cd+24);const bomb=path.join(d,'size.zip');write(bomb,b);await assert.rejects(extractVerifiedZip(bomb,path.join(d,'bad')),/expanded beyond/);assert.equal(good.count,1);});

test('legacy required mode migrates independently of lost local connection; no network request',t=>{const home=fixture(t),cfg=path.join(home,'.motiongraphic-studio-drive','connection.json');write(cfg,JSON.stringify({client_id:dummy.installed.client_id,client_secret:dummy.installed.client_secret,refresh_token:'fixture',folderId:'fixture-folder',enabled:true}));const run=code=>spawnSync(process.execPath,['--input-type=module','-e',code],{cwd:path.resolve(import.meta.dirname,'..'),encoding:'utf8',env:{...process.env,HOME:home,USERPROFILE:home}});const r=run("import {migrateDrivePolicy,driveMode} from './tools/drive-archive.mjs';migrateDrivePolicy();console.log(driveMode());");assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/true/);fs.rmSync(cfg);const next=run("import {driveMode} from './tools/drive-archive.mjs';console.log(driveMode());");assert.equal(next.status,0,next.stderr);assert.match(next.stdout,/true/);});

test('UTF-16 LE/BE, BOM-less and config credentials fail closed; placeholders remain allowed',()=>{
 const text=JSON.stringify(dummy),le=Buffer.from(text,'utf16le'),be=Buffer.from(le).swap16();
 for(const b of [le,be,Buffer.concat([Buffer.from([255,254]),le]),Buffer.concat([Buffer.from([254,255]),be])])assert.throws(()=>assertSafeBytes('renamed.txt',b),/structured secret/);
 const line=['GOOGLE_CLIENT','_SECRET','=','fictional-nonstandard'].join('');assert.throws(()=>assertSafeBytes('settings.conf',Buffer.from(line)),/configuration secret/);assert.ok(!redactSecrets(line).includes('fictional-nonstandard'));
 assert.doesNotThrow(()=>assertSafeBytes('settings.example',Buffer.from(['GOOGLE_CLIENT','_SECRET=YOUR_SECRET'].join(''))));
});
test('DPAPI envelope and shared profile validation; mock provider is not Windows integration evidence',async()=>{
 const {sealLocal,unsealLocal}=await import('../tools/drive-local-protection.mjs');const {validateArchiveProfile,assertArchiveBinding}=await import('../tools/drive-archive.mjs');
 const doc={refresh_token:'fictional token'},protect=(mode,b)=>Buffer.from(Buffer.from(b,'base64').reverse()).toString('base64');const opts={platform:'win32',protect};const sealed=sealLocal(doc,opts);
 assert.equal(sealed.localProtection,'dpapi-current-user-v1');assert.deepEqual(unsealLocal(sealed,opts),doc);assert.throws(()=>unsealLocal(sealed,{platform:'linux'}),/DPAPI/);assert.throws(()=>sealLocal(doc,{...opts,protect:()=>{throw Error('failure');}}),/failure/);
 assert.deepEqual(sealLocal(doc,{platform:'linux'}),doc);assert.equal(validateArchiveProfile({version:1,required:true,folderId:'folder-test'}).folderId,'folder-test');assert.throws(()=>validateArchiveProfile({version:1,required:false,folderId:'folder-test'}),/profile invalid/);assert.throws(()=>assertArchiveBinding('folder-test','other'),/folder differs/);
});

test('pre-push checks intermediate committed secrets and non-fast-forward updates, preserves custom hooks',async t=>{
 const {checkOutgoing,installPushHook,pushHookStatus}=await import('../tools/credential-security.mjs');const root=fixture(t);const g=(...args)=>{const r=spawnSync('git',args,{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r.stdout.trim();};
 g('init','-q');g('config','user.email','fixture@example.test');g('config','user.name','Fixture');write(path.join(root,'file.txt'),'safe base');g('add','.');g('commit','-qm','base');const base=g('rev-parse','HEAD');
 write(path.join(root,'file.txt'),secret);g('add','.');g('commit','-qm','unsafe intermediate');write(path.join(root,'file.txt'),'safe final');g('add','.');g('commit','-qm','remove secret');const tip=g('rev-parse','HEAD');const line=(local,remote)=>`refs/heads/main ${local} refs/heads/main ${remote}\n`;
 assert.throws(()=>checkOutgoing(root,line(tip,base)),/Credential gate/);assert.throws(()=>checkOutgoing(root,line(base,tip)),/non-fast-forward/);assert.throws(()=>checkOutgoing(root,line('0'.repeat(base.length),base)),/deletion/);
 assert.deepEqual(checkOutgoing(root,line(base,'0'.repeat(base.length))),{commits:1,blobs:1});assert.equal(installPushHook(root),true);assert.equal(installPushHook(root),false);assert.equal(pushHookStatus(root),'INSTALLED');write(path.join(root,'.git/hooks/pre-push'),'custom');assert.throws(()=>installPushHook(root),/preserved/);assert.equal(fs.readFileSync(path.join(root,'.git/hooks/pre-push'),'utf8'),'custom');
});

test('migration Git overview detects ignored project assets and local changes without fetching',async t=>{
 const {gitPortabilityStatus}=await import('../tools/credential-security.mjs');const root=fixture(t);const g=(...args)=>{const r=spawnSync('git',args,{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);};g('init','-q');g('config','user.email','fixture@example.test');g('config','user.name','Fixture');write(path.join(root,'.gitignore'),'*.mp4\n');write(path.join(root,'tracked.txt'),'base');g('add','.');g('commit','-qm','base');write(path.join(root,'tracked.txt'),'edit');write(path.join(root,'untracked.txt'),'local');write(path.join(root,'projects/demo/final.mp4'),'fixture');const v=gitPortabilityStatus(root);assert.equal(v.status,'LOCAL_ONLY');assert.equal(v.trackedChanges,1);assert.equal(v.untracked,1);assert.equal(v.ignoredProjectFiles,1);assert.equal(v.ahead,null);assert.equal(v.remote,'NOT_FETCHED_OR_VERIFIED');
});

test('confirmed sync of clean committed upstream verifies remote; dirty and divergent branches blocked',async t=>{
 const {syncCurrentBranch}=await import('../tools/credential-security.mjs');const d=fixture(t),root=path.join(d,'work'),remote=path.join(d,'remote.git'),other=path.join(d,'other');fs.mkdirSync(root);
 const g=(cwd,...args)=>{const r=spawnSync('git',args,{cwd,encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r.stdout.trim();};
 g(d,'init','--bare','-q',remote);g(root,'init','-q','-b','main');g(root,'config','user.email','fixture@example.invalid');g(root,'config','user.name','Fixture');write(path.join(root,'a.txt'),'one');g(root,'add','a.txt');g(root,'commit','-qm','initial');g(root,'remote','add','origin',remote);g(root,'push','-qu','origin','main');g(d,'clone','-q','-b','main',remote,other);g(other,'config','user.email','fixture@example.invalid');g(other,'config','user.name','Fixture');
 assert.throws(()=>syncCurrentBranch(root),/confirmation/);assert.equal(syncCurrentBranch(root,{confirmed:true}).status,'SKIP');write(path.join(root,'a.txt'),'two');assert.throws(()=>syncCurrentBranch(root,{confirmed:true}),/not clean/);g(root,'add','a.txt');g(root,'commit','-qm','second');const pushed=syncCurrentBranch(root,{confirmed:true});assert.equal(pushed.status,'PUSHED');assert.equal(g(d,'--git-dir='+remote,'rev-parse','refs/heads/main'),pushed.commit);
 g(other,'pull','--ff-only');write(path.join(other,'a.txt'),'remote revision');g(other,'add','a.txt');g(other,'commit','-qm','remote');g(other,'push');write(path.join(root,'a.txt'),'local divergent');g(root,'add','a.txt');g(root,'commit','-qm','local');assert.throws(()=>syncCurrentBranch(root,{confirmed:true}),/non-fast-forward/);assert.notEqual(g(d,'--git-dir='+remote,'rev-parse','refs/heads/main'),g(root,'rev-parse','HEAD'));
});

test('automatic Git guard only installs missing hooks in real checkout, preserves custom hook and parent repo',async t=>{
 const {ensureGitGuards}=await import('../tools/credential-security.mjs');const root=fixture(t);const git=(...args)=>{const result=spawnSync('git',args,{cwd:root,encoding:'utf8'});assert.equal(result.status,0,result.stderr);};git('init','-q');const child=path.join(root,'nested');fs.mkdirSync(child);assert.equal(ensureGitGuards(child).status,'NOT A GIT CHECKOUT');assert.ok(!fs.existsSync(path.join(root,'.git/hooks/pre-push')));write(path.join(root,'.git/hooks/pre-commit'),'custom');const first=ensureGitGuards(root);assert.equal(first.status,'REVIEW REQUIRED');assert.equal(first.prePush,'INSTALLED');assert.equal(fs.readFileSync(path.join(root,'.git/hooks/pre-commit'),'utf8'),'custom');fs.unlinkSync(path.join(root,'.git/hooks/pre-commit'));assert.equal(ensureGitGuards(root).status,'READY');assert.equal(ensureGitGuards(root).status,'READY');git('config','core.hooksPath','custom-hooks');assert.equal(ensureGitGuards(root).status,'REVIEW REQUIRED');assert.ok(!fs.existsSync(path.join(root,'custom-hooks')));
});

test('sync ZIP adapter shares bounded CRC checks and never overwrites a destination',async t=>{
 const d=fixture(t),src=path.join(d,"source's file.txt"),zip=path.join(d,"archive's file.zip"),dest=path.join(d,"new payload's folder");write(src,'verified bytes '.repeat(200));
 await createZip(await collectEntries([{absolute:src,name:'safe.txt'}]),zip);
 extractVerifiedZipSync(zip,dest);assert.deepEqual(fs.readFileSync(path.join(dest,'safe.txt')),fs.readFileSync(src));
 assert.throws(()=>extractVerifiedZipSync(zip,dest),/EEXIST/);assert.deepEqual(fs.readFileSync(path.join(dest,'safe.txt')),fs.readFileSync(src));
 const b=fs.readFileSync(zip),cd=b.readUInt32LE(b.length-22+16);b.writeUInt32LE((b.readUInt32LE(cd+16)^1)>>>0,cd+16);
 const corrupt=path.join(d,'bad-crc.zip');write(corrupt,b);assert.throws(()=>extractVerifiedZipSync(corrupt,path.join(d,'corrupt')),/CRC mismatch/);
});

test('Git root check uses the physical checkout, including Windows path aliases, never its nested child',async t=>{
 const {ensureGitGuards}=await import('../tools/credential-security.mjs');const d=fixture(t),root=path.join(d,'Mixed Case Checkout');fs.mkdirSync(root);
 const init=spawnSync('git',['init','-q'],{cwd:root,encoding:'utf8'});assert.equal(init.status,0,init.stderr);
 const native=fs.realpathSync.native(root),child=path.join(root,'nested');fs.mkdirSync(child);
 assert.equal(ensureGitGuards(child).status,'NOT A GIT CHECKOUT');assert.equal(ensureGitGuards(native).status,'READY');
 if(process.platform==='win32')assert.equal(ensureGitGuards(native.replace('Mixed Case Checkout','mixed case checkout')).status,'READY');
});
