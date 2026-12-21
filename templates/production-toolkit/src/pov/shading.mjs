/** Tone derivation for authored sRGB solid fills. No photometric or perceptual accuracy claim. */
import {clamp} from './geometry.mjs';
const rgb=c=>{if(!/^#[0-9a-f]{6}$/i.test(c))throw Error('POV: expected #RRGGBB');return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16));};
export function mixColor(a,b,t){if(!Number.isFinite(t))throw Error('POV: invalid color amount');const x=rgb(a),y=rgb(b);t=clamp(t,0,1);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');}
/** Soft default keeps base dominant, avoids pure black/white overlays; strength is bounded on purpose. */
export function softPalette(base,{light='#f4dfc4',shadow='#69564e',strength=.22}={}){
 if(!Number.isFinite(strength))throw Error('POV: invalid strength');const s=clamp(strength,0,.45);
 rgb(base);rgb(light);rgb(shadow);return {base,highlight:mixColor(base,light,s*.45),form:mixColor(base,shadow,s*.7),contact:mixColor(base,shadow,s),contactOpacity:s*.48};
}
export function lightVector(from,to){const x=to.x-from.x,y=to.y-from.y,d=Math.hypot(x,y);if(!Number.isFinite(d)||d<1e-9)throw Error('POV: invalid light direction');return {x:x/d,y:y/d};}

// Art-directed receiver-plane lighting. Not a photometric or 3D solver.
const finite=(n,label)=>{if(!Number.isFinite(n))throw Error('POV lighting: invalid '+label);return n;};
const unit=(n,label)=>clamp(finite(n,label),0,1);
const materials=Object.freeze({wood:[.24,.33,.13],cardboard:[.18,.32,.08],paper:[.16,.23,.06],plastic:[.38,.38,.10],ceramic:[.40,.43,.12],glass:[.40,.25,.06],metal:[.44,.40,.08],skin:[.25,.37,.18],hair:[.30,.40,.12],fabric:[.20,.40,.16],rubber:[.12,.28,.08]});
/** direction points away from key, in the authored 2D receiver plane. */
export function worldLight({direction={x:.8,y:.6},key='#f4dfc4',shade='#69564e',bounce='#c4aa89',strength=.65,fill=.32,spread=.45}={}){
 rgb(key);rgb(shade);rgb(bounce);return {direction:lightVector({x:0,y:0},direction),key,shade,bounce,strength:unit(strength,'strength'),fill:unit(fill,'fill'),spread:unit(spread,'spread')};
}
export function materialTones(base,material,world){
 if(!Object.hasOwn(materials,material))throw Error('POV lighting: unknown material');
 const w=worldLight(world),[hi,lo,b]=materials[material],s=w.strength;
 rgb(base);const form=mixColor(mixColor(base,w.shade,lo*s*(1-w.fill)),w.bounce,b*s*w.fill);
 return {base,highlight:mixColor(base,w.key,hi*s),form,occlusion:mixColor(base,w.shade,.48*s),contactOpacity:.26*s*(1-.45*w.fill)};
}
/** Inverse 2D rotation + optional X mirror; for uniform scale object-local direction. */
export function localLightDirection(direction,angle=0,mirror=false){
 const d=lightVector({x:0,y:0},direction),a=finite(angle,'angle')*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return {x:(c*d.x+s*d.y)*(mirror?-1:1),y:-s*d.x+c*d.y};
}
/** Direction in receiver plane, not screen coordinates unless receiver is screen-authored.
 * height, footprint, softness and offset use one unit system; caller projects/clips receiver. */
export function receiverShadow({height,referenceDistance,world,baseOpacity=.24,minBlur=2,maxBlur=18,reach=1.1,receiverBase,receiverMaterial='wood'}){
 const w=worldLight(world);for(const [k,v] of Object.entries({height,referenceDistance,minBlur,maxBlur,reach}))finite(v,k);
 if(height<0||referenceDistance<=0||minBlur<0||maxBlur<minBlur||reach<0)throw Error('POV lighting: invalid receiver geometry');
 const t=clamp(height/referenceDistance,0,1),alpha=unit(baseOpacity,'opacity')*w.strength;
 return {dx:w.direction.x*height*reach,dy:w.direction.y*height*reach,blur:minBlur+(maxBlur-minBlur)*w.spread*t,contactOpacity:alpha*(1-t)**2,castOpacity:alpha*(.25+.55*t)*(1-.25*w.fill),color:receiverBase?chromaticMaterialTones(receiverBase,receiverMaterial,w).occlusion:w.shade};
}

// Optional art-directed perceptual color operations on authored sRGB solids.
// OKLab conversion by Björn Ottosson; gamut map by reducing chroma at fixed L/hue.
// Not a pixel filter, skin detector, photometric model or universal mood preset.
const toLinear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
const toSrgb=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
const toLab=c=>{
 const [r,g,b]=rgb(c).map(toLinear);
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 const L=.2104542553*l+.793617785*m-.0040720468*s;
 // Keep exact grayscale inputs neutral despite matrix floating-point residuals.
 return r===g&&g===b?[L,0,0]:[L,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
};
const fromLab=([L,a,b])=>{
 const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
 return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
};
const inGamut=cs=>cs.every(v=>v>=-1e-7&&v<=1+1e-7);
const labHex=([L,a,b])=>{
 L=clamp(L,0,1);let cs=fromLab([L,a,b]);
 if(!inGamut(cs)){
  let lo=0,hi=1;
  for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(inGamut(fromLab([L,a*mid,b*mid])))lo=mid;else hi=mid;}
  cs=fromLab([L,a*lo,b*lo]);
 }
 return '#'+cs.map(v=>Math.round(clamp(toSrgb(clamp(v,0,1)),0,255)).toString(16).padStart(2,'0')).join('');
};
/** t is provided by caller's deterministic frame driver. Exact endpoints and identity. */
export function mixPerceptualColor(a,b,t){
 const x=toLab(a),y=toLab(b),u=unit(t,'color amount');
 if(u===0||a.toLowerCase()===b.toLowerCase())return a;
 if(u===1)return b;
 return labHex(x.map((v,i)=>v+(y[i]-v)*u));
}
/** Bounded lightness/chroma adjustment for selected material stops. Keep protected colors at strength 0.
 * The monotonic lightness curve has fixed endpoints and limited midtone offset; gamut mapping is not a final-frame clipping guarantee. */
export function gradeMaterialColor(base,{midtone=0,contrast=0,chroma=1,strength=1}={}){
 const [L,a,b]=toLab(base),s=unit(strength,'grade strength'),m=clamp(finite(midtone,'midtone'),-.12,.12)*s,c=clamp(finite(contrast,'contrast'),-.5,.5)*s,k=1+(clamp(finite(chroma,'chroma'),0,1.4)-1)*s;
 if(s===0||(m===0&&c===0&&k===1))return base;
 const l=L+m*4*L*(1-L); // monotonic on bounded range, endpoints fixed
 const smooth=l*l*(3-2*l);
 const tone=l+c*(smooth-l); // monotonic for c in [-.5,.5]
 return labHex([tone,a*k,b*k]);
}
/** Hue-preserving, bounded, art-directed material family. Uses the existing OKLab gamut
 * mapping. Key/shade/bounce influence color gently; deep occlusion is NOT a whole-surface fill.
 * All lighting is derived from receiver/base, never a universal brown/gray overlay. */
export function chromaticMaterialTones(base,material,world,{saturation=1}={}){
 if(!Object.hasOwn(materials,material))throw Error('POV lighting: unknown material');
 const w=worldLight(world),[hi,lo,bounceFactor]=materials[material],s=w.strength,k=clamp(finite(saturation,'saturation'),.75,1.25);
 const [L,a,b]=toLab(base),chroma=Math.hypot(a,b);
 if(s===0)return {highlight:base,light:base,base,midShadow:base,form:base,occlusion:base,bounce:base,contactOpacity:0};
 const tint=(hex)=>toLab(hex).slice(1),keyAB=tint(w.key),shadeAB=tint(w.shade),bounceAB=tint(w.bounce);
 // Saturated materials keep their chromatic axis. Neutral materials may take a small environmental cast.
 const cast=chroma>.035?.055:.10;
 const tone=(delta,mul,target,amount)=>{const u=Math.min(.16,cast*s*amount),c=1+(mul*k-1)*s;return labHex([clamp(L+delta*s,0,1),a*c*(1-u)+target[0]*u,b*c*(1-u)+target[1]*u]);};
 const h=.29*hi*(1-.23*w.fill),d=.34*lo*(1-.42*w.fill);
 return {highlight:tone(h,.94,keyAB,1),light:tone(h*.49,1.02,keyAB,.7),base,midShadow:tone(-d*.48,1.04,shadeAB,.5),form:tone(-d,1.05,shadeAB,.8),occlusion:tone(-d*1.36,1.01,shadeAB,.9),bounce:tone(-d*.55+.025*bounceFactor*w.fill,1.02,bounceAB,.75),contactOpacity:.21*s*(1-.45*w.fill)};
}
/** Opaque broad field: reserve deep occlusion and bounce for explicit local receiver/contact layers. */
export function chromaticMaterialStops(p){
 return [{offset:0,color:p.highlight},{offset:.26,color:p.light},{offset:.54,color:p.base},{offset:.80,color:p.midShadow},{offset:1,color:p.form}];
}

/** Optional matte shoulder on selected authored diffuse world colors, after material/grade.
 * Not a global grade, white-point calibration, caption/UI filter or emissive control.
 * Smooth monotonic L shoulder; exact low-tone and zero-amount identity. */
export function matteMaterialHighlight(color,{start=.78,amount=.18}={}){
 const [L,a,b]=toLab(color),edge=clamp(finite(start,'matte shoulder start'),.5,.98),strength=clamp(finite(amount,'matte shoulder amount'),0,.5);
 if(strength===0||L<=edge)return color;
 return labHex([L-strength*(L-edge)**2/(1-edge),a,b]);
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

// Opt-in authoring control suggestions, not applied to any scene automatically.
// Gain vectors are linear light multipliers for highlight/mid/shadow. No hue change.
const PSYCHOLOGICAL_LIGHTING=Object.freeze({
 natural:{air:[1,1,1],receiver:[1,1,1],key:1,fill:1,backgroundBlurDelta:0},
 warmAffection:{air:[1.02,1,.94],receiver:[1.08,1.02,.92],key:1.08,fill:1.03,backgroundBlurDelta:0},
 silentDisappointment:{air:[.94,.76,.61],receiver:[.95,.79,.66],key:.96,fill:.74,backgroundBlurDelta:1},
 emotionalIsolation:{air:[.95,.78,.65],receiver:[.97,.85,.72],key:1,fill:.80,backgroundBlurDelta:2.2},
 nostalgicMemory:{air:[1.02,.99,.92],receiver:[1.04,1,.94],key:1.03,fill:1.04,backgroundBlurDelta:1},
 innerConflict:{air:[.94,.72,.56],receiver:[.94,.77,.62],key:.98,fill:.72,backgroundBlurDelta:1.4},
 hope:{air:[1.03,1,.96],receiver:[1.10,1.025,.92],key:1.12,fill:1.06,backgroundBlurDelta:0},
 bittersweet:{air:[.99,.80,.66],receiver:[.98,.82,.70],key:1.02,fill:.86,backgroundBlurDelta:.8}
});
/** Choose and interpolate a local authoring recipe with neutral identity at 0.
 * backgroundBlurDelta is in 540-unit composition coordinates; caller must isolate context,
 * never apply to actor, face, hair, text, factual UI or whole frame. */
export function emotionalLightingPreset(intent,strength=1){
 if(!Object.hasOwn(PSYCHOLOGICAL_LIGHTING,intent))throw Error('Unknown emotional lighting intent');
 const p=PSYCHOLOGICAL_LIGHTING[intent],s=unit(strength,'emotional lighting strength'),gain=v=>1+(v-1)*s;
 return {air:p.air.map(gain),receiver:p.receiver.map(gain),key:gain(p.key),fill:gain(p.fill),backgroundBlurDelta:p.backgroundBlurDelta*s,faceBlur:0};
}
