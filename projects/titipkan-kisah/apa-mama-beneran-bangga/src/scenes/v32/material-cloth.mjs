/** Project-local, selected B art direction. Palette follows each garment, not one brown/gray overlay.
 * Scope: S02 sofa, S03 Lebaran, S04-S07 same present-day wardrobe. Existing grade remains intact
 * for skin, hair, scarf, environment, props and distinct S01/S02 childhood memories. */
export const clothTones=Object.freeze({
 sage:Object.freeze(['#bfd09d','#94ac79','#828d76','#597f59','#335843','#244630']),
 rose:Object.freeze(['#e8b397','#bf8972','#9b7464','#895141','#653528','#52271d']),
 lilac:Object.freeze(['#d8c7e5','#b99ccb','#94859e','#77578e','#533d6a','#412b58']),
 blue:Object.freeze(['#aad6ed','#7ab6dc','#6895b5','#3976a5','#214d75','#143957']),
 pink:Object.freeze(['#edc0cc','#d78caa','#b88093','#9d506c','#783858','#63243f']),
 honey:Object.freeze(['#f0c490','#d9a368','#bc936b','#a26a3d','#814625','#633115']),
 ochre:Object.freeze(['#e3bc81','#c99b5e','#ad8f66','#966331','#754523','#643214'])
});
export const fabricOffsets=Object.freeze([0,.27,.54,.80,1]);
export const sofaTones=[clothTones.sage,clothTones.rose,clothTones.lilac];
const paletteFor=(id,era)=>{
 if(era==='family'){
  if(/^shared18-mama(?:-torso)?$/.test(id))return clothTones.ochre;
  if(id==='shared18-sibling')return clothTones.blue;
  if(id==='shared18-aunt')return clothTones.pink;
 }
 if(era==='present'){
  if(id==='m23-armcloth'||id==='m23-localcloth')return clothTones.honey;
  if(id==='present-aunt-torso'||id==='present-aunt-arm')return clothTones.lilac;
 }
 return null;
};
// Reserve deep shadow for contact/occlusion; the large form field should not become a hard dark panel.
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
export const fabricStops=p=>[p[0],p[1],p[2],p[3],blend(p[3],p[4],.55)];
const stops=p=>fabricStops(p).map((color,i)=>'<stop offset="'+fabricOffsets[i]+'" stop-color="'+color+'"/>').join('');
const field=(id,color,alpha)=>'<radialGradient id="'+id+'">'+[0,.52,1].map((offset,i)=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+[alpha,alpha*.34,0][i]+'"/>').join('')+'</radialGradient>';
/** Runs AFTER authored scene grade. Exact IDs only, so no unmapped palette colors reach the old grade LUT.
 * The selected B palette is the material identity; soft local fields and existing room grade supply depth.
 * The unused generic defs are not treated as evidence; no changes to child geometry/animation. */
export function materialCloth(svg,era){
 if(era!=='family'&&era!=='present')return svg;
 let result=svg.replace(/(<linearGradient id="([^"]+)"[^>]*>)[\s\S]*?<\/linearGradient>/g,(m,op,id)=>{
  const p=paletteFor(id,era);return p?op+stops(p)+'</linearGradient>':m;
 });
 // Scope the hue fields to the individual sleeve group, preserving all authored geometry.
 result=result.replace(/<g clip-path="url\(#(arm-[^"]+)\)" filter="[^"]+">[\s\S]*?<\/g>/g,(m,id)=>{
  const p=era==='family'?(id.includes('urlshared18mama-')?clothTones.ochre:id.includes('urlshared18sibling-')?clothTones.blue:id.includes('urlshared18aunt-')?clothTones.pink:null)
                         :(id.includes('urlm23armcloth-')?clothTones.honey:id.includes('urlpresentauntarm-')?clothTones.lilac:null);
  if(!p)return m;
  return m.replace('#473a37',p[4]).replace('#f4dfc4',p[0]).replace('stroke-opacity=".22"','stroke-opacity=".19"').replace('stroke-opacity=".18"','stroke-opacity=".16"');
 });
 const mama=era==='family'?clothTones.ochre:clothTones.honey;
 result=result.replace(/<radialGradient id="((?:room|present)-fabric-mama-(sh|li))"[^>]*>[\s\S]*?<\/radialGradient>/g,(_,id,kind)=>field(id,kind==='sh'?mama[4]:mama[0],kind==='sh'?.19:.21));
 if(era==='family'){
  result=result.replace(/<radialGradient id="s03-fabriclight"[^>]*>[\s\S]*?<\/radialGradient><radialGradient id="s03-fabricshade"[^>]*>[\s\S]*?<\/radialGradient>/g,
   ['sibling','aunt'].map((kind,i)=>{const p=i?clothTones.pink:clothTones.blue;return field('s03-'+kind+'-fabriclight',p[0],.27)+field('s03-'+kind+'-fabricshade',p[4],.23)}).join(''));
  result=result.replace(/<g clip-path="url\(#s03-body-(aunt|sibling)\)">[\s\S]*?<\/g>/g,(m,id)=>m.replaceAll('#s03-fabric','#s03-'+id+'-fabric'));
 }
 return result;
}
