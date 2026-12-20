// V32 source material color script, same mapping as reviewed concept. No global LUT.
import data from './palette.json' with {type:'json'};
import spec from './grade-spec.json' with {type:'json'};
import defs from './defs.json' with {type:'json'};
import {pyRound,ease} from './math.mjs';
const index=new Map(data.colors.map((c,i)=>[c,i]));const ids=new Set(spec.ids),solid=new Set(spec.solid);
export function mood(t){for(const [lo,hi,i,j] of [[4.7,5.4,0,1],[10.6,11.6,1,0],[18.5,21,0,2],[35,41,2,0],[44.6,45.4,0,2],[59.4,65.5,2,3]])if(lo<=t&&t<hi)return [`${i}-${j}`,pyRound(32*ease((t-lo)/(hi-lo)))];let i=t<4.7?0:t<10.6?1:t<18.5?0:t<35?2:t<44.6?0:t<59.4?2:3;return [`${i}-${i}`,0]}
function kindof(n){n=n.toLowerCase();if(/^(wall|curtain|fold)/.test(n))return 0;if(/^(win|sky)/.test(n))return 1;if(/cloth|arm|torso|sleeve|adult|aunt|blue|shirt|sibling/.test(n))return 2;return 3;}
function mapped(c,key,k,kind){const i=index.get(c.toLowerCase());if(i===undefined)throw Error('V32 unmapped material color '+c);const a=data.tables[key][k][kind];return '#'+a.slice(i*6,i*6+6)}
const grad=/<(?:linearGradient|radialGradient)\b[^>]*\bid="([^\"]+)"[^>]*>[\s\S]*?<\/(?:linearGradient|radialGradient)>/g;
// Authored seconds. Grade only room materials, never faces or captions.
function memoryLight(hex,id,t){
 if(!/^(wall|win|wood|table|curtain|fold|floor|desk|cab)/.test(id))return hex;
 const ramp=(a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
 // S04: warmth follows the act of offering/accepting tea (sceneB local 4.54..7.51s),
 // not the earlier mention of income. Cap the warmth to preserve highlights and skin identity.
 const care=(.14*ramp(48.2,49.45)+.68*ramp(49.54,52.51))*(1-ramp(59,66));
 const warm=.48*ramp(25,28)*(1-ramp(35,38)) + care;
 const muted=.45*(1-ramp(5,6))+1.02*ramp(35,40)*(1-ramp(44,46))+.94*ramp(60,67);
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const y=.25*rgb[0]+.6*rgb[1]+.15*rgb[2];
 return '#'+rgb.map((x,i)=>{
  const v=x+warm*[12,5,-6][i]+muted*((y-x)*.31-[16,11,7][i]);
  return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');
 }).join('');
}
function gradmap(svg,key,k,t){return svg.replace(grad,(g,n)=>ids.has(n)||n.startsWith('fold')||n.startsWith('present-aunt-')?g.replace(/(stop-color=")(#[0-9a-fA-F]{6})(")/g,(_,a,c,z)=>a+memoryLight(mapped(c,key,k,kindof(n)),n,t)+z):g)}
export function grade(svg,t){const [key,k]=mood(t);return gradmap(svg,key,k,t).replace(/(fill=")(#[0-9a-fA-F]{6})(")/g,(_,a,c,z)=>a+(solid.has(c.toLowerCase())?mapped(c,key,k,3):c)+z);}
export function gradeDefs(which,t){const [key,k]=mood(t);return gradmap(defs[which],key,k,t)}
