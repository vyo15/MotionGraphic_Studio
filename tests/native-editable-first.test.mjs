import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {inspectNativeEditable} from '../tools/validate-addon.mjs';

const create=(jsx,targets=[{name:'S01 — Subtitle 01',source:'src/scenes/Scene01.tsx'}])=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mg-native-'));
 fs.mkdirSync(path.join(dir,'src/scenes'),{recursive:true});
 fs.mkdirSync(path.join(dir,'production'),{recursive:true});
 fs.writeFileSync(path.join(dir,'src/scenes/Scene01.tsx'),jsx);
 fs.writeFileSync(path.join(dir,'production/editable-blueprint.json'),JSON.stringify({
  schemaVersion:1,nativeTextTargets:targets,nativeVisualTargets:[],propsTextTargets:[],guiVerification:'unverified'
 }));
 return dir;
};
const good=`import {Interactive} from 'remotion';export const Scene01=()=> <Interactive.Text name="S01 — Subtitle 01" x={0} y={0} style={{translate:'0px 0px',opacity:1}}>Halo user!</Interactive.Text>;`;
function inspectCode(code,expectOk){
 const dir=create(code);
 try{
  const report=inspectNativeEditable(dir,{strict:true});
  assert.equal(report.errors.length===0,expectOk,JSON.stringify(report.errors));
  return report;
 } finally {fs.rmSync(dir,{recursive:true,force:true})}
}
test('native-editable-first accepts literal Interactive.Text + blueprint',()=>{
 const report=inspectCode(good,true);assert.equal(report.targets,1);
});
test('native-editable-first refuses SVG text disguised as editable',()=>{
 inspectCode(`import {Interactive} from 'remotion';export const Scene01=()=> <Interactive.G name="S01 — Subtitle 01" style={{opacity:1}}><text>Halo</text></Interactive.G>;`,false);
});
test('native-editable-first refuses computed child text',()=>{
 inspectCode(`import {Interactive} from 'remotion';export const Scene01=({text})=><Interactive.Text name="S01 — Subtitle 01" style={{opacity:1}}>{text}</Interactive.Text>;`,false);
});
test('native-editable-first refuses map creating merged instances',()=>{
 inspectCode(`import {Interactive} from 'remotion';export const Scene01=()=> <>{[1,2].map(i=><Interactive.Text name="S01 — Subtitle 01" style={{opacity:1}}>Halo</Interactive.Text>)}</>;`,false);
});
test('native-editable-first refuses style spreads and missing promised target',()=>{
 inspectCode(`import {Interactive} from 'remotion';const common={color:'red'};export const Scene01=()=> <Interactive.Text name="S01 — Subtitle 01" style={{...common}}>Halo</Interactive.Text>;`,false);
 const dir=create(good,[{name:'S01 — Subtitle Hilang',source:'src/scenes/Scene01.tsx'}]);
 try{assert.ok(inspectNativeEditable(dir,{strict:true}).errors.length>0);}finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('template declares its native captions, title and visual object',()=>{
 const root=path.resolve('.');
 const report=inspectNativeEditable(path.join(root,'templates/addon-starter'),{strict:true});
 assert.deepEqual(report.errors,[],JSON.stringify(report.errors));
 const blueprint=JSON.parse(fs.readFileSync(path.join(root,'templates/addon-starter/production/editable-blueprint.json'),'utf8'));
 assert.equal(report.targets,blueprint.nativeTextTargets.length+blueprint.nativeVisualTargets.length);assert.ok(report.targets>=15);
});
test('Easy2Boot final subtitles: each cue gets a unique JSX declaration; no map',{skip:!fs.existsSync(path.resolve('projects/easy2boot-multiboot-reels'))},()=>{
 const root=path.resolve('.');
 const file=fs.readFileSync(path.join(root,'projects/easy2boot-multiboot-reels/src/components/SubtitleTrack.tsx'),'utf8');
 const cueFile=fs.readFileSync(path.join(root,'projects/easy2boot-multiboot-reels/src/config/subtitles.ts'),'utf8');
 const names=[...file.matchAll(/<Interactive.Div name="(S0\d — Subtitle final \d+)"/g)].map(m=>m[1]);
 const cues=[...cueFile.matchAll(/\{from:\d+,to:\d+,text:/g)];
 assert.equal(names.length,cues.length);
 assert.equal(new Set(names).size,names.length);
 assert.doesNotMatch(file,/SUBTITLE_CUES\.map\(/);
 assert.match(file,/sceneIndex/);
});
test('Easy2Boot scene 02 & 05 draft captions no shared dynamic node',{skip:!fs.existsSync(path.resolve('projects/easy2boot-multiboot-reels'))},()=>{
 const dir=path.resolve('projects/easy2boot-multiboot-reels/src/scenes');
 const s2=fs.readFileSync(path.join(dir,'Scene02Solution.tsx'),'utf8');
 const s5=fs.readFileSync(path.join(dir,'Scene05Boot.tsx'),'utf8');
 assert.equal([...s2.matchAll(/<Interactive\.Text\s+name="S02 — Subtitle draft/g)].length,5);
 assert.equal([...s5.matchAll(/<Interactive\.Text\s+name="S05 — Subtitle VO/g)].length,5);
 assert.doesNotMatch(s5,/timings\.map\(/);
 for(const [name,src] of [["S02",s2],["S05",s5]]) {const nodes=[...src.matchAll(/<Interactive\.Text\s+name="(S0[25] — Subtitle [^"]+)"[\s\S]*?>([\s\S]*?)<\/Interactive\.Text>/g)];assert.ok(nodes.every(x=>x[2].trim()),name+" contains empty native subtitle(s); possible local edit, review ACC before restoring");}
});

test('strict add-on import gate rejects promised native captions if blueprint missing or computed',async()=>{
 const {validateAddon}=await import('../tools/validate-addon.mjs');
 const template=path.resolve('templates/addon-starter');
 const destination=fs.mkdtempSync(path.join(os.tmpdir(),'mg-addon-native-'));
 const app=path.join(destination,'test-native-video');
 try{
  fs.cpSync(template,app,{recursive:true});
  const mf=path.join(app,'motiongraphic-video.json');
  const value=JSON.parse(fs.readFileSync(mf,'utf8'));
  value.slug='test-native-video';value.id='TestNativeVideo';
  const assets=path.join(app,'src/components/SoundAssets.ts');fs.writeFileSync(assets,fs.readFileSync(assets,'utf8').replaceAll('videos/contoh-video-reels/','videos/test-native-video/'));
  fs.writeFileSync(mf,JSON.stringify(value,null,2));
  const good=validateAddon(app,{strict:true});
  assert.equal(good.ok,true,good.errors.join('\n'));
  fs.rmSync(path.join(app,'production/editable-blueprint.json'));
  const bad=validateAddon(app,{strict:true});
  assert.equal(bad.ok,false);
  assert.match(bad.errors.join('\n'),/editable-blueprint/);
 }finally{fs.rmSync(destination,{recursive:true,force:true})}
});

test('final subtitle mode suppresses S01/S02 draft captions and is present in segment preview',{skip:!fs.existsSync(path.resolve('projects/easy2boot-multiboot-reels'))},()=>{
 const root=path.resolve('projects/easy2boot-multiboot-reels/src');
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 assert.match(read('Video.tsx'),/scene01ShowCaptions=\{sceneProps\.showSubtitles\?false:/);
 assert.match(read('SegmentVideo.tsx'),/<SubtitleTrack color=\{p\.subtitleColor\} sceneIndex=\{segmentIndex\}\/>/);
 for (const id of ['reactionCaption','solutionCaption','manyCaption']){
  assert.match(read('scenes/Scene02Solution.tsx'),new RegExp(`!p\\.showSubtitles[\\s\\S]{0,300}id="${id}"`));
 }
});


test('native-editable-first refuses a repeated custom Interactive caption wrapper',()=>{
 inspectCode(`import {Interactive} from 'remotion';
 const Caption=()=> <Interactive.Text name="S01 — Subtitle 01" style={{opacity:1}}>Hello</Interactive.Text>;
 export const Scene01=()=> <><Caption/><Caption/></>;`,false);
});

// Keep legacy compatibility distinct from a verified native v4 target.
test('native CLI classifies legacy missing blueprint as INFO, not PASS or WARN',()=>{
 const dir=create(good);
 try{
  fs.rmSync(path.join(dir,'production/editable-blueprint.json'));
  fs.writeFileSync(path.join(dir,'motiongraphic-video.json'),JSON.stringify({slug:'test-legacy',editableContract:'studio-inline-v2'}));
  const r=spawnSync(process.execPath,[path.resolve('tools/qa-native-editable.mjs'),'--strict',dir],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/NOT VERIFIED/);assert.match(r.stdout,/1 INFO legacy/);assert.equal(r.stderr,'');
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('native CLI still fails v4 missing blueprint and malformed legacy blueprint',()=>{
 const dir=create(good);const mf=path.join(dir,'motiongraphic-video.json'),bp=path.join(dir,'production/editable-blueprint.json');
 const run=()=>spawnSync(process.execPath,[path.resolve('tools/qa-native-editable.mjs'),'--strict',dir],{encoding:'utf8'});
 try{
  fs.rmSync(bp);fs.writeFileSync(mf,JSON.stringify({slug:'test-v4',editableContract:'studio-direct-v4'}));
  let r=run();assert.equal(r.status,1);assert.match(r.stderr,/\[FAIL\].*editable-blueprint/);
  fs.writeFileSync(mf,JSON.stringify({slug:'test-legacy',editableContract:'studio-inline-v2'}));fs.writeFileSync(bp,'{broken');
  r=run();assert.equal(r.status,1);assert.match(r.stderr,/Blueprint JSON tidak valid/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

// The native source editor can group call-sites on a shared source line. Also,
// JSX on the next line after a bare return is valid syntax but returns undefined.
// This project-specific regression checks the active import graph, and executes
// the real compiled cover/topology functions with lightweight JSX objects (no DOM/render).
test('Sharing Printer active JSX call-sites and component return boundaries',{skip:!fs.existsSync(path.resolve('projects/sharing-printer-lan'))},async()=>{
 const {createRequire}=await import('node:module');const ts=createRequire(import.meta.url)('typescript');
 const dir=path.resolve('projects/sharing-printer-lan/src'),seen=new Set();
 function visitFile(file){
  if(seen.has(file))return;seen.add(file);
  const sf=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  const lines=new Map();
  function visit(n){
   if(ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)){
    if(/^Interactive\./.test(n.tagName.getText(sf))){const line=sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1;assert(!lines.has(line),`${file}:${line}: shared Interactive call-site line`);lines.set(line,true);}
   }
   if(ts.isReturnStatement(n)&&!n.expression&&ts.isBlock(n.parent)){
    const next=n.parent.statements[n.parent.statements.indexOf(n)+1];
    assert(!(next&&ts.isExpressionStatement(next)&&(ts.isJsxElement(next.expression)||ts.isJsxFragment(next.expression)||ts.isJsxSelfClosingElement(next.expression))),`${file}: JSX after bare return (ASI)`);
   }
   ts.forEachChild(n,visit);
  }visit(sf);
  for(const stmt of sf.statements)if(ts.isImportDeclaration(stmt)&&ts.isStringLiteral(stmt.moduleSpecifier)&&stmt.moduleSpecifier.text.startsWith('.')){
   const base=path.resolve(path.dirname(file),stmt.moduleSpecifier.text);const child=[base,base+'.ts',base+'.tsx'].find(p=>/\.tsx?$/.test(p)&&fs.existsSync(p));if(child)visitFile(child);
  }
 }
 visitFile(path.join(dir,'Video.tsx'));visitFile(path.join(dir,'SegmentVideo.tsx'));assert(seen.size>20);
});

test('Sharing Printer cover returns all final artwork; host/client remain distinct at S02/S03 handoffs; S05 preserves hidden labels',{skip:!fs.existsSync(path.resolve('projects/sharing-printer-lan'))},async()=>{
 const {createRequire}=await import('node:module');const ts=createRequire(import.meta.url)('typescript');
 const dir=path.resolve('projects/sharing-printer-lan/src'),cache=new Map();
 const react={createElement:(type,props,...children)=>({type,props:props??{},children})};
 const remotion={Interactive:new Proxy({},{get:(_,k)=>`Interactive.${String(k)}`}),interpolate:(x,input,output)=>{assert.equal(input.length,2);assert.equal(output.length,2);const q=Math.max(0,Math.min(1,(x-input[0])/(input[1]-input[0])));return output[0]+q*(output[1]-output[0]);}};
 function load(file){if(cache.has(file))return cache.get(file);const out={exports:{}};const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const req=(name)=>{if(name==='react')return react;if(name==='remotion')return remotion;assert(name.startsWith('.'),name);const base=path.resolve(path.dirname(file),name);return load([base,base+'.ts',base+'.tsx'].find(p=>fs.existsSync(p)));};
  new Function('require','module','exports',source)(req,out,out.exports);cache.set(file,out.exports);return out.exports;
 }
 function named(tree){const map=new Map();function walk(node){if(Array.isArray(node)){node.forEach(walk);return;}if(!node||typeof node!=='object')return;if(node.props?.name){assert(!map.has(node.props.name),node.props.name);map.set(node.props.name,node);}node.children?.forEach(walk);}walk(tree);return map;}
 const cover=load(path.join(dir,'components/Cover08Artwork.tsx')).Cover08Artwork;
 for(let f=0;f<180;f++){const tree=cover({frame:Math.min(f,108)});assert(tree,`cover returned nothing at frame ${f}`);if(f<108)continue;const n=named(tree);for(const [name,text] of [['Title line 1','Sharing'],['Title line 2','Printer'],['Title accent','Tanpa Wi-Fi']]){const x=n.get('S08 — '+name);assert.equal(x.children[0],text);assert.equal(x.props.style.opacity,1);}for(const name of ['Host monitor body','Client monitor body','LAN cable','USB cable','Printer casing','Printed sheet','Client success'])assert.equal(n.get('S08 — '+name).props.style.opacity,1);assert.equal(n.get('S08 — Printed sheet').props.style.translate,'0px 0px');}
 for(const [scene,t] of [['02',9.5],['03',17/30]]){const n=named(load(path.join(dir,`components/Topology${scene}.tsx`))[`Topology${scene}`]({t}));for(const [label,text,x] of [['Komputer 1','Komputer 1',282],['Komputer 2','Komputer 2',800],['IP host','192.168.10.1',282],['IP client','192.168.10.2',800]]){const node=n.get(`S${scene} — ${label}`);assert(node,`${scene} ${label}`);assert.equal(node.children[0],text);assert.equal(node.props.x,x);}}
 const s05=named(load(path.join(dir,'components/Topology05.tsx')).Topology05({t:1}));assert(!s05.has('S05 — Komputer 1')&&!s05.has('S05 — Komputer 2'));
});

// Foreground HTML/SVG layering regression: native node can exist yet be covered.
test('declared foreground SVG rejects missing positioning, z-order or isolation',()=>{
 const fixture=(style,rootStyle="isolation:'isolate'")=>`import {AbsoluteFill,Interactive} from 'remotion';export const Scene01=()=> <AbsoluteFill style={{${rootStyle}}}><AbsoluteFill style={{zIndex:0}}/><svg style={{${style}}}><Interactive.G name="Logo symbol" style={{opacity:1}}><path d="M0 0L10 10"/></Interactive.G></svg><AbsoluteFill style={{zIndex:3}}/></AbsoluteFill>;`;
 for(const [style,rootStyle,ok] of [["position:'absolute',zIndex:2",undefined,true],["",undefined,false],["position:'absolute',zIndex:0",undefined,false],["position:'absolute',zIndex:2","opacity:1",false]]){
  const dir=create(fixture(style,rootStyle),[]);
  try{const file=path.join(dir,'production/editable-blueprint.json'),b=JSON.parse(fs.readFileSync(file,'utf8'));b.nativeVisualTargets=[{name:'Logo symbol',source:'src/scenes/Scene01.tsx',foregroundSvg:true}];fs.writeFileSync(file,JSON.stringify(b));const result=inspectNativeEditable(dir);assert.equal(result.errors.length===0,ok,result.errors.join('\n'));if(!ok)assert.match(result.errors.join('\n'),/Foreground SVG/);}finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
});
