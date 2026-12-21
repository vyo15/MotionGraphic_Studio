import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
/** Authored procedural instrumental DRAFT. No samples, borrowed melody, recorded instruments, external assets, or dependencies. CLI: node score-generator.mjs score.json output.wav */
const [input,output]=process.argv.slice(2);if(!input||!output)throw Error('score.json output.wav required');if(fs.existsSync(output))throw Error('Output already exists');
const score=JSON.parse(fs.readFileSync(input,'utf8')),R=48000,N=score.endFrame*1600;
const dryL=new Float32Array(N),dryR=new Float32Array(N),hz=n=>440*2**((n-69)/12),poly=(t,a)=>Math.max(0,Math.min(1,t/a)),smooth=x=>x*x*(3-2*x);
const tone=(start,frames,n,amp,kind,pan=0)=>{
const off=Math.round(start*1600),count=Math.min(N-off,Math.round(frames*1600)),f=hz(n);
for(let i=0;i<count;i++){const t=i/R,d=count/R;if(t>=d)break;let env,signal;const w=2*Math.PI*f*t;
if(kind==='pad'){env=smooth(poly(t,Math.min(.7,d*.25)))*smooth(poly(d-t,Math.min(.8,d*.28)));signal=Math.sin(w+.08*Math.sin(2*Math.PI*.23*t))+.21*Math.sin(w*1.002)+.095*Math.sin(2*w);}
else{env=Math.min(1,t/.012)*Math.exp(-1.55*t)*smooth(poly(d-t,Math.min(.20,d*.18)));signal=Math.sin(w)+.32*Math.sin(2.001*w)*Math.exp(-.9*t)+.11*Math.sin(3.003*w)*Math.exp(-2.1*t)+.037*Math.sin(4*w)*Math.exp(-3*t);}
const y=amp*env*signal;dryL[off+i]+=y*Math.sqrt((1-pan)/2);dryR[off+i]+=y*Math.sqrt((1+pan)/2);
}};
for(const c of score.chords){for(let i=0;i<c.notes.length;i++)tone(c.start,c.end-c.start,c.notes[i],c.gain/(1+i*.22),'pad',[-.18,.15,0][i%3]);}
for(const [frame,n,amp] of score.notes)tone(frame,Math.min(98,score.endFrame-frame),n,amp,'key',(n%3-1)*.12);
const env=score.envelope;let k=0,peak=0,sq=0;
for(let i=0;i<N;i++){const f=i/1600;while(k+1<env.length-1&&f>env[k+1][0])k++;const [x,a]=env[k],[z,b]=env[Math.min(k+1,env.length-1)];const t=z===x?1:Math.min(1,Math.max(0,(f-x)/(z-x))),g=a+(b-a)*smooth(t);const l=dryL[i]+(i>1680?dryL[i-1680]*.12:0)+(i>5616?dryR[i-5616]*.056:0),r=dryR[i]+(i>2424?dryR[i-2424]*.12:0)+(i>6192?dryL[i-6192]*.056:0);dryL[i]=l*g;dryR[i]=r*g;peak=Math.max(peak,Math.abs(dryL[i]),Math.abs(dryR[i]));sq+=dryL[i]**2+dryR[i]**2;}
const scale=Math.min(10**(-31/20)/Math.sqrt(sq/(N*2)),10**(-12/20)/peak);
const wav=Buffer.alloc(44+N*4);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(R,24);wav.writeUInt32LE(R*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){wav.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(dryL[i]*scale*32767))),44+i*4);wav.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(dryR[i]*scale*32767))),46+i*4);}
fs.writeFileSync(output,wav,{flag:'wx'});console.log(JSON.stringify({frames:score.endFrame,samples:N,sha256:crypto.createHash('sha256').update(wav).digest('hex'),samplePeakDb:20*Math.log10(peak*scale),rmsDb:20*Math.log10(Math.sqrt(sq/(N*2))*scale)}));
