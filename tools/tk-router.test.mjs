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
  ['Sutradara, audit semua scene',['Acting Coach','Film Editor','Visdev','Layart','Animator','Sound','Asset Designer','Technical Artist','QA']],
  ['gimana QA dan Sutradara, cek transisinya',['Film Editor','QA']]
]) test(q,()=>assert.deepEqual(directorHints(q),['Sutradara',...roles]));
test('spesialis langsung dan pencarian literal tetap mandiri',()=>{
  assert.deepEqual(directorHints('Sound, tolong cek VO'),[]);
  assert.doesNotMatch(run('cari naskah: sutradara'),/Sutradara|Codex/);
});
test('launcher menampilkan petunjuk tanpa memanggil model',()=>{
  assert.match(run('Sutradara, cek VO'),/Sutradara.*Acting Coach.*Sound/);
});
test('semua tautan lokal Sutradara termasuk empat panduan internal tersedia',()=>{
  const read=p=>readFileSync(p,'utf8');
  const refs=['acting-coach','film-editor','asset-designer','technical-artist'].map(name=>'references/'+name+'.md');
  for (const ref of refs) assert.ok(read(skill).includes(ref));
  for(const doc of [skill,...refs.map(r=>resolve(dirname(skill),r))])
    for(const [,link] of read(doc).matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g))
      assert.ok(existsSync(resolve(dirname(doc),link)),link);
});

test('aset diam, gerak dan kontak melalui satu panggilan',()=>{
  const basic=['Sutradara','Asset Designer','Technical Artist','Visdev','Layart','QA'];
  assert.deepEqual(directorHints('Sutradara, buatkan laptop yang proper'),basic);
  assert.deepEqual(directorHints('Cek geometrinya, Sutradara!'),basic);
  for(const q of ['Sutradara, engsel laptop dibuka','Sutradara, jari menembus gelas','Sutradara, roda berputar']){
    const roles=directorHints(q);
    for(const r of [...basic,'Animator']) assert.ok(roles.includes(r),q+' '+r);
  }
  assert.match(run('Sutradara, buatkan aset motor'),/Asset Designer.*Technical Artist/);
  assert.doesNotMatch(run('cari aset: sutradara'),/Technical Artist/);
  assert.deepEqual(directorHints('Sutradara, cek aset musik'),['Sutradara','Sound']);
  assert.deepEqual(directorHints('Sutradara, VO kurang menyentuh'),['Sutradara','Acting Coach','Sound']);
});

import {coordinatedHints} from './tk-director.mjs';
const artRoles=['Art Director','Character Designer','Environment Designer','Character Rigging Artist','Facial Animation Specialist','Lighting Artist','Compositing Artist','Artistic QA'];
for(const [q,expected] of [
  ['Sutradara, audit semua scene',artRoles],
  ['Sutradara, jelek banget',['Art Director','Artistic QA']],
  ['Sutradara, dapur kosong dan tokoh berjejer',['Environment Designer','Layart','Character Designer','Character Rigging Artist']],
  ['Tatapan istri kaku, Sutradara',['Character Designer','Facial Animation Specialist','Character Rigging Artist']],
  ['Sutradara, kaki bocor di balik sofa',['Character Rigging Artist','Compositing Artist']],
  ['Sutradara, cahaya malam kusam',['Lighting Artist','Compositing Artist']],
  ['Sutradara, periksa engsel laptop',['Technical Artist','Asset Designer','Art Director']]
]) test('Koordinasi '+q,()=>{
  const roles=coordinatedHints(q);
  assert.equal(roles[1],'Art Director');
  assert.equal(new Set(roles).size,roles.length);
  for(const role of [...expected,'Artistic QA'])assert.ok(roles.includes(role),role);
});
test('bidang lain dan lookup literal tetap terpisah',()=>{
  assert.deepEqual(coordinatedHints('cek kamera'),[]);
  for (const q of ['Sutradara, cek VO','Sutradara, aset musik','Sutradara, suara motor di jalan','Sutradara, audit audio semua scene'])
    assert.ok(!coordinatedHints(q).some(r=>artRoles.includes(r)));
  assert.ok(!coordinatedHints('Sutradara, lampu gelap').includes('Facial Animation Specialist'));
  assert.match(run('Sutradara, dapur kosong'),/Art Director.*Environment Designer.*Artistic QA/);
  assert.doesNotMatch(run('cari aset: sutradara'),/Art Director/);
});
test('semua rujukan artistik lokal tersambung',()=>{
  const docs=['art-director','character-designer','environment-designer','character-rigging','facial-animation','lighting','compositing','artistic-qa'];
  const start=readFileSync(skill,'utf8');
  assert.match(start,/references\/art\/art-director\.md/);
  const files=docs.map(n=>resolve(dirname(skill),'references/art/'+n+'.md'));
  const index=readFileSync(files[0],'utf8');
  for(const name of docs.slice(1)) assert.ok(index.includes('('+name+'.md)'),name);
  for(const doc of files)for(const [,ref] of readFileSync(doc,'utf8').matchAll(/\]\((?!https?:)([^)#]+)(?:#[^)]*)?\)/g))
    assert.ok(existsSync(resolve(dirname(doc),ref)),ref);
});

const spatialRoles=['3D Modeling Artist','Spatial Geometry Specialist','Virtual Cinematographer','Technical Animation Specialist','Stylized Rendering Artist','Spatial QA'];
test('adegan turun dari motor memanggil enam spesialisasi spasial',()=>{
  const q='Sutradara, buatkan adegan narator turun dari motor kemudian berjalan menuju rumah';
  const roles=coordinatedHints(q);
  for(const role of spatialRoles) assert.ok(roles.includes(role),role);
  assert.equal(new Set(roles).size,roles.length);
  assert.match(run(q),/spatial\/pilih-representasi\.md/);
});
test('keluhan gepeng dan pilihan 2D atau 3D terdeteksi',()=>{
  for(const q of ['Sutradara, motornya gepeng','Sutradara, kok kayak kertas','Sutradara, ini 2D atau 3D?'])
    assert.ok(coordinatedHints(q).includes('Spatial QA'),q);
});
test('audio, dialog dan teks tidak memanggil spesialis spasial',()=>{
  for(const q of ['Sutradara, cek VO','Sutradara, suara motor di jalan','Sutradara, dialognya datar','Sutradara, warna subtitle','Sutradara, istri di rumah ekspresinya kaku','Sutradara, sudut pandang pengirim kurang terasa'])
    assert.ok(!coordinatedHints(q).some(r=>spatialRoles.includes(r)),q);
});
test('rujukan spasial tersambung',()=>{
  const dir=resolve(dirname(skill),'references/spatial');
  const names=['pilih-representasi','3d-modeling','spatial-geometry','virtual-cinematography','technical-animation','stylized-rendering','spatial-qa'];
  assert.match(readFileSync(skill,'utf8'),/references\/spatial\/pilih-representasi\.md/);
  const extra=['../layart/SKILL.md','../animator/SKILL.md','../qa/SKILL.md'].map(p=>resolve(dirname(skill),p));
  for(const doc of [...names.map(n=>resolve(dir,n+'.md')),...extra])
    for(const [,ref] of readFileSync(doc,'utf8').matchAll(/\]\((?!https?:)([^)#]+)(?:#[^)]*)?\)/g))
      assert.ok(existsSync(resolve(dirname(doc),ref)),doc+' '+ref);
});
