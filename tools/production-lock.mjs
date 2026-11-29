/** Exclusive local ASR/export/maintenance lease. Never steal a live lock. */
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
export function acquireProductionLock(root, name) { const base = path.join(root, 'tmp'); fs.mkdirSync(base, { recursive: true }); const file = path.join(base, name + '.lock'); const token = randomUUID(); try {
    fs.writeFileSync(file, JSON.stringify({ pid: process.pid, token }), { flag: 'wx' });
}
catch (e) {
    if (e.code !== 'EEXIST')
        throw e;
    throw Error('Operasi ' + name + ' sedang berjalan atau lock tertinggal: ' + file + '; periksa proses sebelum recovery.');
} return () => { try {
    if (JSON.parse(fs.readFileSync(file, 'utf8')).token === token)
        fs.unlinkSync(file);
}
catch (e) {
    if (e.code !== 'ENOENT')
        throw e;
} }; }
