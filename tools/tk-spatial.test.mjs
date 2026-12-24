import assert from 'node:assert/strict';
import test from 'node:test';
import {periksaShot} from './tk-spatial.mjs';

const pusat=[0,0.5,3];
const kotak=[[0,0,3],[1,0,3],[0,1,3],[0,0,3.4]];
const motor={bentuk:'kompleks',peran:'utama',pusat,titik:kotak};
const orbit=[{mata:[0,1.5,0]},{mata:[2,1.5,1]}];

test('benda datar tetap planar walau kamera berpindah',()=>{
  assert.equal(periksaShot({objek:{bentuk:'datar',peran:'latar',pusat},shot:orbit}).metode,'svg-planar');
});
test('menoleh dari titik yang sama tidak memaksa 3D',()=>{
  const r=periksaShot({objek:motor,shot:[{mata:[0,1.5,0]},{mata:[0,1.5,0]}]});
  assert.equal(r.metode,'ilustrasi-2d');
  assert.equal(r.mataBerpindah,false);
});
test('perubahan kecil berlapis, besar 3D menurut bentuk dan peran',()=>{
  assert.equal(periksaShot({objek:motor,shot:[{mata:[0,1.5,0]},{mata:[0.3,1.5,0]}]}).metode,'berlapis-2.5d');
  const besar=periksaShot({objek:motor,shot:orbit});
  assert.equal(besar.metode,'mesh-3d');
  assert.equal(besar.butuhKeputusanDependency,true);
  assert.equal(periksaShot({objek:{...motor,bentuk:'sederhana'},shot:orbit}).metode,'geometri-svg');
  assert.equal(periksaShot({objek:{...motor,peran:'latar'},shot:orbit}).metode,'geometri-svg');
});
test('putaran benda dihitung walau kamera diam',()=>{
  const r=periksaShot({objek:motor,shot:[{mata:[0,1.5,0]},{mata:[0,1.5,0],putarObjek:60}]});
  assert.equal(r.metode,'mesh-3d');
});
// Rumus bidang motor R5e3 seperti dikutip laporan audit; source kandidat tidak ada di Master ini.
const bidang=(u,v)=>[-2.19+u*.008*.42,.039-v*.008,1.45+u*.008*.907524];
const karton=[bidang(0,0),bidang(260,0),bidang(260,-150),bidang(0,-150),bidang(130,-75)];
test('motor pada satu bidang gagal',()=>{
  const objek={...motor,pusat:bidang(130,-75),titik:karton};
  const r=periksaShot({objek,shot:[{mata:[0,1.43,0]},{mata:[0.2,1.62,0.8]}]});
  assert.equal(r.status,'GAGAL');
});
test('gambar datar yang menghadap mata diterima sebagai ilustrasi 2D',()=>{
  const objek={bentuk:'kompleks',peran:'utama',pusat:[0,1,3],titik:[[-1,0,3],[1,0,3],[1,2,3],[-1,2,3]]};
  assert.equal(periksaShot({objek,shot:[{mata:[0,1,0]}]}).status,'TANPA_TEMUAN');
  assert.equal(periksaShot({objek,shot:[{mata:[3,1,0]}]}).status,'GAGAL');
});
test('input rusak ditolak',()=>{
  assert.throws(()=>periksaShot({}));
  assert.throws(()=>periksaShot({objek:motor,shot:[{mata:[0,1,NaN]}]}));
  assert.throws(()=>periksaShot({objek:motor,shot:[{mata:pusat}]}));
});
