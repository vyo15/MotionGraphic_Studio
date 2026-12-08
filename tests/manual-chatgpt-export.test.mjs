import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { startAutoSync, stableFiles } from '../tools/auto-sync-watch.mjs';
import { inspectZip } from '../tools/zip-preflight.mjs';
import { masterEntries, entrySignature } from '../tools/master-export-inputs.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sha = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const delay = ms => new Promise(r => setTimeout(r, ms));
test('registry watcher does not report idle after failed sync; a changed source can recover', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-idle-'));
    const p = path.join(root, 'projects', 'demo');
    fs.mkdirSync(p, { recursive: true });
    const manifest = path.join(p, 'motiongraphic-video.json');
    fs.writeFileSync(manifest, '{}');
    let count = 0;
    const w = startAutoSync({ root, pollMs: 20, debounceMs: 10, runSync: async () => { count++; if (count === 1)
            throw Error('fixture failure'); } });
    try {
        assert.equal(w.isIdle(), true);
        fs.writeFileSync(manifest, '{"title":"A"}');
        const wait = async (predicate) => { for (let i = 0; i < 100 && !predicate(); i++)
            await delay(15); assert.ok(predicate()); };
        await wait(() => count === 1);
        assert.equal(w.isIdle(), false);
        fs.writeFileSync(manifest, '{"title":"Changed"}');
        await wait(() => count >= 2 && w.isIdle());
    }
    finally {
        w.close();
        fs.rmSync(root, { recursive: true, force: true });
    }
});
test('startup-ready import refuses a partially copied ZIP', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-inbox-ready-'));
    try {
        const tools = path.join(root, 'tools');
        fs.mkdirSync(tools);
        for (const f of ['import-inbox.mjs', 'auto-sync-watch.mjs', 'production-lock.mjs'])
            fs.copyFileSync(path.join(ROOT, 'tools', f), path.join(tools, f));
        const inbox = path.join(root, 'library', 'masuk');
        fs.mkdirSync(inbox, { recursive: true });
        const zip = path.join(inbox, 'incomplete.zip');
        fs.writeFileSync(zip, 'PK');
        assert.deepEqual(stableFiles(inbox, 0), []);
        const r = spawnSync(process.execPath, [path.join(tools, 'import-inbox.mjs'), '--ready-only'], { encoding: 'utf8', cwd: root });
        assert.equal(r.status, 0, r.stderr);
        assert.match(r.stdout, /INBOX MENUNGGU/);
        assert.ok(fs.existsSync(zip));
    }
    finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
});
test('real manual handoff creates dated backups, protects previous ZIP on invalid source and does not edit projects', async () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-auto-zip-'));
    try {
        const root = path.join(temp, 'master'), out = path.join(temp, 'exports');
        fs.mkdirSync(root);
        // Use the actual Master ZIP source set, no node_modules or historical backup copies.
        const entries = await masterEntries(ROOT);
        for (const e of entries) {
            const dest = path.join(root, e.name.replace(/^MotionGraphic-Studio\//, ''));
            if (e.isDirectory)
                fs.mkdirSync(dest, { recursive: true });
            else {
                fs.mkdirSync(path.dirname(dest), { recursive: true });
                fs.copyFileSync(e.absolute, dest);
            }
        }
        const run = () => spawnSync(process.execPath, [path.join(root, 'tools', 'zip-video.mjs')], { cwd: root, encoding: 'utf8', env: { ...process.env, MG_AUTO_SETUP:'0', MOTIONGRAPHIC_STUDIO_EXPORT_DIR: out, MG_CAPTION_CACHE: path.join(temp, "isolated-caption-cache") }, timeout: 120000 });
        // Isolated fixture uses installed TypeScript without copying all dependencies.
        const { createRequire } = await import('node:module');
        const modules = path.dirname(path.dirname(createRequire(import.meta.url).resolve('typescript/package.json')));
        const old = process.env.NODE_PATH;
        process.env.NODE_PATH = [modules, old].filter(Boolean).join(path.delimiter);
        try {
            let r = run();
            assert.equal(r.status, 0, r.stderr + '\n' + r.stdout);
            const folder=path.join(out,'Master');
            const names=()=>fs.readdirSync(folder).filter(n=>/^MotionGraphic-Studio-Backup-v2\.0\.0-\d{8}-\d{6}(?:-\d+)?\.zip$/.test(n));
            assert.equal(names().length,1);
            const latest=path.join(folder,names()[0]);
            const first = sha(latest);
            const paths = inspectZip(latest).paths;
            assert.ok(paths.includes('MotionGraphic-Studio/CHATGPT-HISTORY.md'));
            assert.ok(paths.includes('MotionGraphic-Studio/PROJECT-LIFECYCLE.json'));
            assert.ok(!paths.some(p => p.includes('/library/backups/')));
            const backup = path.join(out, 'Master', 'manual-backup.zip');
            fs.writeFileSync(backup, 'manual backup untouched');
            const before = entrySignature(await masterEntries(root));
            fs.appendFileSync(path.join(root, 'README.md'), '\nHandoff test update\n');
            r = run();
            assert.equal(r.status, 0, r.stderr + '\n' + r.stdout);
            assert.equal(sha(latest),first);
            assert.equal(names().length,2);
            const newer=path.join(folder,names().find(n=>n!==path.basename(latest)));
            assert.notEqual(sha(newer),first);
            assert.equal(fs.readFileSync(backup, 'utf8'), 'manual backup untouched');
            const last = sha(newer);
            fs.writeFileSync(path.join(root, 'src', 'Root.tsx'), 'broken source');
            r = run();
            assert.notEqual(r.status, 0);
            assert.equal(sha(newer), last);
            assert.equal(sha(latest),first);
            assert.notEqual(entrySignature(await masterEntries(root)), before);
            assert.deepEqual(fs.readdirSync(path.join(out, 'Master')).sort(), [...names(),'manual-backup.zip'].sort());
        }
        finally {
            if (old === undefined)
                delete process.env.NODE_PATH;
            else
                process.env.NODE_PATH = old;
        }
    }
    finally {
        fs.rmSync(temp, { recursive: true, force: true });
    }
});
