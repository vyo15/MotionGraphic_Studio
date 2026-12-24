// Pilihan representasi 2D/3D dan cek bidang datar untuk Titipkan Kisah.
// Menghitung angka deklarasi saja. Tidak merender dan tidak membuktikan piksel.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export const BATAS={tetap:3,berlapis:12,miring:20,tebal:0.02};
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(...a);
const angle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b)/(len(a)*len(b)))))*180/Math.PI;
const vec=(p,nama)=>{
  if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)) throw Error(nama+' harus [x,y,z] angka');
  return p;
};
// Kebalikan putaran worldAnchor: arah dunia -> ruang lokal benda.
const lokal=([x,y,z],derajat)=>{
  const r=derajat*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
  return [c*x-s*z,y,s*x+c*z];
};

// Normal bidang bila semua titik sebidang (atau segaris), null bila bervolume.
export function bidangDatar(titik){
  const p=titik.map(t=>vec(t,'titik'));
  if(p.length<4) throw Error('minimal 4 titik untuk memeriksa volume');
  const arah=p.map(t=>sub(t,p[0]));
  const a=arah.reduce((m,v)=>len(v)>len(m)?v:m);
  if(len(a)===0) throw Error('semua titik sama');
  const n=arah.map(v=>cross(a,v)).reduce((m,v)=>len(v)>len(m)?v:m);
  if(len(n)<1e-9*len(a)**2) return {normal:null};
  const normal=n.map(v=>v/len(n));
  const jarak=arah.map(v=>dot(v,normal));
  return (Math.max(...jarak)-Math.min(...jarak))/len(a)<BATAS.tebal?{normal}:null;
}

export function periksaShot({objek,shot}={}){
  if(!['datar','sederhana','kompleks'].includes(objek?.bentuk)) throw Error('objek.bentuk: datar, sederhana atau kompleks');
  if(!['utama','latar'].includes(objek.peran)) throw Error('objek.peran: utama atau latar');
  if(!Array.isArray(shot)||!shot.length) throw Error('shot minimal satu pose');
  const pusat=vec(objek.pusat,'objek.pusat');
  const mata=shot.map(s=>vec(s.mata,'shot.mata'));
  const pandang=shot.map((s,i)=>{
    const putar=s.putarObjek??0;
    if(!Number.isFinite(putar)) throw Error('putarObjek harus angka');
    const v=sub(mata[i],pusat);
    if(len(v)===0) throw Error('mata kamera berada di pusat benda');
    return lokal(v,putar);
  });
  let sudut=0;
  for(const a of pandang) for(const b of pandang) sudut=Math.max(sudut,angle(a,b));
  const berpindah=mata.some(m=>len(sub(m,mata[0]))>0.01);
  const {bentuk,peran,interaksi}=objek;
  let metode;
  if(bentuk==='datar') metode='svg-planar';
  else if(sudut<=BATAS.tetap) metode='ilustrasi-2d';
  else if(sudut<=BATAS.berlapis && !interaksi) metode='berlapis-2.5d';
  else if(sudut>BATAS.berlapis && bentuk==='kompleks' && peran==='utama') metode='mesh-3d';
  else metode='geometri-svg';

  const temuan=[];
  const datar=bentuk!=='datar' && objek.titik ? bidangDatar(objek.titik) : null;
  if(datar){
    if(metode!=='ilustrasi-2d') temuan.push('Semua titik sebidang: benda tidak punya volume untuk '+metode+'.');
    else if(!datar.normal) temuan.push('Semua titik segaris: bidang gambar tidak dapat diperiksa.');
    else {
      const miring=angle(datar.normal,sub(mata[0],pusat));
      const dariDepan=Math.min(miring,180-miring);
      if(dariDepan>BATAS.miring) temuan.push('Gambar datar dilihat miring '+dariDepan.toFixed(0)+'°: akan terbaca seperti karton. Gambar ulang dari sudut mata ini atau beri volume.');
    }
  }
  return {
    metode,
    perubahanSudutDerajat:Number(sudut.toFixed(1)),
    mataBerpindah:berpindah,
    butuhKeputusanDependency:metode==='mesh-3d',
    volumeDiperiksa:bentuk!=='datar' && Boolean(objek.titik),
    temuan,
    status:temuan.length?'GAGAL':'TANPA_TEMUAN'
  };
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(!process.argv[2]) throw Error('Pakai: node tools/tk-spatial.mjs shot.json');
    const hasil=periksaShot(JSON.parse(readFileSync(process.argv[2],'utf8')));
    console.log(JSON.stringify(hasil,null,2));
    if(hasil.status==='GAGAL') process.exitCode=1;
  }catch(e){console.error('[FAIL] '+e.message);process.exitCode=2;}
}
