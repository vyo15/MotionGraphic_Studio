import {coordinatedHints} from './tk-director.mjs';
import {readdirSync,readFileSync,lstatSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,relative} from 'node:path';
import {createInterface} from 'node:readline/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const channel=join(root,'projects','titipkan-kisah');
const files={naskah:'SCRIPT.md',scene:'STORYBOARD.md',status:'PRODUCTION-STATE.json',
  aset:'PANDUAN-EDIT-ASSET.md',layer:'EDITABLE-LAYER-MAP.md',qa:'QA-REPORT.md',vo:'VO-GUIDE.md'};
const tiers={
  ringan:['gpt-6-luna','low'], rutin:['gpt-6.2-sol','medium'],
  kompleks:['gpt-6.3-astra','high'], master:['gpt-6.3-astra','xhigh']
};
function classify(q){
  if(/\baudit\b/i.test(q)&&/\b(master|arsitektur)\b/i.test(q)) return 'master';
  if(/\b(qa|audit|sutradara|debug\w*|kompleks|kinematika|sinkronisasi|seluruh|semua scene|lintas scene|rombak)\b/i.test(q)) return 'kompleks';
  if(/\b(revisi|ubah|buat\w*|tulis\w*|edit|geser|perbaiki|ide|analisis|evaluasi|kenapa|bagaimana|gimana|jelaskan|bandingkan|hapus|render)\b/i.test(q)) return 'rutin';
  return /\b(cari\w*|lokasi|mana|cek|status|file|daftar)\b/i.test(q)?'ringan':'rutin';
}
function lookup(kind,term){
  let hits=0, scanned=0;
  for(const d of readdirSync(channel,{withFileTypes:true})){
    if(!d.isDirectory()||d.isSymbolicLink()) continue;
    const path=join(channel,d.name,files[kind]);
    const info=lstatSync(path,{throwIfNoEntry:false});
    if(!info?.isFile()) continue;
    scanned++;
    const lines=readFileSync(path,'utf8').split(/\r?\n/);
    for(const [i,line] of lines.entries()){
      const pos=line.toLowerCase().indexOf(term.toLowerCase());
      if(pos<0) continue;
      if(++hits<=20) console.log(relative(root,path)+':'+(i+1)+' '+line.slice(Math.max(0,pos-70),pos+130).trim());
    }
  }
  console.log(hits+' baris cocok dalam '+scanned+' berkas yang diperiksa. Maksimal 20 hasil. Lokal, tanpa model.');
}
async function main(){
  const args=process.argv.slice(2);
  const dry=args[0]==='--dry-run';
  if(dry) args.shift();
  let q=args.join(' ').trim();
  if(!q){
    const rl=createInterface({input:process.stdin,output:process.stdout});
    console.log('Titipkan Kisah | Cari naskah: kata kunci | Pertanyaan lain memakai Codex baca-saja');
    try{q=(await rl.question('Pesan > ')).trim()}finally{rl.close()}
  }
  if(!q) return;
  const match=q.match(/^(?:tolong |coba )?cari(?:kan)? (naskah|scene|status|aset|layer|qa|vo)(\s*:\s*|\s+)(.*)$/i);
  if(match && (match[2].includes(':') || !/\b(dan|lalu|kemudian|yang|serta|terus)\b|[?]/i.test(match[3]))){
    if(!match[3].trim()) return console.log('Masukkan kata kunci.');
    return lookup(match[1].toLowerCase(),match[3].trim().replace(/^"(.+)"$/,'$1'));
  }
  const [model,effort]=tiers[classify(q)];
  console.log('Codex | '+model+' | '+effort+' | read-only');
  const roles=coordinatedHints(q);
  const directive=roles.length
    ? 'Baca docs/creative/sutradara-titipkan-kisah/SKILL.md setelah routing Master. Koordinasikan sesuai bukti dan fokus pengguna. Petunjuk awal yang bisa disesuaikan — '+roles.join(', ')+'. '
    : '';
  const art=roles.includes('Art Director') ? 'Baca docs/creative/sutradara-titipkan-kisah/references/art/art-director.md untuk koordinasi visual. ' : '';
  const space=roles.includes('Spatial QA') ? 'Baca docs/creative/sutradara-titipkan-kisah/references/spatial/pilih-representasi.md untuk pilihan 2D atau 3D. ' : '';
  if(dry){
    if(directive) console.log(directive+art+space);
    return;
  }
  const result=spawnSync('codex',['exec','--cd',root,'--sandbox','read-only','--model',model,'--effort',effort,'-'],{
    cwd:root,stdio:['pipe','inherit','inherit'],
    input:directive+art+space+'Konsultasi baca-saja Titipkan Kisah di projects/titipkan-kisah. Untuk pencarian sederhana pilih file relevan saja. Ikuti aturan Master untuk pekerjaan produksi. Jika diminta perubahan, berikan usulan saja. Pertanyaan pengguna:\n'+q
  });
  if(result.error) throw result.error;
  process.exitCode=result.status??1;
}
await main();
