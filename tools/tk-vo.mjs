import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const presets={
 natural:[65,0,0.7,1.6],warm:[60,1.2,1,2],intimate:[55,0.6,0.4,1.4],
 cinematic:[55,1.5,0.6,2.2],dialogue:[75,0,1.6,2]
};
function check(ok,msg){if(!ok) throw Error(msg)}
function run(bin,args){
 const p=spawnSync(bin,args,{encoding:'utf8',windowsHide:true,maxBuffer:8e6});
 check(p.status===0,p.error?.message||p.stderr||bin);
 return p;
}
const ff=(...args)=>run('ffmpeg',['-nostdin','-hide_banner','-nostats','-n',...args]);
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const duration=p=>Number(run('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=duration','-of','csv=p=0',p]).stdout);
function meter(p,fx='anull'){
 const s=ff('-i',p,'-af',fx+',loudnorm=I=-17:TP=-1.5:LRA=9:print_format=json','-f','null','-').stderr;
 const m=JSON.parse(s.slice(s.lastIndexOf('{'),s.lastIndexOf('}')+1));
 check(Number.isFinite(+m.input_i),'VO senyap atau terlalu pendek');
 return [Number(m.input_i),Number(m.input_tp),Number(m.input_lra)];
}
const tokens=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
export function diff(text,words){
 const a=tokens(text), b=words.flatMap(w=>tokens(w.text).map(t=>({t,ms:w.startMs})));
 check(a.length&&b.length&&a.length*b.length<5e6,'Periksa teks dan ASR atau bagi per scene');
 const d=Array.from({length:a.length+1},()=>new Uint32Array(b.length+1));
 for(let i=0;i<=a.length;i++) for(let j=0;j<=b.length;j++)
  d[i][j]=!i||!j?i+j:Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(a[i-1]!==b[j-1].t));
 const edits=[];
 for(let i=a.length,j=b.length;i||j;){
  const n=d[i][j];
  if(i&&j&&a[i-1]===b[j-1].t){i--;j--;continue}
  const del=i&&n===d[i-1][j]+1, ins=!del&&j&&n===d[i][j-1]+1;
  edits.push({ms:del?(b[j]?.ms??b[j-1]?.ms):b[j-1].ms,expected:ins?'':a[i-1],heard:del?'':b[j-1].t,
   context:a.slice(Math.max(0,i-5),i+4).join(' ')});
  if(!ins)i--;if(!del)j--;
 }
 return edits.reverse();
}
function main(){
 const cfg=path.resolve(process.argv[2]), c=read(cfg), base=path.dirname(cfg);
 const src=p=>path.resolve(base,p);
 check(c.channel==='titipkan-kisah'&&c.takes?.length,'Khusus Titipkan Kisah, perlu takes');
 const out=fs.mkdtempSync(src('tk-vo-')), dest=n=>path.join(out,n);
 console.log(out);
 const report=['# VO Titipkan Kisah · kandidat belum ACC','Angka berurutan LUFS-I, dBTP, LRA. Selisih ASR perlu didengar.'];
 const rows=c.takes.map((take,i)=>{
  const p=src(take.file), id='T'+(i+1), sha=hash(p), seconds=duration(p), raw=meter(p);
  let edits=null;
  if(take.asr||take.transcribe){
   const dir=dest(id+'-asr');
   if(!take.asr) run(process.execPath,[fileURLToPath(new URL('./vo-caption.mjs',import.meta.url)),'transcribe',p,dir,'small']);
   const a=read(take.asr?src(take.asr):path.join(dir,'caption-asr.json'));
   check([a.audioSha256,a.originalAudioSha256].includes(sha),'ASR tidak cocok dengan '+id);
   edits=diff(c.text,a.words);
  }
  report.push('## '+id+' '+path.basename(p),seconds+' detik · asli '+raw.join(' / '),
   edits===null?'ASR belum diuji':edits.length+' selisih ASR',
   ...(edits||[]).map(e=>'- ~'+e.ms+' ms | '+(e.expected||'∅')+' → '+(e.heard||'∅')+' | '+e.context));
  return {id,p,seconds,sha,raw,edits};
 });
 const ranked=rows.filter(r=>r.edits).sort((a,b)=>a.edits.length-b.edits.length||Number(a.raw[1]>=0)-Number(b.raw[1]>=0));
 if(ranked.length)report.push('Urutan cek berdasarkan ASR lalu risiko peak saja — '+ranked.map(r=>r.id).join(', '));
 if(c.comp){
  const parts=c.comp.map(([n,s,e],i)=>{
   const t=rows[n-1];
   check(t&&Number.isFinite(s)&&Number.isFinite(e)&&s>=0&&e<=t.seconds&&e-s>.05,'Batas comp tidak valid');
   const f=dest('part'+i+'.wav');
   ff('-i',t.p,'-af','atrim=start='+s+':end='+e+',asetpts=PTS-STARTPTS,afade=t=in:d=0.005,afade=t=out:st='+(e-s-.005)+':d=0.005','-ar','48000','-ac','1','-c:a','pcm_f32le',f);
   return f;
  });
  const p=dest('comp.wav');
  ff(...parts.flatMap(f=>['-i',f]),'-filter_complex',parts.map((_,i)=>'['+i+':a]').join('')+'concat=n='+parts.length+':v=0:a=1','-c:a','pcm_f32le',p);
  rows.push({id:'comp',p,seconds:duration(p),raw:meter(p),sha:hash(p)});
  report.push('Comp mono sementara '+JSON.stringify(c.comp)+' · periksa sambungan dan timing lagi.');
 }
 for(const r of rows){
  let input=r.p;
  const mode=c.noise??'off';
  check(['off','light','deep'].includes(mode),'noise tidak valid');
  if(mode==='deep'){
   const f=dest(r.id+'-input.wav'), dir=dest(r.id+'-deep');
   fs.mkdirSync(dir);
   // Pad before inference so delay compensation cannot truncate the last syllable.
   ff('-i',input,'-af','apad=pad_dur=0.25','-ar','48000','-ac','1','-c:a','pcm_f32le',f);
   const local=process.platform==='win32' && process.env.LOCALAPPDATA &&
    path.join(process.env.LOCALAPPDATA,'Programs','DeepFilterNet','0.5.6','deep-filter.exe');
   const bin=local && fs.existsSync(local)?local:'deep-filter';
   run(bin,['--compensate-delay','-o',dir,f]);
   report.push('DeepFilterNet · '+bin+' · kompensasi delay aktif');
   const files=fs.readdirSync(dir).filter(x=>x.endsWith('.wav'));
   check(files.length===1,'Periksa output DeepFilterNet');
   input=dest(r.id+'-deep-aligned.wav');
   ff('-i',path.join(dir,files[0]),'-af','atrim=end_sample='+Math.round(r.seconds*48000),'-c:a','pcm_f32le',input);
   check(Math.abs(duration(input)-r.seconds)<0.0001,'Durasi DeepFilterNet tidak cocok');
  }
  report.push('## Kandidat '+r.id);
  r.results={};
  for(const name of ['reference',...(c.presets??['natural','warm'])]){
   const ref=name==='reference';
   check(ref||Object.hasOwn(presets,name),'Preset tidak dikenal');
   const [hp,w,a,k]=presets[name]||[];
   const fx=ref?'anull':[
    'highpass=f='+hp,mode==='light'?'afftdn=nr=6:nf=-50':'anull',
    'equalizer=f=175:t=q:w=1:g='+w,'equalizer=f=3200:t=q:w=1:g='+a,
    c.deess?'deesser=i=0.15:m=0.25':'anull',
    'acompressor=threshold=0.125:ratio='+k+':attack=18:release=170'
   ].join(',');
   const source=ref?r.p:input, [l,peak]=ref?r.raw:meter(source,fx);
   const gain=Math.min(-17-l,(ref?-1.6:2)-peak,15);
   const file=dest(r.id+'-'+name+'.wav');
   ff('-i',source,'-af',fx+',volume='+gain+'dB'+(ref?'':',aresample=96000,alimiter=limit=0.8:attack=5:release=80:level=false:latency=true'),'-ar','48000','-c:a','pcm_s24le',file);
   const metrics=meter(file),delta=duration(file)-r.seconds;
   const warn=Math.abs(delta)>.005||metrics[1]>-1||Math.abs(metrics[0]+17)>1;
   r.results[name]={metrics,delta,warn};
   report.push('- '+path.basename(file)+' '+metrics.join(' / ')+' · Δ '+delta.toFixed(4)+' s'+(warn?' · CEK level/timing':''));
  }
  check(hash(r.p)===r.sha,'Sumber berubah');
 }
 report.push('## Review Sound + Sutradara','Belum didengar. Catat per kalimat: waktu, tekanan, jeda, napas, rasa, kontinuitas, pilihan dan alasan. Regenerasi hanya setelah konfirmasi pendengaran. Jangan ganti ACC.');
 fs.writeFileSync(dest('VO-QUALITY-REPORT.md'),report.join('\n\n'));
 fs.writeFileSync(dest('review.json'),JSON.stringify({config:c,rows},null,2));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
