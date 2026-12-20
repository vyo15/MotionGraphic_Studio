#!/usr/bin/env node
/** Project/archive lifecycle using one external backup root. No automatic project removal. */
import { projectFolders, projectDirectory, parseProjectPath, assertProjectDestination } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, readCatalog } from './menu-helper.mjs';
import { ensureExportDirs, timestamp } from './export-paths.mjs';
import { acquireProductionLock, enterWorkspace } from './production-lock.mjs';
import { completionStatus } from './project-completion.mjs';
import { tryQaLease } from './spatial-queue.mjs';
import {assertSafeTree,assertSafeFile,sensitivePath} from './credential-security.mjs';
import { inspectAudio, hashAudio } from './audio-inventory.mjs';
import {assetInventory,regularFilesMatch} from './file-tree.mjs';
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const need = (v, msg) => { if (!v)
    throw Error(msg); };
const json = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n', { flag: 'wx' });
const inside = (root, f) => { const r = path.relative(root, f); return r === '' || (!path.isAbsolute(r) && r !== '..' && !r.startsWith('..' + path.sep)); };
function regularTree(root, hasher=hashAudio) { const entries = {}; const dirs = []; const folded = new Set(); function walk(d) { need(fs.lstatSync(d).isDirectory() && !fs.lstatSync(d).isSymbolicLink(), 'Unsafe directory: ' + d); for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const f = path.join(d, e.name), r = path.relative(root, f).replaceAll('\\', '/');
    need(!e.isSymbolicLink() && !/[<>:"|?*\\\x00-\x1f]/.test(e.name) && !/[. ]$/.test(e.name) && !folded.has(r.toLowerCase()), 'Unsafe/case-colliding path: ' + r);
    folded.add(r.toLowerCase());
    if (e.isDirectory()) {
        dirs.push(r);
        walk(f);
    }
    else {
        need(e.isFile(), 'Nonregular file ' + f);
        entries[r] = { bytes: fs.statSync(f).size, sha256: hasher(f) };
    }
} } walk(root); return { dirs, files: entries }; }
function external(root, dest) { const d = path.resolve(dest); need(!inside(root, d), 'Archive must be outside Master'); fs.mkdirSync(d, { recursive: true }); const real = fs.realpathSync(d); need(!inside(fs.realpathSync(root), real), 'Archive resolves inside Master'); need(!fs.lstatSync(d).isSymbolicLink(), 'Archive symlink rejected'); return real; }
function copyTree(source, dest, proof) { need(!fs.existsSync(dest), 'Destination exists'); fs.cpSync(source, dest, { recursive: true, errorOnExist: true, force: false }); need(same(regularTree(dest), proof) && same(regularTree(source), proof), 'Copy verification failed or source changed'); }
function manifest(dir) { const m = read(path.join(dir, 'motiongraphic-video.json')); need(/^[a-z][a-z0-9-]{1,48}$/.test(m.slug) && /^[A-Z][A-Za-z0-9]{2,80}$/.test(m.id), 'Invalid project identity'); return m; }
export function finalClaim(dir) { try {
    return /^(final-approved|final-acc|published)$/i.test(read(path.join(dir, 'PRODUCTION-STATE.json')).fullVideoApproval);
}
catch {
    return false;
} }
function coreSources(root) { return ['package.json', 'package-lock.json', 'tsconfig.json', 'SETUP-WINDOWS.bat', '.gitattributes', '.gitignore', 'src', 'tools', 'contracts', 'templates', 'docs', 'library/fonts', 'library/sfx', 'README.md', 'AGENTS.md', 'PRODUCTION-RULES.md', 'CHATGPT-READ-FIRST.md', 'CHATGPT-HISTORY.md'].filter(f => fs.existsSync(path.join(root, f))); }
function coreProof(root) { const result = {}; for (const r of coreSources(root)) {
    const f = path.join(root, r), s = fs.lstatSync(f);
    need(!s.isSymbolicLink(), 'Unsafe core ' + r);
    if (s.isDirectory()) {
        const tree = regularTree(f);
        if (r === 'src')
            delete tree.files['Root.tsx'];
        result[r] = tree;
    }
    else
        result[r] = { bytes: s.size, sha256: hashAudio(f) };
} return result; }
function storeCore(root, store) { for(const rel of coreSources(root)){const f=path.join(root,rel);if(fs.lstatSync(f).isDirectory())assertSafeTree(f);else assertSafeFile(f,rel);} const proof = coreProof(root), id = digest(proof), base = path.join(store, 'EngineSnapshots'), target = path.join(base, id); fs.mkdirSync(base, { recursive: true }); if (fs.existsSync(target)) {
    need(same(coreProof(target), proof), 'Engine snapshot corrupt');
    return id;
} const stage = fs.mkdtempSync(path.join(base, '.stage-')); try {
    for (const r of coreSources(root)) {
        const src = path.join(root, r), dst = path.join(stage, r);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.cpSync(src, dst, { recursive: true, errorOnExist: true, force: false, filter: f => f !== path.join(root, 'src/Root.tsx') });
    }
    need(same(coreProof(stage), proof) && same(coreProof(root), proof), 'Core copy changed');
    fs.renameSync(stage, target);
    return id;
}
finally {
    fs.rmSync(stage, { recursive: true, force: true });
} }
export function verifyEngineSnapshot(folder, engineId) { need(/^[a-f0-9]{64}$/.test(engineId) && fs.existsSync(folder) && fs.lstatSync(folder).isDirectory() && !fs.lstatSync(folder).isSymbolicLink() && digest(coreProof(folder)) === engineId, 'Required engine snapshot missing/corrupt'); return engineId; }
export function verifyArchive(folder) { const f = path.resolve(folder); need(fs.lstatSync(f).isDirectory() && !fs.lstatSync(f).isSymbolicLink(), 'Unsafe archive'); const m = read(path.join(f, 'archive-manifest.json')); need(m.schemaVersion === 1 && m.generator === 'project-storage-v1' && /^[a-f0-9]{64}$/.test(m.engineId), 'Invalid archive manifest'); if(m.projectDir!==undefined)need(parseProjectPath(m.projectDir)?.slug===m.slug,'Invalid archived project location'); const project = path.join(f, 'project'), actual = manifest(project); need(actual.id === m.id && actual.slug === m.slug && same(regularTree(project), m.projectProof), 'Archive project bytes/identity mismatch'); const core = path.join(path.dirname(path.dirname(f)), 'EngineSnapshots', m.engineId); verifyEngineSnapshot(core, m.engineId); return m; }
// Local restore provenance, outside production source/ACC. Bound to the workspace path;
// copying this pointer to a new PC does not silently authorize overwrite there.
function lineagePath(root,store,id){return path.join(store,'ArchiveLineage',digest([fs.realpathSync(root),id])+'.json');}
function parentProof(folder){const m=verifyArchive(folder);return {key:path.basename(folder),manifestSha256:hashAudio(path.join(folder,'archive-manifest.json')),projectSha256:digest(m.projectProof),id:m.id,slug:m.slug};}
function readParent(root,store,id){const f=lineagePath(root,store,id);if(!fs.existsSync(f))return null;need(!fs.lstatSync(f).isSymbolicLink()&&fs.lstatSync(f).isFile()&&!fs.lstatSync(path.dirname(f)).isSymbolicLink(),'Unsafe restore lineage');const p=read(f);need(p.id===id&&typeof p.key==='string'&&/^[a-z][a-z0-9-]{1,48}-\d{8}-\d{6}-[a-f0-9]{8}$/.test(p.key),'Invalid restore lineage');need(same(p,parentProof(path.join(store,'ArchivedProjects',p.key))),'Restore lineage archive changed or missing');return p;}
function writeParent(root,folder,id){const store=path.dirname(path.dirname(path.resolve(folder))),f=lineagePath(root,store,id),dir=path.dirname(f);fs.mkdirSync(dir,{recursive:true});need(!fs.lstatSync(dir).isSymbolicLink(),'Unsafe restore lineage directory');const tmp=f+'.'+randomUUID();try{json(tmp,parentProof(folder));fs.renameSync(tmp,f);}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}}
/** A verified cloud checkpoint can advance the local ancestry without removing active source. */
export function verifyActiveCheckpoint(root,archive){const m=verifyArchive(archive);need(m.storageDecision?.disposition==='active-checkpoint','Not an active checkpoint');const dir=projectDirectory(root,m.slug);need(same(regularTree(dir),m.projectProof),'Active source differs from checkpoint');return m;}
export function recordActiveCheckpoint(root,archive){const m=verifyActiveCheckpoint(root,archive);writeParent(root,archive,m.id);return m;}
export function assertArchiveParent(candidate,previousFolder){const parent=parentProof(previousFolder);need(same(candidate.parentArchive,parent),'Archive ancestry unknown or stale; restore/reconcile the latest verified cloud archive before replacing (local source retained)');return parent;}
function sync(root) { const r = spawnSync(process.execPath, [path.join(root, 'tools/sync-projects.mjs')], { cwd: root, stdio: 'inherit', timeout: 120000, windowsHide: true }); if (r.status !== 0)
    throw Error('Sync failed: ' + (r.error?.message ?? r.status)); }
