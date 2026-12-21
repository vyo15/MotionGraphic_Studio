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
// S03 experiment: Master chromaticMaterialTones generated form stops, local AO and bounce.
const freshS03=Object.freeze({"ochre":["#deb781","#cea36c","#c2a075","#af8550","#9b713f","#926c3a","#b28a55"],"blue":["#99c8e3","#77b1d5","#75a5c3","#538fb4","#42799d","#3d7393","#5991b2"],"pink":["#e5b1c1","#d591ab","#c58fa3","#b4728a","#9f5f78","#955a70","#b5778e"]});
// Per-era master-derived garment palettes; 5 broad form stops + local AO and bounce.
export const freshCloth=Object.freeze({"memoryWarm":["#c2a581","#b39a76","#a38a6d","#927653","#785e40","#6f573c","#9b815c"],"memoryQuiet":["#b8a081","#ab9272","#9a856b","#897054","#71583e","#684f37","#907758"],"schoolMama":["#c7a984","#b59975","#ab9374","#94764f","#7c6245","#76583d","#9a7e5a"],"schoolKid":["#92b0a6","#7d9e94","#688981","#4e746b","#3e6058","#365951","#52766c"],"sage":["#becda2","#a2b38a","#93a285","#748b65","#5b734f","#526746","#7f8e6c"],"rose":["#e0ab94","#cb947f","#b88675","#a06654","#8a5141","#7d4b3c","#a8705c"],"lilac":["#d5c3de","#beabcc","#a89ab2","#8f7ba0","#776187","#6c557c","#95859e"],"honey":["#edbf8d","#dbaa74","#c9a37a","#ad7d4d","#98693e","#8f6037","#b88d5d"],"tealSleeve":["#92aeb4","#7e9fa7","#75949c","#5e818b","#4c6d77","#43636b","#5f8188"],"lapMama":["#989684","#8c8b77","#848473","#72725e","#62604e","#555342","#72705c"],"lapBrother":["#8e9a93","#819089","#788681","#65746e","#55615c","#4a5650","#65726b"],"lapAunt":["#ab9db0","#9f90a6","#94879c","#83748b","#706177","#64566a","#827287"]});
export const freshStops=p=>p.slice(0,5);
export const freshMemory=(weight=0)=>freshCloth.memoryWarm.map((c,i)=>blend(c,freshCloth.memoryQuiet[i],Math.max(0,Math.min(1,weight))));
const paletteFor=(id,era,weight)=>{
 if(era==='memory'&&(/^shared18-mama(?:-torso)?$/.test(id)||/^m16[0-9]+-cloth$/.test(id)))return freshMemory(weight);
 if(era==='family'){
  if(/^shared18-mama(?:-torso)?$/.test(id))return freshS03.ochre;
  if(id==='shared18-sibling')return freshS03.blue;
  if(id==='shared18-aunt')return freshS03.pink;
 }
 if(era==='present'){
  if(id==='m23-armcloth'||id==='m23-localcloth')return freshCloth.honey;
  if(id==='present-aunt-torso'||id==='present-aunt-arm')return freshCloth.lilac;
 }
 return null;
};
// Reserve deep shadow for contact/occlusion; the large form field should not become a hard dark panel.
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
export const fabricStops=p=>[p[0],p[1],p[2],p[3],blend(p[3],p[4],.55)];
const stops=p=>(p.length===7?p.slice(0,5):fabricStops(p)).map((color,i)=>'<stop offset="'+fabricOffsets[i]+'" stop-color="'+color+'"/>').join('');
const field=(id,color,alpha)=>'<radialGradient id="'+id+'">'+[0,.52,1].map((offset,i)=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+[alpha,alpha*.34,0][i]+'"/>').join('')+'</radialGradient>';
/** Runs AFTER authored scene grade. Exact IDs only, so no unmapped palette colors reach the old grade LUT.
 * The selected B palette is the material identity; soft local fields and existing room grade supply depth.
 * The unused generic defs are not treated as evidence; no changes to child geometry/animation. */
export function materialCloth(svg,era,weight=0){
 if(!['family','present','memory'].includes(era))return svg;
 let result=svg.replace(/(<linearGradient id="([^"]+)"[^>]*>)[\s\S]*?<\/linearGradient>/g,(m,op,id)=>{
  const p=paletteFor(id,era,weight);return p?op+stops(p)+'</linearGradient>':m;
 });
 // Scope the hue fields to the individual sleeve group, preserving all authored geometry.
 result=result.replace(/<g clip-path="url\(#(arm-[^"]+)\)" filter="[^"]+">[\s\S]*?<\/g>/g,(m,id)=>{
  const p=era==='family'?(id.includes('urlshared18mama-')?freshS03.ochre:id.includes('urlshared18sibling-')?freshS03.blue:id.includes('urlshared18aunt-')?freshS03.pink:null)
                         :era==='memory'?(id.includes('urlshared18mama-')?freshMemory(weight):null):(id.includes('urlm23armcloth-')?freshCloth.honey:id.includes('urlpresentauntarm-')?freshCloth.lilac:null);
  if(!p)return m;
  return m.replace('#473a37',p[4]).replace('#f4dfc4',p[0]).replace('stroke-opacity=".22"',era==='family'?'stroke-opacity=".20"':'stroke-opacity=".23"').replace('stroke-opacity=".18"',p.length===7?'stroke-opacity=".21"':'stroke-opacity=".16"');
 });
 const mama=era==='family'?freshS03.ochre:era==='memory'?freshMemory(weight):freshCloth.honey;
 result=result.replace(/<radialGradient id="((?:room|present)-fabric-mama-(sh|li))"[^>]*>[\s\S]*?<\/radialGradient>/g,(_,id,kind)=>field(id,kind==='sh'?(era==='family'?mama[4]:mama[5]):mama[0],kind==='sh'?(era==='family'?.21:.24):(era==='family'?.27:.27)));
 if(era==='family'){
  result=result.replace(/<radialGradient id="s03-fabriclight"[^>]*>[\s\S]*?<\/radialGradient><radialGradient id="s03-fabricshade"[^>]*>[\s\S]*?<\/radialGradient>/g,
   ['sibling','aunt'].map((kind,i)=>{const p=i?freshS03.pink:freshS03.blue;return field('s03-'+kind+'-fabriclight',p[0],.29)+field('s03-'+kind+'-fabricshade',p[4],.23)}).join(''));
  result=result.replace(/<g clip-path="url\(#s03-body-(aunt|sibling)\)">[\s\S]*?<\/g>/g,(m,id)=>m.replaceAll('#s03-fabric','#s03-'+id+'-fabric'));
 }
 return result;
}
