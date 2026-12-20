/** One folder discovery for channel, legacy and style-first projects. No writes, no implicit relocation. */
import fs from 'node:fs';
import path from 'node:path';
export const STYLES=Object.freeze(['minimal-editorial','realistic-ui','immersive-pov-flat-vector']);
export const CHANNELS=Object.freeze({'titipkan-kisah':'titipkan-kisah','project-v':'teknologi'});
export const channelFolder=profile=>Object.keys(CHANNELS).find(key=>CHANNELS[key]===profile);
const grouped=name=>STYLES.includes(name)||Object.hasOwn(CHANNELS,name);
const validSlug=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{1,48}$/.test(s);
export function parseProjectPath(rel){
 if(typeof rel!=='string'||rel.includes('\\'))return null;
 const parts=rel.split('/');
 if(parts[0]!=='projects'||![2,3].includes(parts.length))return null;
 const slug=parts.at(-1),group=parts.length===3?parts[1]:null;
 const channel=Object.hasOwn(CHANNELS,group)?CHANNELS[group]:null;
 const style=channel?null:group;
 if(!validSlug(slug)||group===null&&grouped(slug)||style!==null&&!STYLES.includes(style))return null;
 return {slug,style,relative:rel,...(channel?{channel}:{})};
}
export function projectFilePath(rel){
 const a=rel.split('/');if(a[0]!=='projects')return null;
 const n=grouped(a[1])&&a.length>=4?3:2;
 const p=parseProjectPath(a.slice(0,n).join('/'));
 return p&&a.length>n?{...p,file:a.slice(n).join('/')}:null;
}
export function projectFolders(root,{projectsDir=path.resolve(root,'projects')}={}){
 const base=path.resolve(projectsDir),out=[],seen=new Set();
 if(!fs.existsSync(base))return out;
 if(fs.lstatSync(base).isSymbolicLink()||!fs.lstatSync(base).isDirectory())throw Error('Unsafe projects directory');
 const sorted=dir=>fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'));
 const add=(entry,style=null)=>{
  const relative=['projects',...(style?[style]:[]),entry.name].join('/'),dir=path.join(base,...(style?[style]:[]),entry.name),key=entry.name.toLowerCase();
  if(entry.isSymbolicLink())throw Error('Linked project rejected: '+relative);
  if(!entry.isDirectory())return;
  if(seen.has(key))throw Error('Duplicate project folder/slug: '+entry.name);
  seen.add(key);const manifest=path.join(dir,'motiongraphic-video.json');
  if(fs.existsSync(manifest)&&(!fs.lstatSync(manifest).isFile()||fs.lstatSync(manifest).isSymbolicLink()))throw Error('Unsafe manifest: '+relative);
  const channel=Object.hasOwn(CHANNELS,style)?CHANNELS[style]:null;
  if(channel&&fs.existsSync(manifest)&&JSON.parse(fs.readFileSync(manifest,'utf8')).channelProfile!==channel)
   throw Error('channelProfile tidak cocok dengan folder '+relative+' (perlu '+channel+')');
  out.push({name:entry.name,slug:entry.name,style:channel?null:style,dir,relative,manifest,...(channel?{channel}:{})});
 };
 for(const e of sorted(base)){
  if(e.name.startsWith('.')||e.name.startsWith('_'))continue;
  if(e.isSymbolicLink())throw Error('Linked project rejected: '+e.name);
  if(!e.isDirectory())continue;
  const dir=path.join(base,e.name);
  if(grouped(e.name)){
   if(sorted(dir).some(child=>child.name==='motiongraphic-video.json'))throw Error('Reserved style directory cannot also be a legacy project: '+e.name);
   for(const child of sorted(dir)){if(child.name.startsWith('.')||child.name.startsWith('_'))continue;add(child,e.name);}
  }else add(e);
 }
 return out.sort((a,b)=>a.name.localeCompare(b.name,'en'));
}
export function projectDirectory(root,slug,{allowMissing=false}={}){
 if(!validSlug(slug))throw Error('Invalid project slug: '+slug);
 const found=projectFolders(root).find(p=>p.name===slug);
 if(found)return found.dir;
 if(allowMissing)return path.join(root,'projects',slug);
 throw Error('Project not found: '+slug);
}
export function registeredProjectDirectory(root,video){
 const parsed=parseProjectPath(video.projectDir);
 if(video.projectDir&&!parsed)throw Error('Unsafe registry project path: '+video.projectDir);
 const slug=video.slug??parsed?.slug;
 if(parsed&&slug!==parsed.slug)throw Error('Registry slug/path mismatch: '+slug);
 const dir=projectDirectory(root,slug,{allowMissing:true});
 if(video.projectDir&&path.resolve(root,video.projectDir)!==path.resolve(dir))throw Error('Stale registry project path: '+video.slug+'; run dev/sync');
 return dir;
}
/** Reject symlink components before an explicit import/restore creates a directory. */
export function assertProjectDestination(root,relative){
 const p=parseProjectPath(relative);if(!p)throw Error('Unsafe project destination: '+relative);
 let target=path.resolve(root);
 for(const part of relative.split('/')){target=path.join(target,part);if(fs.existsSync(target)||fs.readdirSync(path.dirname(target),{withFileTypes:true}).some(e=>e.name===part)){const st=fs.lstatSync(target);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Unsafe destination component: '+target);}else break;}
 return path.resolve(root,relative);
}
