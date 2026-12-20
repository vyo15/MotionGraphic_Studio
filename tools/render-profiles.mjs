/** Profil encoding untuk SATU renderer Remotion yang sudah ada.
 * Tidak mengubah source/manifest. CRF dan bitrate video tidak boleh disetel bersamaan.
 * Keputusan output untuk CapCut melalui props hanya dari key yang sudah terdaftar.
 */
export const RENDER_PROFILES=Object.freeze({
  hq:Object.freeze({label:"Ekspor HQ tanpa ACC — tampilan Preview, QA tetap dilaporkan",quality:"high",capcut:false}),
  capcut:Object.freeze({label:'Legacy compatibility — motion + SFX, tanpa VO/caption (bukan publikasi)',quality:'high',capcut:true}),
  high:Object.freeze({label:'HQ Diagnostic — VO/caption existing, guide OFF pada compact',quality:'high',capcut:false}),
  social:Object.freeze({label:'Final Social HQ — VO + SFX + caption ACC',quality:'high',capcut:false}),
  'caption-review':Object.freeze({label:'Caption Review — VO + caption, bukan final',quality:'preview',capcut:false}),
  preview:Object.freeze({label:'Preview Cepat — cek gerakan, bukan master final',quality:'preview',capcut:false}),
});
export const defaultRenderProfile=mode=>mode==='full'?'social':'preview';
// Preserve the historical numeric CLI aliases; interactive quality numbers are a separate UX.
const cliProfileAliases=Object.freeze({'1':'social','2':'caption-review','3':'preview','4':'high'});
export function renderProfileChoices(project,mode){
 // Choose from the actual source contract, never from a failed gate or receipt.
 // Even a malformed declared caption contract must go through the Social gate.
 const social=mode==='full'&&project.m?.captionContract!==undefined;
 const hq=social?'social':'high';
 return [
  ['1','hq','Ekspor HQ tanpa ACC — sesuai Preview'],
  ['2','preview','Preview Cepat — cek motion, VO, caption dan sound sesuai Props'],
  ['3',hq,social?'Final Social — QA produksi wajib':'HQ untuk review FINAL ACC — QA produksi wajib'],
 ];
}
export async function chooseInteractiveRenderProfile(project,mode,ask,print=console.log){
 const choices=renderProfileChoices(project,mode);
 const fallback=mode==='full'?'1':'2';
 print('\n=== PILIH KUALITAS VIDEO ===');
 for(const [number,,label] of choices)print(`  ${number}. ${label}`);
 const picked=await ask(`Pilih 1/2/3 (Enter = ${fallback}; 0 = kembali): `);
 if(picked==='0')return null;
 const selected=choices.find(row=>row[0]===(picked||fallback));
 if(!selected)throw Error('Pilih kualitas 1, 2 atau 3.');
 return selected[1];
}
export function resolveRenderProfile(value){
 const key=Object.hasOwn(RENDER_PROFILES,value)?value:Object.hasOwn(cliProfileAliases,value)?cliProfileAliases[value]:null;
 if(!key)throw Error(`Profil render tidak dikenal: ${value}. Gunakan hq, social, caption-review, preview, high (diagnostik); capcut hanya kompatibilitas eksplisit.`);
 return key;
}
export function encoderFlags(profile){
 const p=RENDER_PROFILES[resolveRenderProfile(profile)];
 if(p.quality==='preview')return [
   '--codec=h264','--crf=23','--x264-preset=veryfast','--image-format=jpeg',
   '--pixel-format=yuv420p','--color-space=bt709','--audio-codec=aac',
   '--audio-bitrate=128k','--sample-rate=48000','--hardware-acceleration=disable',
 ];
 return [
   '--codec=h264','--crf=16','--x264-preset=slow','--image-format=png',
   '--pixel-format=yuv420p','--color-space=bt709','--audio-codec=aac',
   '--audio-bitrate=256k','--sample-rate=48000','--hardware-acceleration=disable',
 ];
}
export function capcutOverrides(defaultProps){
 if(!defaultProps||typeof defaultProps!=='object'||Array.isArray(defaultProps)){
  throw Error('Profil CapCut perlu defaultProps object dari katalog. Jalankan npm run sync.');
 }
 // Clone JSON supaya tidak mengubah referensi source/status Studio.
 const props=structuredClone(defaultProps),changed=[];
 const set=(key,value)=>{if(Object.hasOwn(props,key)){
  if(props[key]!==value){props[key]=value;changed.push(key)}
 }};
 set('showSfx',true);set('showSafeZone',false);
 set('showVoiceOver',false);set('showFinalCaptions',false);set('showMusic',false);
 set('showOnScreenCaptions',false);set('showCaptions',false);
 // Khusus pola Easy2Boot: saat on-screen captions dimatikan,
 // showSubtitles=true menyembunyikan DRAFT text VO via !showSubtitles,
 // tanpa menampilkan SubtitleTrack (dikunci oleh showOnScreenCaptions).
 if(Object.hasOwn(props,'showOnScreenCaptions')&&Object.hasOwn(props,'showSubtitles'))set('showSubtitles',true);
 else set('showSubtitles',false);
 set('scene01ShowCaptions',false);
 for(const key of Object.keys(props)){
  if(/^scene\d+ShowTextVO$/.test(key)&&typeof props[key]==='boolean')set(key,false);
 }
 return {props,changed};
}

export function finalGuideOverrides(defaultProps,designContract){
 const props=structuredClone(defaultProps),changed=[];
 if(designContract==='compact-balanced-v1')for(const key of ['showSubtitles','showSafeZone'])if(Object.hasOwn(props,key)&&props[key]!==false){props[key]=false;changed.push(key);}
 return {props,changed};
}

export const isPreviewProfile=profile=>['preview','hq','caption-review'].includes(profile);
/** Keep capture and exported pixels in the same visual state; probe differs only for capture. */
export function renderVisualProps(defaultProps,designContract,profile,{instrumented=false}={}){
 const key=resolveRenderProfile(profile);const selected=key==='capcut'?capcutOverrides(defaultProps).props:key==='high'?finalGuideOverrides(defaultProps,designContract).props:structuredClone(defaultProps);
 if(['caption-review','social'].includes(key)){if(!Object.hasOwn(selected,'showFinalCaptions'))throw Error('Project does not expose caption review props');Object.assign(selected,{showFinalCaptions:true,showVoiceOver:true,showSubtitles:false,showSafeZone:false});}
 if(selected.showFinalCaptions===true)selected.showSubtitles=false;
 if(Object.hasOwn(selected,'conceptPreview'))selected.conceptPreview=(key==='preview'||key==='hq')&&!selected.showVoiceOver&&!selected.showFinalCaptions&&!selected.showSubtitles;
 delete selected.qaSpatialIsolation;
 if(Object.hasOwn(selected,'qaSpatialCapture'))selected.qaSpatialCapture=false;
 return instrumented?{...selected,showSafeZone:false,qaSpatialCapture:false}:selected;
}
/** Actual geometry capture uses the same temporary preset resolver as rendering. */
export function spatialCaptureProps(defaultProps,designContract,{mode='preview',profile=mode==='final'?'high':'preview'}={}){
 const key=resolveRenderProfile(profile);if((mode==='preview')!==isPreviewProfile(key))throw Error('Capture mode/preset mismatch');
 return {...renderVisualProps(defaultProps,designContract,key,{instrumented:true}),qaSpatialCapture:true};
}
