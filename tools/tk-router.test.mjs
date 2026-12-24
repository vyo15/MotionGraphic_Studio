import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
const run=q=>execFileSync(process.execPath,[fileURLToPath(new URL('./tk-router.mjs',import.meta.url)),'--dry-run',q],{encoding:'utf8'});
for(const [q,pattern] of [
 ['cari naskah: __tk_no_match_932__',/0 baris cocok.*tanpa model/],
 ['di mana file VO',/6-luna .*low/],
 ['buat ide cerita',/6.2-sol .*medium/],
 ['cari scene 4 lalu audit semua scene',/6.3-astra .*high/],
 ['audit arsitektur master',/6.3-astra .*xhigh/]
]) test(q,()=>assert.match(run(q),pattern));

import {directorHints} from './tk-director.mjs';
import {readFileSync, existsSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
const base=dirname(fileURLToPath(import.meta.url));
const skill=resolve(base,'../docs/creative/sutradara-titipkan-kisah/SKILL.md');
for (const [q, roles] of [
  ['Sutradara',[]],
  ['SUTRADARA, ekspresinya kaku',['Acting Coach','Animator']],
  ['VO kurang menyentuh, sutradara!',['Acting Coach','Sound']],
  ['sutradara periksa kamera',['Film Editor','Layart']],
  ['sutradara ruangan ini kosong',['Layart','Visdev']],
  ['sutradara ending kurang membekas',['Film Editor','Sound']],
  ['scane 3 kok datar, Sutradara?',['Acting Coach','Film Editor','QA']],
  ['Sutradara, audit semua scene',['Acting Coach','Film Editor','Visdev','Layart','Animator','Sound','QA']],
  ['gimana QA dan Sutradara, cek transisinya',['Film Editor','QA']]
]) test(q,()=>assert.deepEqual(directorHints(q),['Sutradara',...roles]));
test('spesialis langsung dan pencarian literal tetap mandiri',()=>{
  assert.deepEqual(directorHints('Sound, tolong cek VO'),[]);
  assert.doesNotMatch(run('cari naskah: sutradara'),/Sutradara|Codex/);
});
test('launcher menampilkan petunjuk tanpa memanggil model',()=>{
  assert.match(run('Sutradara, cek VO'),/Sutradara.*Acting Coach.*Sound/);
});
test('semua tautan lokal Sutradara termasuk dua panduan internal tersedia',()=>{
  const read=p=>readFileSync(p,'utf8');
  const refs=['acting-coach','film-editor'].map(name=>'references/'+name+'.md');
  for (const ref of refs) assert.ok(read(skill).includes(ref));
  for(const doc of [skill,...refs.map(r=>resolve(dirname(skill),r))])
    for(const [,link] of read(doc).matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g))
      assert.ok(existsSync(resolve(dirname(doc),link)),link);
});
