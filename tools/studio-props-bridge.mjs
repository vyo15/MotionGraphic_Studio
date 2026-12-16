/** Preserve "Save props to code" edits performed in native Remotion Studio.
 * Source of truth stays projects/<slug>/motiongraphic-video.json.
 * Only statically inspect JSX literals; NEVER evaluate source. Refuse conflicts. */
import { projectFolders } from './project-paths.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
export const hash=s=>createHash('sha256').update(s).digest('hex');
export const statePath=root=>path.join(root,'library','.studio-generated-state.json');
const getTS=()=>{
 try{return require('typescript')}
 catch {throw new Error('TypeScript belum terpasang. Jalankan npm ci sebelum menyinkronkan hasil edit Props Remotion. src/Root.tsx TIDAK diubah.')}
};
const unwrap=(ts,x)=>{
 while(x&&(ts.isParenthesizedExpression(x)||ts.isAsExpression(x)||ts.isTypeAssertionExpression(x)||ts.isSatisfiesExpression(x)))x=x.expression;
 return x;
};
function decode(ts,node){
 node=unwrap(ts,node);
 if(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node))return node.text;
 if(ts.isNumericLiteral(node))return Number(node.text);
 if(node.kind===ts.SyntaxKind.TrueKeyword)return true;
 if(node.kind===ts.SyntaxKind.FalseKeyword)return false;
 if(node.kind===ts.SyntaxKind.NullKeyword)return null;
 if(ts.isPrefixUnaryExpression(node)&&node.operator===ts.SyntaxKind.MinusToken&&ts.isNumericLiteral(node.operand))return -Number(node.operand.text);
 if(ts.isArrayLiteralExpression(node))return node.elements.map(x=>decode(ts,x));
 if(ts.isObjectLiteralExpression(node)){
  const obj={};
  for(const prop of node.properties){
   if(!ts.isPropertyAssignment(prop))throw new Error('Props mengandung spread/shorthand/computed, tidak aman disalin ke manifest.');
   const name=prop.name;
   if(!ts.isIdentifier(name)&&!ts.isStringLiteral(name)&&!ts.isNumericLiteral(name))throw new Error('Key Props tidak statis');
   const key=name.text;
   if(key==='__proto__'||key==='constructor'||key==='prototype')throw new Error('Key Props tidak diizinkan');
   obj[key]=decode(ts,prop.initializer);
  }
  return obj;
 }
 throw new Error('Props tidak sepenuhnya berupa literal JSON. Perubahan tidak akan ditimpa; periksa Root.tsx.');
}
/** Returns source root compositions and skeleton excluding only defaultProps values. */
export function parseCompositions(source){
 const ts=getTS();const sf=ts.createSourceFile('Root.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 if(sf.parseDiagnostics.length)throw new Error('Root.tsx mengalami kesalahan sintaks; perubahan tidak ditimpa.');
 const found=new Map(),metadata=new Map(),ranges=[];
 const walk=node=>{
  if(ts.isJsxSelfClosingElement(node)||ts.isJsxOpeningElement(node)){
   if(node.tagName.getText(sf)==='Composition'){
    const attr=key=>node.attributes.properties.find(x=>ts.isJsxAttribute(x)&&x.name.text===key);
    const id=attr('id')?.initializer;
    const props=attr('defaultProps')?.initializer;
    if(!id||!ts.isStringLiteral(id)||!props||!ts.isJsxExpression(props)||!props.expression)throw new Error('Registrasi Composition bukan literal yang aman untuk sinkronisasi.');
    if(found.has(id.text))throw new Error('Duplikat ID Composition: '+id.text);
    const plain=decode(ts,props.expression);
    if(!plain||Array.isArray(plain)||typeof plain!=='object')throw new Error('defaultProps harus object');
    found.set(id.text,plain);
    // Metadata is inspected separately from Save Props. Non-literal/missing
    // values are reported as null; captureStudioProps still compares skeletons.
    const dimensions={};for(const key of ['width','height','fps','durationInFrames']){
     const init=attr(key)?.initializer;const value=init&&ts.isJsxExpression(init)?unwrap(ts,init.expression):null;
     dimensions[key]=value&&ts.isNumericLiteral(value)?Number(value.text):null;
    }metadata.set(id.text,dimensions);
    ranges.push([props.getStart(sf),props.end]);
   }
  }
  ts.forEachChild(node,walk);
 };walk(sf);
 let skeleton=source;
 for(const [start,end] of ranges.sort((a,b)=>b[0]-a[0]))skeleton=skeleton.slice(0,start)+'={PROPS}'+skeleton.slice(end);
 // Formatting-only changes by Remotion are harmless; strings in JSX remain preserved by comparison of props.
 return {props:found,metadata,skeleton:skeleton.replace(/\s+/g,'')};
}
export function generatedStateText(rootText,entries){
 const state={version:2,rootHash:hash(rootText),rootText,propsHashes:Object.fromEntries(entries.map(v=>[v.id,hash(JSON.stringify(v.kind==='voiceGuide'?Object.fromEntries(Object.entries(v.defaultProps).filter(([k])=>k!=='voiceGuide')):v.defaultProps))])),voiceGuideIds:entries.filter(v=>v.kind==='voiceGuide').map(v=>v.id),compositionOwners:Object.fromEntries(entries.map(v=>[v.id,v.ownerId||v.id]))};
 return JSON.stringify(state,null,2)+'\n';
}
export function saveGeneratedState(root,rootText,entries){
 const dest=statePath(root);fs.mkdirSync(path.dirname(dest),{recursive:true});
 const body=generatedStateText(rootText,entries);
 if(fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')===body)return;
 const tmp=dest+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,body);fs.renameSync(tmp,dest);
}
/** Native Studio writes props to Root.tsx. Merge them to manifest before the generator overwrites Root. */
export function captureStudioProps(root){
 const stateFile=statePath(root),src=path.join(root,'src','Root.tsx');
 if(!fs.existsSync(stateFile)||!fs.existsSync(src))return 0;
 const state=JSON.parse(fs.readFileSync(stateFile,'utf8'));
 const current=fs.readFileSync(src,'utf8');
 if(hash(current)===state.rootHash)return 0;
 const old=parseCompositions(state.rootText),next=parseCompositions(current);
 if(old.skeleton!==next.skeleton)throw new Error('Root.tsx berubah selain Props. Sync dibatalkan agar perubahan native Remotion tidak tertimpa. Backup tersedia di library/.studio-generated-state.json.');
 // Segmen adalah jendela frame dari video yang sama. Perubahan Props dari setiap
 // komposisi di-merge ke satu manifest agar video lengkap tidak berbeda.
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const diff=(a,b,prefix=[])=>{
  if(equal(a,b))return [];
  if(plain(a)&&plain(b)){
   const result=[];
   for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
    if(!Object.hasOwn(b,key))result.push({path:[...prefix,key],remove:true});
    else if(!Object.hasOwn(a,key))result.push({path:[...prefix,key],value:b[key]});
    else result.push(...diff(a[key],b[key],[...prefix,key]));
   }
   return result;
  }
  return [{path:prefix,value:b}];
 };
 const changesByOwner=new Map();
 const voiceGuideChanges=[];
 const guideIds=new Set(state.voiceGuideIds||[]);
 for(const id of old.props.keys())if(!next.props.has(id))throw new Error('Composition hilang saat save Props: '+id);
 for(let [id,props] of next.props){
  let oldProps=old.props.get(id);
  if(!oldProps)throw new Error('Composition berubah: '+id);
  if(equal(props,oldProps))continue;
  if(guideIds.has(id)){
    const owner=state.compositionOwners?.[id]??id;
    const mf=rootProjectManifest(root,owner);
    if(!mf)throw new Error('Manifest guide tidak ditemukan: '+owner);
    const nar=path.join(path.dirname(mf),'src','config','narration.json');
    if(!fs.existsSync(nar))throw new Error('Naskah guide tidak ditemukan: '+owner);
    const narration=JSON.parse(fs.readFileSync(nar,'utf8'));
    const original=oldProps.voiceGuide;
    const updated=props.voiceGuide;
    if(!updated||!Array.isArray(updated.beats))throw new Error('voiceGuide.beats harus array');
    if(!equal(original,updated)){
      if(!equal(narration.beats,original.beats))throw new Error('KONFLIK: narration.json juga berubah di luar Studio; edit VO tidak ditimpa');
      let prev=0;
      for(const [i,b] of updated.beats.entries()){
        if(typeof b.scene!=='string'||typeof b.text!=='string'||!Number.isInteger(b.startFrame)||!Number.isInteger(b.endFrame)||b.startFrame!==prev||b.endFrame<=prev){
          throw new Error('VO beat '+i+' tidak valid/berurutan; perbaiki di Props');
        }
        prev=b.endFrame;
      }
      const manifest=JSON.parse(fs.readFileSync(mf,'utf8'));
      if(prev!==manifest.durationInFrames)throw new Error('Total beat VO harus sama dengan durasi video');
      voiceGuideChanges.push({file:nar,data:{...narration,status:updated.status||'draft',beats:updated.beats}});
    }
    props=Object.fromEntries(Object.entries(props).filter(([k])=>k!=='voiceGuide'));
    oldProps=Object.fromEntries(Object.entries(oldProps).filter(([k])=>k!=='voiceGuide'));
    if(equal(props,oldProps))continue;
  }
  const owner=state.compositionOwners?.[id]??id;
  const item=rootProjectManifest(root,owner);
  if(!item)throw new Error('Manifest project ID tidak ditemukan: '+owner);
  const existing=changesByOwner.get(owner);
  const manifest=existing?.manifest??JSON.parse(fs.readFileSync(item,'utf8'));
  if(hash(JSON.stringify(manifest.defaultProps??{}))!==state.propsHashes[id]){
   throw new Error('Props Remotion dan manifest sama-sama diubah untuk '+owner+'. Sync dibatalkan untuk menghindari kehilangan data.');
  }
  const combined=existing?.props??structuredClone(manifest.defaultProps??{});
  let applied=false;
  for(const patch of diff(oldProps,props)){
   // compact-balanced-v1 full/scene default is motion-only. A native
   // preview toggle must not persist an invalid manifest or block next dev.
   // Preserve all other legitimate edits; legacy projects keep their props.
   if(manifest.designContract==='compact-balanced-v1'&&patch.path.length===1&&patch.path[0]==='showSubtitles'&&(patch.remove||patch.value!==false)){
    console.warn('[VO GUIDE] '+owner+': showSubtitles is preview-only; default remains false. Use VO-Guide for persistent narration review.');
    continue;
   }
   applied=true;
   let node=combined,baseline=manifest.defaultProps??{};
   for(const key of patch.path.slice(0,-1)){
    if(!plain(node[key]))node[key]={};
    node=node[key];baseline=plain(baseline)?baseline[key]:undefined;
   }
   const leaf=patch.path.at(-1);
   const before=plain(baseline)?baseline[leaf]:undefined;
   const current=node[leaf];
   if(!equal(current,before)&&!equal(current,patch.value)){
    throw new Error('Dua komposisi mengubah Props yang sama secara berbeda: '+owner+' / '+patch.path.join('.'));
   }
   if(patch.remove)delete node[leaf];
   else node[leaf]=patch.value;
  }
  if(applied)changesByOwner.set(owner,{file:item,manifest,props:combined,id:owner});
 }
 const changes=[...changesByOwner.values()];
 // All conflicts are checked before any narration or manifest file is written.
 const back=path.join(root,'library','backups','studio-props');fs.mkdirSync(back,{recursive:true});
 const tag=new Date().toISOString().replace(/[:.]/g,'-');
 for(const ch of changes){
  fs.copyFileSync(ch.file,path.join(back,`${ch.id}-${tag}.json`));
  ch.manifest.defaultProps=ch.props;
  const temp=ch.file+'.'+process.pid+'.tmp';fs.writeFileSync(temp,JSON.stringify(ch.manifest,null,2)+'\n');fs.renameSync(temp,ch.file);
  console.log('[REMOTION PROPS] Edit Studio disimpan ke manifest '+ch.id+' (semua segmen tersinkron)');
 }
 for(const ch of voiceGuideChanges){
  const backup=path.join(root,'library','backups','vo-guide');fs.mkdirSync(backup,{recursive:true});
  const name=path.basename(path.dirname(path.dirname(path.dirname(ch.file))));
  const tag=new Date().toISOString().replace(/[:.]/g,'-')+'-'+process.pid;
  fs.copyFileSync(ch.file,path.join(backup,name+'-'+tag+'.json'));
  const tmp=ch.file+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,JSON.stringify(ch.data,null,2)+'\n');fs.renameSync(tmp,ch.file);
  console.log('[VO GUIDE] Edit Studio disimpan: '+path.relative(root,ch.file));
 }
 return changes.length + voiceGuideChanges.length;
}
function rootProjectManifest(root,id){
 const base=path.join(root,'projects');
 for(const e of projectFolders(root)){
  const f=e.manifest;
  if(fs.existsSync(f)&&JSON.parse(fs.readFileSync(f,'utf8')).id===id)return f;
 }
 return null;
}