function checkRegistered(root, slug, id, present) { const v = read(path.join(root, 'library/catalog.json')).videos; need(v.some(x => x.slug === slug && x.id === id) === present, 'Catalog not updated'); }
function operation(root, fn) { const unlock = enterWorkspace(root); let audio, qa; try {
    audio = acquireProductionLock(root, 'vo-asr');
    qa = tryQaLease(root, 'storage');
    need(qa, 'QA/render busy; close Studio and wait for completion');
    return fn();
}
finally {
    qa?.release();
    audio?.();
    unlock();
} }
export function archiveProject({ root, store, slug, confirmed = false, disposition = "final-acc", syncFn = sync, beforeRemove = null, retainActive = false }) {
    need(confirmed, 'Explicit archive confirmation required');
    need(['final-acc','operator-finished','operator-published','active-checkpoint'].includes(disposition)&&retainActive===(disposition==='active-checkpoint'), 'Invalid archive disposition/checkpoint mode');
    const manual = disposition !== 'final-acc';
    need(/^[a-z][a-z0-9-]{1,48}$/.test(slug), 'Invalid slug');
    return operation(root, () => {
        store = external(root, store);
        const source = projectDirectory(root,slug);
        need(inside(root, fs.realpathSync(source)) && !fs.lstatSync(source).isSymbolicLink(), 'Unsafe project path');
        let m = manifest(source);
        need(m.slug === slug, 'Project slug mismatch');
        if (!manual) need(finalClaim(source), 'Project has no FINAL ACC claim; archive not performed');
        syncFn(root);
        m = manifest(source);
        checkRegistered(root, slug, m.id, true);
        const state = read(path.join(source, 'PRODUCTION-STATE.json'));
        const completion = completionStatus(root, store, slug);
        if (!manual) {
            need(finalClaim(source), 'FINAL ACC changed during sync');
            need(state.finalCompletion ? completion.status === 'COMPLETED' : completion.status === 'FINAL ACC LEGACY', 'Archive blocked: ' + completion.status + ' ' + (completion.reason ?? 'review current HQ first'));
        }
        // Storage-only confirmation never changes production state or claims QA/FINAL ACC.
        const storageDecision = { disposition, confirmedAt: new Date().toISOString(), productionStatus: completion.status, publication: disposition === 'operator-published' ? 'OPERATOR_DECLARED' : 'NOT_ASSERTED' };

        assertSafeTree(source);
        const proof = regularTree(source), engineId = storeCore(root, store), base = path.join(store, 'ArchivedProjects'), parentArchive=readParent(root,store,m.id);
        fs.mkdirSync(base, { recursive: true });
        // A cloud retry may reuse an identical verified local archive. No old backup is overwritten.
        let target;
        if (beforeRemove||retainActive) {
            for (const e of fs.readdirSync(base, {withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
                if (!e.isDirectory() || !e.name.startsWith(slug + '-')) continue;
                const f = path.join(base,e.name); let prior;
                try { prior = read(path.join(f,'archive-manifest.json')); } catch { continue; }
                if (prior.id === m.id && (prior.projectDir??'projects/'+slug)===path.relative(root,source).replaceAll('\\','/') && prior.engineId === engineId && prior.storageDecision?.disposition === disposition && (same(prior.parentArchive??null,parentArchive)||retainActive&&parentArchive?.key===e.name) && same(prior.projectProof,proof)) {
                    verifyArchive(f); target = f; break;
                }
            }
        }
        if (!target) {
            const name = slug + '-' + timestamp() + '-' + randomUUID().slice(0, 8), stage = fs.mkdtempSync(path.join(base, '.stage-'));
            target = path.join(base, name);
            try {
                copyTree(source, path.join(stage, 'project'), proof);
                json(path.join(stage, 'archive-manifest.json'), { schemaVersion: 1, generator: 'project-storage-v1', id: m.id, slug, title: m.title, engineId, createdAt: new Date().toISOString(), projectProof: proof, projectDir:path.relative(root,source).replaceAll('\\','/'), storageDecision, ...(parentArchive?{parentArchive}:{}) });
                fs.renameSync(stage, target);
                verifyArchive(target);
            }
            finally {
                fs.rmSync(stage, { recursive: true, force: true });
            }
        }
        if (beforeRemove) { const result = beforeRemove(target); need(!result?.then, 'Cloud guard must complete synchronously'); verifyArchive(target); }
        if(retainActive){need(same(regularTree(source),proof),'Active source changed during checkpoint');return target;}
        // Existing sync missing-project guard recognizes a verified temporary soft-delete. Original
        // bytes stay in local staging until registry succeeds; external copy is never overwritten.
        const trash = path.join(root, 'library/sampah');
        fs.mkdirSync(trash, { recursive: true });
        const pending = fs.mkdtempSync(path.join(trash, 'archive-pending-'));
        const moved = path.join(pending, 'project');
        let committed = false;
        try {
            need(same(regularTree(source), proof), 'Source changed after backup');
            if (!manual && state.finalCompletion) need(completionStatus(root, store, slug).status === 'COMPLETED', 'Completion became stale after backup');
            json(path.join(pending, 'restore.json'), { type: 'folder', video: { id: m.id, slug, title: m.title }, projectDir: path.relative(root,source).replaceAll('\\','/') });
            fs.renameSync(source, moved);
            syncFn(root);
            checkRegistered(root, slug, m.id, false);
            verifyArchive(target);
            need(same(regularTree(moved), proof), 'Staged original changed; retain for recovery');
            committed = true;
            fs.rmSync(pending, { recursive: true, force: true });
            if(parentArchive){try{fs.unlinkSync(lineagePath(root,store,m.id));}catch(e){console.warn('[ARCHIVE] Restore lineage pointer not cleared; review before next restore: '+e.code);}}
            return target;
        }
        catch (e) {
            if (!committed && fs.existsSync(moved) && !fs.existsSync(source)) {
                fs.renameSync(moved, source);
                try {
                    syncFn(root);
                }
                catch (rollback) {
                    throw Error(e.message + '; rollback sync failed, source restored and backup retained: ' + rollback.message);
                }
            }
            throw e;
        }
        finally {
            if (!committed && !fs.existsSync(moved))
                fs.rmSync(pending, { recursive: true, force: true });
        }
    });
}
/** No automatic engine migration: docs/ignore changes alone may be accepted explicitly. */
export function archiveCompatibility(root,folder){
 const m=verifyArchive(folder),snapshot=path.join(path.dirname(path.dirname(path.resolve(folder))),'EngineSnapshots',m.engineId),current=coreProof(root),archived=coreProof(snapshot);
 if(digest(current)===m.engineId)return {status:'EXACT',engineId:m.engineId,changed:[]};
 const changed=[...new Set([...Object.keys(current),...Object.keys(archived)])].filter(k=>!same(current[k],archived[k]));
 const changedFiles=[];for(const k of changed){const a=current[k],b=archived[k];if(a?.files||b?.files){for(const f of new Set([...Object.keys(a?.files??{}),...Object.keys(b?.files??{})]))if(!same(a?.files?.[f],b?.files?.[f]))changedFiles.push(k+'/'+f);if(!same(a?.dirs,b?.dirs))changedFiles.push(k+' [directories]');}else changedFiles.push(k);}
 const metadata=new Set(['docs','README.md','AGENTS.md','PRODUCTION-RULES.md','CHATGPT-READ-FIRST.md','CHATGPT-HISTORY.md','.gitignore','.gitattributes']);
 // Narrow operational allowlist: no production source, dependency, contracts, sync implementation or shared asset changes.
 const operational=new Set(['tools/drive-archive.mjs','tools/drive-local-protection.mjs','tools/drive-portable-credential.mjs','tools/credential-security.mjs','tools/project-storage.mjs','tools/studio-menu.mjs','tools/studio-check.mjs','tools/studio-preflight.mjs','tools/studio-session-backup.mjs','tools/zip-core.mjs','tools/zip-preflight.mjs','tools/list-videos.mjs','tools/zip-video.mjs','tools/prepare-studio.mjs','tools/preview-candidate.mjs']);
 // Canonical doc SHA updates are metadata only if every other capability field is unchanged.
 const capabilityHashesOnly=()=>{try{const a=read(path.join(root,'contracts/studio-capabilities.json')),b=read(path.join(snapshot,'contracts/studio-capabilities.json'));if(!a.creativeModuleIntegrity?.modules||!b.creativeModuleIntegrity?.modules)return false;if(!same(Object.keys(a.creativeModuleIntegrity.modules).sort(),Object.keys(b.creativeModuleIntegrity.modules).sort()))return false;for(const v of [a,b])v.creativeModuleIntegrity.modules=Object.keys(v.creativeModuleIntegrity.modules).sort();return same(a,b);}catch{return false;}};
 const metadataOnly=changed.every(k=>metadata.has(k));const operationalOnly=changedFiles.length>0&&changedFiles.every(f=>metadata.has(f.split('/')[0])||operational.has(f)||f==='contracts/studio-capabilities.json'&&capabilityHashesOnly());
 return {status:metadataOnly?'METADATA_ONLY_CANDIDATE':operationalOnly?'OPERATIONAL_ONLY_CANDIDATE':'INCOMPATIBLE',engineId:m.engineId,changed,changedFiles,snapshot};
}
function validateRestoredWorkspace(root){const r=spawnSync(process.execPath,[path.join(root,'tools/studio-check.mjs')],{cwd:root,stdio:'inherit',timeout:300000,windowsHide:true});need(r.status===0&&!r.error,'Restored workspace static gate failed; archive retained');}
export function restoreArchive({ root, folder, syncFn = sync, allowMetadataOnly = false, allowOperationalOnly = false, validateFn = validateRestoredWorkspace }) {
    return operation(root, () => {
        const m = verifyArchive(folder);
        need(!inside(root, path.resolve(folder)), 'Restore archive must be outside Master');
        const compat=archiveCompatibility(root,folder);
        need(compat.status==='EXACT'||allowMetadataOnly&&compat.status==='METADATA_ONLY_CANDIDATE'||allowOperationalOnly&&compat.status==='OPERATIONAL_ONLY_CANDIDATE','Engine snapshot differs ('+compat.status+': '+compat.changed.join(', ')+'); use compatible Master from EngineSnapshots; no implicit migration');
        assertSafeTree(path.join(folder,'project'));
        const relative=m.projectDir??'projects/'+m.slug;
        need(parseProjectPath(relative)?.slug===m.slug,'Invalid archive project path');
        const target=assertProjectDestination(root,relative);
        need(!fs.existsSync(target)&&!projectFolders(root).some(p=>p.name===m.slug), 'Project slug already exists');
        const ids = read(path.join(root, 'library/catalog.json')).videos;
        need(!ids.some(v => v.id === m.id || v.slug === m.slug), 'ID/slug conflict');
        for (const e of projectFolders(root)) if(fs.existsSync(e.manifest)) need(manifest(e.dir).id!==m.id,'Project ID conflict');
        const trash = path.join(root, 'library/sampah');
        fs.mkdirSync(trash, { recursive: true });
        const stage = fs.mkdtempSync(path.join(trash, 'restore-pending-'));
        const candidate = path.join(stage, 'project');
        let installed = false;
        try {
            copyTree(path.join(folder, 'project'), candidate, m.projectProof);
            fs.mkdirSync(path.dirname(target),{recursive:true});
            fs.renameSync(candidate, target);
            installed = true;
            syncFn(root);
            checkRegistered(root, m.slug, m.id, true);
            if(compat.status==='OPERATIONAL_ONLY_CANDIDATE')validateFn(root);
            need(same(regularTree(target), m.projectProof), 'Sync changed restored project; stop and preserve archive');
            writeParent(root,folder,m.id);
            return target;
        }
        catch (e) {
            if (installed && fs.existsSync(target)) { // Preserve the restored/possibly modified copy for manual recovery, never delete it.
                fs.renameSync(target, candidate);
                json(path.join(stage, 'restore.json'), { type: 'folder', video: { id: m.id, slug: m.slug, title: m.title }, projectDir: relative });
                try {
                    syncFn(root);
                }
                catch (rollback) {
                    throw Error(e.message + '; rollback sync failed; recovery copy ' + candidate + '; ' + rollback.message);
                }
                throw Error(e.message + '; recovery copy ' + candidate);
            }
            throw e;
        }
        finally {
            if (!fs.existsSync(candidate))
                fs.rmSync(stage, { recursive: true, force: true });
        }
    });
}
// Logical file bytes, not allocated disk space. Do not follow linked folders,
 // including a linked ancestor (e.g. library/ or public/).
function storageBytes(root,relative){
 let current=root;
 for(const part of relative.split('/')){
  current=path.join(current,part);
  try{if(fs.lstatSync(current).isSymbolicLink())return 0;}catch(e){if(e.code==='ENOENT'||e.code==='ENOTDIR')return 0;throw e;}
 }
 const sum=f=>{const st=fs.lstatSync(f);if(st.isSymbolicLink())return 0;if(st.isFile())return st.size;if(!st.isDirectory())return 0;return fs.readdirSync(f).reduce((n,x)=>n+sum(path.join(f,x)),0);};
 return sum(current);
}
export function storageOverview(root) {
 const dirs=['projects','library/sfx','library/fonts','library/backups','library/sampah','tmp','node_modules','.git','public/videos','qa-out','exports','.cache','.remotion','out'];
 const groups=dirs.map(file=>({file,bytes:storageBytes(root,file)}));
 const breakdown=[{file:'node_modules/.remotion',parent:'node_modules',bytes:storageBytes(root,'node_modules/.remotion')}];
 return {groups,breakdown,projects:projectFolders(root).map(e=>({slug:e.name,bytes:storageBytes(root,e.relative),finalClaim:finalClaim(e.dir)}))};
}
/** Independent read-only mirror comparison. No sync, repair, unlink or automatic ACC.
 * An absent/stale mirror is evidence, not authorization to remove local data. */
export function generatedMirrorAudit(root){
 const base=path.join(root,'public/videos'),projects=[],extraRoots=[];
 const parent=path.join(root,'public');
 if(fs.existsSync(parent)&&(fs.lstatSync(parent).isSymbolicLink()||!fs.lstatSync(parent).isDirectory()))throw Error('Unsafe public directory');
 const mirror=assetInventory(base),folders=projectFolders(root);
 const known=new Set(folders.map(p=>p.name));
 if(mirror)for(const entry of fs.readdirSync(base,{withFileTypes:true})){
  if(!entry.isDirectory()||!known.has(entry.name))extraRoots.push(entry.name);
 }
 const buffers=[Buffer.allocUnsafe(256*1024),Buffer.allocUnsafe(256*1024)];
 for(const p of folders){
  const source=assetInventory(path.join(p.dir,'public'))??new Map(),target=assetInventory(path.join(base,p.name));
  let matched=0,matchedBytes=0,missing=0,changed=0,extra=0,sourceBytes=0,mirrorBytes=0;
  for(const [name,from] of source){
   const size=fs.statSync(from).size;sourceBytes+=size;
   const to=target?.get(name);
   if(!to)missing++;else if(regularFilesMatch(from,to,buffers)){matched++;matchedBytes+=size;}else changed++;
  }
  if(target)for(const [name,file] of target){mirrorBytes+=fs.statSync(file).size;if(!source.has(name))extra++;}
  // An assetless project does not need an existing empty mirror for source audit.
  projects.push({slug:p.name,status:missing||changed||extra?'DRIFT':target?'MATCH':'NOT_PRESENT',sourceFiles:source.size,mirrorFiles:target?.size??0,sourceBytes,mirrorBytes,matched,matchedBytes,missing,changed,extra});
 }
 const status=extraRoots.length||projects.some(p=>p.status==='DRIFT')?'DRIFT':projects.some(p=>p.status==='NOT_PRESENT')?'NOT_PRESENT':'MATCH';
 return {status,projects,extraRoots:extraRoots.sort(),policy:'READ_ONLY; generated mirror excluded from audit ZIP; use sync to resolve drift; never delete manually'};
}
/** Exact-byte duplicate audit only. No deletion, relinking, or quality conversion. */
export function duplicateAssetOverview(root) {
    const groups = new Map();
    for (const rel of ['projects','library/sfx','library/fonts']) {
        const dir = path.join(root, rel);
        if (!fs.existsSync(dir)) continue;
        for (const [file, info] of Object.entries(regularTree(dir).files)) {
            if (!/\.(wav|flac|mp3|m4a|ogg|aac|png|jpg|jpeg|webp|mp4|ttf|otf|woff2?)$/i.test(file) || !info.bytes) continue;
            const key = info.sha256, group = groups.get(key) ?? { sha256:key, bytes:info.bytes, paths:[] };
            group.paths.push(rel+'/'+file); groups.set(key, group);
        }
    }
    const duplicates = [...groups.values()].filter(g=>g.paths.length>1).map(g=>({...g,duplicateBytes:g.bytes*(g.paths.length-1)})).sort((a,b)=>b.duplicateBytes-a.duplicateBytes);
    return {groups:duplicates, potentialBytes:duplicates.reduce((n,g)=>n+g.duplicateBytes,0), policy:'READ_ONLY; dependency and ACC protection; no files removed'};
}
/** External storage report: read-only, no cloud or local deletion. */
export function externalStorageOverview(store){
 const groups=[],snapshots=new Map();
 function bytes(f){const st=fs.lstatSync(f);if(st.isSymbolicLink())return 0;if(st.isFile())return st.size;if(!st.isDirectory())return 0;return fs.readdirSync(f).reduce((n,x)=>n+bytes(path.join(f,x)),0);}
 for(const rel of ['Master','Video-Editable','ArchivedProjects','EngineSnapshots','MP4','Completion','AudioHistory','EditorSnapshots','RecoveredEditorSnapshots','PreviewCandidates','ArchiveLineage','CloudRevisionReceipts','Logs','CredentialHistory','RuntimeCache']){const p=path.join(store,rel);groups.push({file:rel,bytes:fs.existsSync(p)?bytes(p):0});}
 const dir=path.join(store,'EngineSnapshots');let invalid=0;
 if(fs.existsSync(dir))for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(!e.isDirectory()||!/^\w{64}$/.test(e.name))continue;const p=path.join(dir,e.name);try{verifyEngineSnapshot(p,e.name);for(const rel of ['library/fonts','library/sfx']){const d=path.join(p,rel);if(!fs.existsSync(d))continue;for(const [file,v] of Object.entries(regularTree(d).files)){const item=snapshots.get(v.sha256)??{bytes:v.bytes,count:0};item.count++;snapshots.set(v.sha256,item);}}}catch{invalid++;}}
 return {groups,duplicateSnapshotAssetBytes:[...snapshots.values()].reduce((n,v)=>n+v.bytes*(v.count-1),0),invalidSnapshots:invalid,policy:'READ_ONLY; verified snapshots only; no removal or repacking'};
}
/** Conservative inventory: no cleanup of originals, unknown files, playback, locks or existing project history. */
export function cleanupPlan(dir) { const inventory = inspectAudio(dir), idxFile = path.join(dir, 'production/vo-asr/INDEX.json'); if (inventory.issues.length || !fs.existsSync(idxFile))
    return []; const idx = read(idxFile); need(idx.generator === 'auto-vo-asr-v1' && Array.isArray(idx.entries), 'Unowned INDEX'); const current = new Set(idx.entries.map(r => r.candidate).filter(Boolean)); const base = path.join(dir, 'production/vo-asr'); const candidates = []; const tree = regularTree(dir); const text = Object.keys(tree.files).filter(f => /\.(tsx?|jsx?|mjs|json|md|txt)$/i.test(f) && !f.startsWith('production/vo-asr/') && !['production/AUDIO-INVENTORY.json', 'production/VO-TIMELINE.json'].includes(f)).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n'); for (const e of fs.readdirSync(base, { withFileTypes: true })) {
    if (!e.isDirectory() || e.isSymbolicLink() || !/^[a-f0-9]{64}-[a-f0-9]{12}$/.test(e.name))
        continue;
    const relative = 'production/vo-asr/' + e.name;
    if (current.has(relative) || text.includes(e.name) || text.includes(e.name.slice(0, 64)))
        continue;
    const folder = path.join(base, e.name), proof = regularTree(folder);
    if (!same(Object.keys(proof.files).sort(), ['caption-asr.json', 'final-vo.wav']))
        continue;
    const raw = read(path.join(folder, 'caption-asr.json'));
    if (raw.status !== 'TRANSCRIBED_UNVERIFIED' || raw.originalAudioSha256 !== e.name.slice(0, 64) || raw.audioSha256 !== proof.files['final-vo.wav'].sha256)
        continue;
    candidates.push({ relative, bytes: Object.values(proof.files).reduce((n, f) => n + f.bytes, 0), reason: 'Owned historical ASR candidate not current or text-referenced; archive only', proof });
} return candidates; }
export function archiveAudioCandidates({ root, store, slug, confirmed = false }) { need(confirmed, 'Explicit cleanup confirmation required'); need(/^[a-z][a-z0-9-]{1,48}$/.test(slug), 'Invalid slug'); return operation(root, () => { const dir = projectDirectory(root,slug); need(!fs.lstatSync(dir).isSymbolicLink() && inside(root, fs.realpathSync(dir)), 'Unsafe project'); store = external(root, store); const plan = cleanupPlan(dir); for (const c of plan) {
    const source = path.join(dir, c.relative), id = digest(c.proof), base = path.join(store, 'AudioHistory'), target = path.join(base, id);
    fs.mkdirSync(base, { recursive: true });
    if (!fs.existsSync(target)) {
        const stage = fs.mkdtempSync(path.join(base, '.stage-'));
        try {
            copyTree(source, path.join(stage, 'candidate'), c.proof);
            json(path.join(stage, 'manifest.json'), { schemaVersion: 1, project: slug, relative: c.relative, proof: c.proof });
            fs.renameSync(stage, target);
        }
        finally {
            fs.rmSync(stage, { recursive: true, force: true });
        }
    }
    need(same(regularTree(path.join(target, 'candidate')), c.proof) && same(regularTree(source), c.proof), 'Candidate backup mismatch');
    const origins = path.join(target, 'origins');
    fs.mkdirSync(origins, { recursive: true });
    const origin = path.join(origins, digest({ slug, relative: c.relative }) + '.json');
    if (!fs.existsSync(origin))
        json(origin, { slug, relative: c.relative, sha256: id });
    need(cleanupPlan(dir).some(x => x.relative === c.relative && same(x.proof, c.proof)), 'Candidate no longer eligible');
    fs.rmSync(source, { recursive: true, force: true });
} return plan; }); }
function streamHash(f){const fd=fs.openSync(f,'r');const h=createHash('sha256'),buf=Buffer.alloc(1024*1024);try{let n;while((n=fs.readSync(fd,buf,0,buf.length,null))>0)h.update(buf.subarray(0,n));return h.digest('hex');}finally{fs.closeSync(fd);}}
/** Private offline migration copy. Opaque historical artifacts are byte-verified, not certified safe for upload. */
export function createMigrationCopy({root,store,dest,confirmed=false}) {
    need(confirmed,'Explicit migration confirmation required');
    root=fs.realpathSync(root);store=external(root,store);need(!inside(store,root),'Master and backup store must be disjoint');
    const target=path.resolve(dest);need(!fs.existsSync(target),'Migration target must be new');
    const parent=fs.realpathSync(path.dirname(target));
    need(!inside(root,parent)&&!inside(store,parent),'Migration target must be outside Master and backup store');
    const unlock=enterWorkspace(root);let stage;
    try {
        stage=fs.mkdtempSync(path.join(parent,'.migration-'));
        const omitted=[], included=[], original=new Map(), portable='google-drive.portable.enc';
        // Bind only actual restored project ancestry; a file copied from a different workspace is not authority.
        const lineage=projectFolders(root).filter(e=>fs.existsSync(e.manifest)).flatMap(e=>{const m=manifest(e.dir),p=readParent(root,store,m.id);return p?[{projectDir:e.relative,id:m.id,slug:m.slug,pointer:'Backups/'+path.relative(store,lineagePath(root,store,m.id)).split(path.sep).join('/'),parent:p}]:[];});
        const skipRoot=new Set(['.npmrc','.netrc','.ssh','.git','node_modules','tmp','temp','.cache','.remotion','.motiongraphic-caption','.agents','.claude','skills-lock.json','qa-out','out','dist','build','coverage','exports']);
        const skipStore=new Set(['Logs','MigrationCopies','RuntimeCache']);
        const privateNames=new Set(['.npmrc','.netrc','.ssh']);
        const copy=(source,output,kind,verifyOnly=false)=>{
            const fold=new Set();
            function walk(dir,relative='') {
                const st=fs.lstatSync(dir);need(st.isDirectory()&&!st.isSymbolicLink(),'Unsafe migration directory');
                if(!verifyOnly)fs.mkdirSync(path.join(output,relative),{recursive:true});
                for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))) {
                    const rel=relative?relative+'/'+e.name:e.name, f=path.join(dir,e.name), dst=path.join(output,rel);
                    const excluded=(kind==='Master'&&(!relative&&skipRoot.has(e.name)||rel==='public/videos'))||(kind==='Backups'&&!relative&&(skipStore.has(e.name)||e.name.startsWith('.drive-')||e.name.startsWith('.migration-')));
                    if(excluded||privateNames.has(e.name.toLowerCase())||sensitivePath(rel,{git:kind==='Master'&&rel===portable})){if(!verifyOnly)omitted.push(kind+'/'+rel);continue;}
                    need(!e.isSymbolicLink()&&!fold.has(rel.toLowerCase())&&!/[<>:"|?*\\\x00-\x1f]/.test(e.name)&&!/[. ]$/.test(e.name)&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(e.name),'Unsafe migration path: '+rel);fold.add(rel.toLowerCase());
                    if(e.isDirectory())walk(f,rel);else{need(e.isFile(),'Nonregular migration file');if(kind==='Master'&&rel===portable)assertSafeFile(f,rel,{git:true});
                        // Verify source and copy bytes, without interpreting historical archives as trusted content.
                        const hash=streamHash(f),bytes=fs.statSync(f).size;
                        if(verifyOnly){const row=original.get(kind+'/'+rel);need(row&&row.sha256===hash&&row.bytes===bytes,'Migration source inventory changed: '+rel);original.delete(kind+'/'+rel);continue;}
                        // Scan current nonopaque Master bytes; old private archive containers are not trust-certified.
                        if(kind==='Master'&&rel!==portable&&!/\.(zip|7z|rar|tar|tgz|gz)$/i.test(rel))assertSafeFile(f,rel);
                        fs.copyFileSync(f,dst,fs.constants.COPYFILE_EXCL);
                        need(streamHash(dst)===hash&&streamHash(f)===hash&&fs.statSync(dst).size===bytes,'Migration source changed: '+rel);included.push({path:kind+'/'+rel,bytes,sha256:hash});}
                }
            }walk(source);
        };
        copy(root,path.join(stage,'Master'),'Master');copy(store,path.join(stage,'Backups'),'Backups');
        const expected=Object.fromEntries(included.map(r=>[r.path,{bytes:r.bytes,sha256:r.sha256}]));
        const actual=regularTree(stage,streamHash).files;need(Object.keys(actual).length===included.length&&Object.keys(expected).every(k=>same(expected[k],actual[k])),'Migration tree mismatch');
        for(const row of included)original.set(row.path,row);copy(root,path.join(stage,'Master'),'Master',true);copy(store,path.join(stage,'Backups'),'Backups',true);need(original.size===0,'Migration source files disappeared during copy');
        json(path.join(stage,'migration-manifest.json'),{schemaVersion:1,createdAt:new Date().toISOString(),privateLocalOnly:true,files:included,omitted,lineage,verification:'Byte copy only; opaque historical archives and unknown plaintext contents not certified safe to upload. Reconnect OAuth; keep private.'});
        need(!fs.existsSync(target),'Migration target already exists');fs.renameSync(stage,target);return {dest:target,files:included.length,bytes:included.reduce((n,r)=>n+r.bytes,0),omitted};
    }finally{if(stage&&fs.existsSync(stage))fs.rmSync(stage,{recursive:true,force:true});unlock();}
}
export function verifyMigrationCopy(dest){
    need(!fs.lstatSync(dest).isSymbolicLink(),'Linked migration root');const root=fs.realpathSync(dest),mf=path.join(root,'migration-manifest.json');need(fs.lstatSync(mf).isFile()&&!fs.lstatSync(mf).isSymbolicLink(),'Unsafe migration manifest');const m=read(mf);need(m.schemaVersion===1&&m.privateLocalOnly===true&&Array.isArray(m.files)&&Array.isArray(m.omitted),'Invalid migration manifest');
    const actual=regularTree(root,streamHash).files;delete actual['migration-manifest.json'];const seen=new Set();
    for(const r of m.files){need(typeof r.path==='string'&&/^(Master|Backups)\//.test(r.path)&&!seen.has(r.path)&&Object.hasOwn(actual,r.path)&&same(actual[r.path],{bytes:r.bytes,sha256:r.sha256}),'Migration file mismatch: '+r.path);seen.add(r.path);}
    need(Object.keys(actual).length===seen.size,'Unexpected migration file');
    const lineage=m.lineage??[];need(Array.isArray(lineage)&&new Set(lineage.map(r=>r.id)).size===lineage.length,'Invalid migration lineage inventory');
    for(const r of lineage){need(parseProjectPath(r.projectDir)?.slug===r.slug&&/^[A-Z][A-Za-z0-9]{2,80}$/.test(r.id)&&/^Backups\/ArchiveLineage\/[a-f0-9]{64}\.json$/.test(r.pointer)&&seen.has(r.pointer),'Invalid migration lineage reference');
        const project=manifest(path.join(root,'Master',r.projectDir)),p=read(path.join(root,r.pointer));need(project.id===r.id&&project.slug===r.slug&&same(p,r.parent)&&/^[a-z][a-z0-9-]{1,48}-\d{8}-\d{6}-[a-f0-9]{8}$/.test(p.key),'Migration lineage mismatch');
        need(same(p,parentProof(path.join(root,'Backups','ArchivedProjects',p.key))),'Migration parent archive differs');}
    return {files:seen.size,bytes:m.files.reduce((n,r)=>n+r.bytes,0),omitted:m.omitted,lineage};
}
/** Explicit, exact-byte rebind after copying Master + Backups to a different PC. No source edits. */
export function rebindMigrationLineage({root,store,copy,confirmed=false}){
    need(confirmed,'Explicit migration lineage confirmation required');root=fs.realpathSync(root);store=external(root,store);copy=fs.realpathSync(copy);
    need(!inside(root,copy)&&!inside(store,copy)&&!inside(copy,root)&&!inside(copy,store),'Migration evidence must be a separate retained copy');
    return operation(root,()=>{const report=verifyMigrationCopy(copy),plans=[];
        for(const r of report.lineage){const target=assertProjectDestination(root,r.projectDir);need(same(regularTree(target),regularTree(path.join(copy,'Master',r.projectDir))),'Target project differs from exact migration: '+r.slug);const p=manifest(target);need(p.id===r.id&&p.slug===r.slug,'Migration project identity differs');
            const parent=path.join(store,'ArchivedProjects',r.parent.key);need(same(parentProof(parent),r.parent),'Target parent archive differs: '+r.slug);
            const existing=readParent(root,store,r.id);need(!existing||same(existing,r.parent),'Existing target lineage conflicts: '+r.slug);plans.push({id:r.id,parent,existing});}
        let rebound=0;for(const p of plans)if(!p.existing){writeParent(root,p.parent,p.id);rebound++;}return {rebound,alreadyPresent:plans.length-rebound,total:plans.length};});
}
async function main() { const [cmd, value, flag, disposition, ...extra] = process.argv.slice(2); need((!extra.length||cmd==='archive'&&extra.length===2&&/^[a-z][a-z0-9-]{1,48}-\d{8}-\d{6}-[a-f0-9]{8}$/.test(extra[0])&&/^[a-f0-9]{64}$/.test(extra[1])) && (disposition === undefined || cmd === 'archive'), 'Unexpected storage arguments'); const store = ensureExportDirs().root; if (cmd === 'overview')
    console.log(JSON.stringify(storageOverview(ROOT), null, 2));
else if (cmd === 'duplicates') console.log(JSON.stringify(duplicateAssetOverview(ROOT), null, 2));
else if (cmd === 'inventory') {
    need(/^[a-z][a-z0-9-]{1,48}$/.test(value), 'Invalid slug');
    console.log(JSON.stringify(inspectAudio(projectDirectory(ROOT,value), { probe: true }), null, 2));
}
else if (cmd === 'cleanup') {
    need(/^[a-z][a-z0-9-]{1,48}$/.test(value), 'Invalid slug');
    console.log(JSON.stringify(flag === '--confirmed' ? archiveAudioCandidates({ root: ROOT, store, slug: value, confirmed: true }) : cleanupPlan(projectDirectory(ROOT,value)), null, 2));
}
else if (cmd === 'archive') {
    const {driveMode,migrateDrivePolicy} = await import('./drive-archive.mjs');
    migrateDrivePolicy();
    need(driveMode(), 'Google Drive wajib untuk mengeluarkan project. Aktifkan cloud dan coba lagi. Source tetap di Master.');
    const beforeRemove = target => {
        const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/drive-archive.mjs'), 'verified-upload',target,...extra], {cwd: ROOT, stdio: ['ignore','inherit','inherit'], timeout: 30*60*1000, windowsHide: true});
        need(r.status === 0 && !r.error, 'Cloud verification failed; project remains active and local archive retained');
    };
    console.log('[ARCHIVE]', archiveProject({ root: ROOT, store, slug: value, confirmed: flag === '--confirmed', disposition, beforeRemove }));
}
else if (cmd === 'verify')
    console.log(JSON.stringify(verifyArchive(value), null, 2));
else if (cmd === 'compatibility')
    console.log(JSON.stringify(archiveCompatibility(ROOT,value),null,2));
else if (cmd === 'restore')
    console.log('[RESTORE]', restoreArchive({ root: ROOT, folder: value,allowMetadataOnly:flag==='--metadata-only-confirmed',allowOperationalOnly:flag==='--operational-only-confirmed' }));
else
    throw Error('Unknown project-storage command'); }
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
    main().catch(e => {
        console.error('[STORAGE]', e.message);
        process.exitCode = 1;
    });
