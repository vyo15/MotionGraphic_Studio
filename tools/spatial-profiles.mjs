import fs from 'node:fs';
const positive=v=>Number.isFinite(v)&&v>0;
export function validateSpatialProfiles(data){
 const {reference:r,profiles:p}=data??{};
 if(data?.schemaVersion!==1||!r||![r.width,r.height].every(v=>Number.isInteger(v)&&v>0)||!p||!Object.hasOwn(p,'legacy')||!Object.hasOwn(p,'compact-balanced-v1'))throw Error('Invalid spatial profiles');
 for(const [id,v] of Object.entries(p)){
  const s=v?.safe;if(!s||!['top','bottom','left','right'].every(k=>Number.isFinite(s[k])&&s[k]>=0)||s.left+s.right>=r.width||s.top+s.bottom>=r.height||!Number.isFinite(v.renderTolerance)||v.renderTolerance<0)throw Error('Invalid safe zone '+id);
  if(id!=='legacy'&&(![v.visualBottom,v.guideTop,v.guideBottom,v.guideGap,v.grid,v.guideFontMin,v.guideFontMax].every(positive)||v.visualBottom<=s.top||v.guideTop-v.visualBottom<v.guideGap||v.guideBottom<=v.guideTop||v.guideBottom>r.height-s.bottom||v.guideFontMax<v.guideFontMin))throw Error('Invalid visual/guide regions '+id);
 }
 const c=p['compact-balanced-v1'],z=c.composition;
 if(!z||!['highlightTop','highlightBottom','objectTop','objectBottom','supportTop','supportBottom','objectSupportGapMin','objectSupportGapMax','contentCaptionGapIdealMin','contentCaptionGapIdealMax'].every(k=>positive(z[k]))||z.highlightTop<c.safe.top||z.highlightBottom<=z.highlightTop||z.objectTop<z.highlightBottom||z.objectBottom<=z.objectTop||z.supportTop-z.objectBottom<z.objectSupportGapMin||z.supportBottom<=z.supportTop||z.supportBottom>c.visualBottom||z.objectSupportGapMax<z.objectSupportGapMin||z.contentCaptionGapIdealMin<c.guideGap||z.contentCaptionGapIdealMax<z.contentCaptionGapIdealMin)throw Error('Invalid composition recommendations');
 const social=data.socialPlacements,ad=social?.['instagram-reels-ads'];
 if(social?.['instagram-organic']?.profile!=='compact-balanced-v1'||social['instagram-organic'].kind!=='internal-conservative'||ad?.kind!=='advisory-only'||!['top','bottom','left','right'].every(k=>positive(ad.marginFraction?.[k])&&ad.marginFraction[k]<1)||ad.marginFraction.top+ad.marginFraction.bottom>=1||ad.marginFraction.left+ad.marginFraction.right>=1)throw Error('Invalid social placement reference');
 return data;
}
export const spatialProfiles=validateSpatialProfiles(JSON.parse(fs.readFileSync(new URL('../contracts/spatial-profiles.json',import.meta.url),'utf8')));
export function resolveSpatialProfile(m=spatialProfiles.reference){
 const id=m.designContract??'legacy',p=spatialProfiles.profiles[id];
 if(!Object.hasOwn(spatialProfiles.profiles,id)||!p)throw Error('Unknown spatial profile: '+id);
 if(![m.width,m.height].every(v=>Number.isInteger(v)&&v>0))throw Error('Invalid composition dimensions');
 const {width,height}=spatialProfiles.reference,sx=m.width/width,sy=m.height/height;
 const {top,bottom,left,right}=p.safe;
 const safe={x:left*sx,y:top*sy,w:(width-left-right)*sx,h:(height-top-bottom)*sy};
 const guide=p.guideTop===undefined?null:{x:safe.x,y:p.guideTop*sy,w:safe.w,h:(p.guideBottom-p.guideTop)*sy};
 // Design System §5A: cinematic phrases allow two lines. VO Guide stays isolated.
 const phrase=['cinematic-phrase-preview-v1','cinematic-phrase-v1','cinematic-phrase-preview-v2','cinematic-phrase-v2'].includes(m.captionContract);
 const caption=guide&&phrase?{x:safe.x,y:1450*sy,w:safe.w,h:110*sy}:guide;
 return {id,sx,sy,reference:p,safe,visual:p.visualBottom===undefined?safe:{...safe,h:(p.visualBottom-top)*sy},guide,caption,guideGap:(p.guideGap??0)*sy};
}
export function compactStarterTokens(){const p=spatialProfiles.profiles['compact-balanced-v1'],w=spatialProfiles.reference.width;return {...p.safe,visualBottom:p.visualBottom,centerX:(w+p.safe.left-p.safe.right)/2,guideCenterY:(p.guideTop+p.guideBottom)/2,guideWidth:w-p.safe.left-p.safe.right,guideGap:p.guideGap,guideTop:p.guideTop,guideBottom:p.guideBottom};}

/** Advisory placement, not an alternate render contract or platform guarantee. */
export function resolveSocialSafeArea(width,height,placement='instagram-organic'){
 if(![width,height].every(v=>Number.isInteger(v)&&v>0))throw Error('Invalid composition dimensions');
 if(placement==='instagram-organic')return resolveSpatialProfile({width,height,designContract:'compact-balanced-v1'}).safe;
 if(placement!=='instagram-reels-ads')throw Error('Unknown social placement: '+placement);
 const {top,bottom,left,right}=spatialProfiles.socialPlacements[placement].marginFraction;
 const x=Math.ceil(width*left),y=Math.ceil(height*top);return {x,y,w:width-x-Math.ceil(width*right),h:height-y-Math.ceil(height*bottom)};
}
