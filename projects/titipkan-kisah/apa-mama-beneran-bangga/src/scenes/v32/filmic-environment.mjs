// Scene-local filmic color script; per material and world, never a screen LUT.
const clamp=x=>Math.min(1,Math.max(0,x));
const ramp=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
export const mixGrade=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
// Preserve authored luminance and material separation, with neutral air instead of forced blue fill.
// [quiet palette, warm palette] sampled along existing authored gradients.
const W={
 wall15:[['#d7d3bd','#a5b0ab','#768d94'],['#eed7ad','#c2bea7','#869b9b']],
 wall24:[['#d0cdbc','#9daea9','#6b8390'],['#eed7ad','#b9bea8','#809997']],
 wall14:[['#dad6c1','#a8afaa','#778e95'],['#eed7b2','#c4baa0','#869694']],
 wall23:[['#d7d4c4','#aeb7b0','#788f96'],['#f0dbb7','#c5c2aa','#899a9a']],
 floor15:[['#ac9478','#806e5e','#505b60'],['#bc9369','#936b4b','#604f48']],
 floor23:[['#b09b81','#827566','#536269'],['#c2a17b','#947350','#63534c']],
 wood14:[['#b49a78','#936f50','#624b42'],['#d4aa73','#a47347','#704831']],
 wood23:[['#b49a78','#936f50','#624b42'],['#d4aa73','#a47347','#704831']],
 table24:[['#b69b78','#8c6e52','#56585a'],['#c99a65','#99653f','#684632']],
 's03-wood':[['#b69a78','#8c6e52','#5e5148'],['#cba16d','#986746','#6c4937']],
 's04-table-matte':[['#b79c7e','#8a6e55','#58595a'],['#cc9d6c','#9d6740','#634535']],
 's03-edge':[['#a98465','#86654b','#5e4c43'],['#af8058','#875735','#624431']],
 cabfront18:[['#b59a7b','#8f7255','#5b4940'],['#c49a6f','#a06f47','#68462f']],
 cabside18:[['#9b8267','#78604e','#51494a'],['#ac8157','#845c3e','#594238']],
 cabtop18:[['#c8ad86','#a18b6a','#6e5b4b'],['#d8ad76','#ad7b4b','#795332']],
 cab24:[['#b79b80','#8e7357','#645246'],['#c79b6c','#a26e43','#6f4e33']],
 cab23:[['#b79b80','#8e7357','#645246'],['#c79b6c','#a26e43','#6f4e33']],
 curtain18:[['#d7d2bd','#a6b0a9','#7d9196'],['#f0ddbc','#c3c0ab','#93a5a1']],
 'family-runner':[['#d3cec0','#a8b2ad','#7e8d8f'],['#e1d5ba','#b7bdae','#86968f']],
 's03-ceramic':[['#e9e6d9','#d3d6cf','#b4bdb9','#8b9694'],['#f4e7d1','#dcd7c5','#b7c1b9','#949e99']],
 's03-coffee':[['#ae8058','#805439','#523b32'],['#be8956','#955f36','#5b3927']],
 's03-jar-lid':[['#b8966e','#886a50','#59473e'],['#c89b64','#986a40','#644531']],
 's03-cookie':[['#d6b889','#b28e64','#795e47'],['#e3ba7b','#c09352','#885c37']]
};
const tone=(palette,w,i,n)=>{const x=n===1?0:i/(n-1)*(palette[0].length-1),j=Math.floor(x),k=Math.min(j+1,palette[0].length-1);return mixGrade(mixGrade(palette[0][j],palette[0][k],x-j),mixGrade(palette[1][j],palette[1][k],x-j),w)};
export function storyWarmth(time,scene){if(scene==='memory')return .35-.22*ramp(time,6,9);if(scene==='family')return .82-.44*ramp(time,34,40);const care=ramp(time,48.3,52.5)*(1-ramp(time,58,63));return .45+.43*care-.30*ramp(time,61,69);}
// Soft highlight shoulder on *material whites*, never text, skin, wardrobe, clip paths or masks.
// Preserve chromatic identity: reduce the brightest luminance only; mids and shadows stay.
export function matteWhiteColor(c){
 if(!/^#[0-9a-fA-F]{6}$/.test(c))return c;
 const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 const y=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
 if(y<=200||Math.max(...rgb)-Math.min(...rgb)>75)return c;
 const d=.56*(y-200)*(y-200)/55;
 return '#'+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v-d))).toString(16).padStart(2,'0')).join('');
}
const whiteFields=new Set(['cup','cup12','cup23','cupL','cupR','paper','paper12','white','glass','school12','tea21','envelope21','s03-ceramic','s03-jar-glass','s01-window','room-key-glow','present-key-glow','present-tea-steam-fade']);
const whitePaint=new Set(['#fff4df','#fff4e1','#fff9e9','#fff0d3','#f6ead6','#f4e9d6','#f6ebd7','#f3e8d5','#f5ebd8','#f0e2cc','#f1e2cc','#f0e9db','#ede4d0','#eee1cd']);
export function matteMaterialWhites(svg){
 let out=svg.replace(/<(?:linearGradient|radialGradient)\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/(?:linearGradient|radialGradient)>/g,(m,id)=>whiteFields.has(id)?m.replace(/stop-color="(#[0-9a-fA-F]{6})"/g,(_,c)=>'stop-color="'+matteWhiteColor(c)+'"'):m);
 // Exact object paints, not arbitrary white pixels or screen/UI glyphs. Keep pure white
 // mask/clip/phone glyph values intact and do not touch text elements.
 return out.replace(/<(?:polygon|ellipse|circle|path|rect|polyline)\b[^>]*>/g,m=>m.replace(/(fill|stroke)="(#[0-9a-fA-F]{6})"/g,(_,attr,c)=>attr+'="'+(whitePaint.has(c.toLowerCase())?matteWhiteColor(c):c)+'"'));
}

