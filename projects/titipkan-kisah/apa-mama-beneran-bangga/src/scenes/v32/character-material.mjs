// Role-specific natural complexion; same family on hand and face.
export const actorSkin=Object.freeze({mom:['#e8c2ac','#d9ae99','#b88f7c'],brother:['#e5b99d','#d0a087','#ad7d69'],kid:['#e8bea5','#d5a78c','#b38a74'],aunt:['#dfb49b','#c9987f','#a97b69'],hero:['#e8bea3','#d5a68b','#b38a74']});
export function skinPalette(kind){return actorSkin[kind==='mama'?'mom':kind==='sibling'?'brother':kind]??actorSkin.hero;}
export function handSkinDefs(id,kind){const c=skinPalette(kind);return '<radialGradient id="'+id+'" cx=".27" cy=".21" r=".91"><stop stop-color="'+c[0]+'"/><stop offset=".55" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></radialGradient>';}
const hijabColors={pink:['#deb1c2','#c78fa6','#b47f96','#97647f','#82556e'],lilac:['#cbbbd6','#ae9abd','#9c86ad','#846e98','#725d85']};
export function hijabFields(prefix,family,angle=0){const c=hijabColors[family]??hijabColors.lilac,id=prefix+'hijab',rot=' gradientTransform="rotate('+(-angle).toFixed(2)+' 0 0)"';
return '<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="-34" cy="-48" r="212"'+rot+'>'+c.map((v,i)=>'<stop offset="'+[0,.28,.55,.80,1][i]+'" stop-color="'+v+'"/>').join('')+'</radialGradient><linearGradient id="'+id+'-fold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+c[3]+'" stop-opacity=".12"/><stop offset=".48" stop-color="'+c[4]+'" stop-opacity=".62"/><stop offset="1" stop-color="'+c[4]+'" stop-opacity="0"/></linearGradient><linearGradient id="'+id+'-light"><stop stop-color="'+c[0]+'" stop-opacity="0"/><stop offset=".48" stop-color="'+c[0]+'" stop-opacity=".50"/><stop offset="1" stop-color="'+c[0]+'" stop-opacity="0"/></linearGradient>';
}
export function assignHijab(svg,prefix){return svg.replaceAll('url(#hijab)','url(#'+prefix+'hijab)').replaceAll('url(#hijab-fold)','url(#'+prefix+'hijab-fold)').replaceAll('url(#hijab-light)','url(#'+prefix+'hijab-light)');}

// Separate only the front cloth (not face, ears or back) for correct painter order.
export function splitHijabFront(svg){
 const start=svg.indexOf('<path data-part="hijab-syari"');
 if(start<0)return {base:svg,front:''};
 const fold=svg.indexOf('<g clip-path="url(#syari-drape)"',start);
 const end=fold<0?-1:svg.indexOf('</g>',fold)+4;
 if(fold<0||end<4)throw new Error('Missing syari fold layer');
 return {base:svg.slice(0,start)+svg.slice(end),front:svg.slice(start,end)};
}