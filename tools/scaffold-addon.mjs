#!/usr/bin/env node
/** Optional standardized add-on starter; never installs into active projects automatically. */
import { projectDirectory, channelFolder } from './project-paths.mjs';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {validSlug,validateAddon} from './validate-addon.mjs';
import {compactStarterTokens} from './spatial-profiles.mjs';
import {provisionProjectFonts} from './font-library.mjs';
import {appendClosing} from './titipkan-kisah-closing.mjs';
import {soundPlanRows} from './qa-sound-cues.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
let createdPackage=null;
try{
 const [slug,id,...args]=process.argv.slice(2);
 const wordCaption=args.includes('--word-caption');
 const phraseCaption=args.includes('--cinematic-preview'),phraseFinal=args.includes('--cinematic-final');
 if([wordCaption,phraseCaption,phraseFinal].filter(Boolean).length>1)throw Error('Choose one caption opt-in');
 const channelArgs=args.filter(x=>x.startsWith('--channel='));
 if(channelArgs.length>1)throw Error('Choose one channel profile');
 const channelProfile=channelArgs[0]?.slice('--channel='.length);
 if(channelArgs.length&&!['titipkan-kisah','teknologi'].includes(channelProfile))throw Error('channelProfile tidak didukung');
 const words=args.filter(x=>!['--word-caption','--cinematic-preview','--cinematic-final'].includes(x)&&!x.startsWith('--channel='));
 if(words.some(x=>x.startsWith('--')))throw Error('Unknown scaffold option');
 if(!validSlug(slug)||!/^[A-Z][A-Za-z0-9]{2,80}$/.test(id||'')||!words.length)throw Error('Pakai: npm run addon:scaffold -- <slug> <IdUnik> <judul bebas> [--channel=teknologi | --channel=titipkan-kisah] [--word-caption | --cinematic-preview | --cinematic-final]');
 const title=words.join(' ');
 const packageRoot=path.join(ROOT,'exports/file-change-only',slug);
 const group=channelFolder(channelProfile)??'minimal-editorial';
 const destination=path.join(packageRoot,'projects',group,slug);
 if(fs.existsSync(packageRoot)||fs.existsSync(projectDirectory(ROOT,slug,{allowMissing:true})))throw Error('Folder sudah ada; tidak ditimpa: '+slug);
 fs.mkdirSync(path.dirname(packageRoot),{recursive:true});
 fs.mkdirSync(packageRoot);createdPackage=packageRoot;
 fs.mkdirSync(path.dirname(destination),{recursive:true});
 fs.cpSync(path.join(ROOT,'templates/addon-starter'),destination,{recursive:true,force:false,errorOnExist:true});
 const design=path.join(destination,'src/config/design.ts');const tokenText='export const SAFE_AREA = '+JSON.stringify(compactStarterTokens())+' as const;';fs.writeFileSync(design,fs.readFileSync(design,'utf8').replace(/export const SAFE_AREA = [^;]+;/,tokenText));
 const mf=path.join(destination,'motiongraphic-video.json');const manifest=JSON.parse(fs.readFileSync(mf,'utf8'));
 const oldSlug=manifest.slug,oldId=manifest.id;
 Object.assign(manifest,{id,slug,title,productionStage:'draft'});
 // Explicit authoring metadata only: never choose style/caption from channel.
 delete manifest.channelProfile;
 if(channelProfile){manifest.channelProfile=channelProfile;manifest.creativeProfile='minimal-editorial';}
 if(channelProfile==='titipkan-kisah'){manifest.characterProofContract='actor-scoped-v1';manifest.performanceProofContract='directed-performance-v1';}
 if(channelProfile==='titipkan-kisah' && !args.includes('--word-caption')){
  // Only generated story drafts opt in. Raw renders remain clean.
  manifest.defaultProps.conceptPreview=false;
  fs.copyFileSync(path.join(ROOT,'templates/caption-review/ProvisionalPhrase.tsx'),
    path.join(destination,'src/components/ProvisionalPhrase.tsx'));
  for(const file of ['Video.tsx','SegmentVideo.tsx']){
   const target=path.join(destination,'src',file);
   const source=fs.readFileSync(target,'utf8');
   if(!source.includes('type Props={')||!source.includes('<FinalCaptionTrack '))throw Error('Starter caption anchors missing');
   const offset=file==='Video.tsx'?'0':'segment.startFrame';
   fs.writeFileSync(target,"import {ProvisionalPhrase} from './components/ProvisionalPhrase';\n"+
    source.replace('type Props={','type Props={conceptPreview?:boolean;')
      .replace('<FinalCaptionTrack ', '<ProvisionalPhrase {...p} offset={'+offset+'}/><FinalCaptionTrack '));
  }
 }
 // The demo template is explicitly opted in; a new project is not.
 if(phraseFinal)manifest.captionContract='cinematic-phrase-v2';
 else if(phraseCaption)manifest.captionContract='cinematic-phrase-preview-v2';
 else if(!wordCaption)delete manifest.captionContract;
 manifest.segments=manifest.segments.map(s=>({...s,id:s.id.replace(oldId,id)}));
 const map=path.join(destination,'src/components/SoundAssets.ts');fs.writeFileSync(map,fs.readFileSync(map,'utf8').replaceAll('videos/'+oldSlug+'/','videos/'+slug+'/'));
 if(channelProfile==='titipkan-kisah')appendClosing(destination,manifest,soundPlanRows);
 fs.writeFileSync(mf,JSON.stringify(manifest,null,2)+'\n');
 provisionProjectFonts(ROOT,destination);
 const v=validateAddon(destination,{root:ROOT,strict:true});
 if(!v.ok)throw Error('Scaffold gagal validasi: '+v.errors.join('; '));
 console.log('[SCAFFOLD] '+packageRoot);
 console.log('Draft contoh kerja; sesuaikan seluruh cerita dan metadata. Starter contoh Minimal Editorial (Win + R), bukan starter POV/UI atau video siap produksi. Channel: ' + (channelProfile??'belum dipilih') + '. Jika primary style berbeda, author source sesuai style dan path aktual; metadata channel tidak mengganti visual. Caption opt-in via --word-caption, --cinematic-preview (preview-only), atau --cinematic-final (review/ACC gate wajib). Paket produksi FILE CHANGE ONLY: projects/'+group+'/'+slug+'/; copy ke root Master setelah backup.');
}catch(e){if(createdPackage)fs.rmSync(createdPackage,{recursive:true,force:true});console.error('[SCAFFOLD ERROR] '+e.message);process.exitCode=1}