// Atmosphere-only helper: preserve linear Rec.709 luminance while suppressing unintended cool cast.
// Caller must explicitly select light, air, neutral background or receiver-light stops; never albedo/actors/UI.
export function neutralAtmosphereColor(hex,{amount=1,warmth=.35}={}){
 if(!/^#[0-9a-fA-F]{6}$/.test(hex))throw Error('Atmosphere color must be #RRGGBB');
 if(!Number.isFinite(amount)||!Number.isFinite(warmth))throw Error('Atmosphere controls must be finite');
 amount=Math.max(0,Math.min(1,amount));warmth=Math.max(0,Math.min(1,warmth));
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 if(amount===0||(rgb[0]>=rgb[2]&&rgb[0]+.012>=rgb[1]))return hex;
 const lin=x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);
 const enc=x=>x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055;
 const c=rgb.map(lin),y=.2126*c[0]+.7152*c[1]+.0722*c[2];
 const d=Math.min(y/3,1-y)*.16*warmth;
 const target=[y+d,y,y-d*.2126/.0722];
 return '#'+c.map((x,i)=>Math.round(255*Math.max(0,Math.min(1,enc(x+(target[i]-x)*amount)))).toString(16).padStart(2,'0')).join('');
}

export function filmicEnvironment(svg,time,scene){
 const w=storyWarmth(time,scene);
 const graded=svg.replace(/<(?:linearGradient|radialGradient)\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/(?:linearGradient|radialGradient)>/g,(m,id)=>{
 const p=W[id];const air=/^(?:wall|win|window)/.test(id)||id==="curtain18";const receiver=/^(?:floor|wood|table|cab|s03-wood|s04-table-matte|s03-edge|family-runner|s03-ceramic)/.test(id);if(!p){return air?m.replace(/stop-color="(#[0-9a-fA-F]{6})"/g,(_,c)=>'stop-color="'+neutralAtmosphereColor(c,{warmth:.25})+'"'):m;}
 const n=(m.match(/stop-color="#[0-9a-fA-F]{6}"/g)||[]).length;if(!n)return m;
 let i=0;return m.replace(/stop-color="(#[0-9a-fA-F]{6})"/g,(_,c)=>'stop-color="'+((x)=>air?neutralAtmosphereColor(x,{warmth:.22}):receiver?neutralAtmosphereColor(x,{warmth:.30}):x)(mixGrade(c,tone(p,w,i++,n),id.startsWith('wall')?.88:.84))+'"');
 });
 return matteMaterialWhites(graded);
}
