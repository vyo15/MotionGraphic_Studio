const names={className:'class',strokeWidth:'stroke-width',strokeLinecap:'stroke-linecap',strokeLinejoin:'stroke-linejoin',strokeOpacity:'stroke-opacity',fillOpacity:'fill-opacity',fillRule:'fill-rule',clipRule:'clip-rule',clipPath:'clip-path',stopColor:'stop-color',stopOpacity:'stop-opacity',fontSize:'font-size',fontFamily:'font-family',fontWeight:'font-weight',textAnchor:'text-anchor'};
const xml=(s)=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const children=x=>Array.isArray(x)?x.map(children).join(''):x==null||typeof x==='boolean'?'':String(x);
const jsx=(tag,props)=>{const {children:c,...a}=props||{};if(tag==='fragment')return children(c);return '<'+tag+Object.entries(a).filter(([k,v])=>v!==undefined&&v!==null&&k!=='key').map(([k,v])=>' '+(names[k]??k)+'="'+xml(v)+'"').join('')+'>'+children(c)+'</'+tag+'>'};
const import_jsx_runtime={jsx,jsxs:jsx,Fragment:'fragment'};
var clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// templates/production-toolkit/src/pov/shading.mjs
var rgb = (c) => {
  if (!/^#[0-9a-f]{6}$/i.test(c)) throw Error("POV: expected #RRGGBB");
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
};
function mixColor(a, b, t) {
  if (!Number.isFinite(t)) throw Error("POV: invalid color amount");
  const x = rgb(a), y = rgb(b);
  t = clamp(t, 0, 1);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
var materials = Object.freeze({ wood: [0.24, 0.33, 0.13], cardboard: [0.18, 0.32, 0.08], paper: [0.16, 0.23, 0.06], plastic: [0.38, 0.38, 0.1], ceramic: [0.4, 0.43, 0.12], glass: [0.4, 0.25, 0.06], metal: [0.44, 0.4, 0.08], skin: [0.25, 0.37, 0.18], hair: [0.3, 0.4, 0.12], fabric: [0.2, 0.4, 0.16], rubber: [0.12, 0.28, 0.08] });

// templates/production-toolkit/src/pov/OrganicFemaleCharacter.tsx

var femalePresets = { mama: { name: "Mama", skin: "#ca987d", hair: "#4b3d35", shirt: "#978773", age: 1, face: 1.03 }, young: { name: "Tokoh utama", skin: "#d5a68b", hair: "#383332", shirt: "#778e85", age: 0, face: 0.94 }, aunt: { name: "Tante", skin: "#b9876d", hair: "#463832", shirt: "#879270", age: 0.55, face: 1.09 } };
var clamp2 = (v, a, b) => Math.max(a, Math.min(b, v));
var bounded = (value, fallback, min, max) => {
  const v = value ?? fallback;
  if (!Number.isFinite(v)) throw new Error("OrganicFemaleCharacter: non-finite pose parameter");
  return clamp2(v, min, max);
};
function femaleNeckPose(o) {
  const tilt = bounded(o.tilt, 0, -15, 15), turn = bounded(o.turn, 0, -22.5, 22.5) / 22.5, nod = bounded(o.nod, 0, -10, 10), breath = bounded(o.breath, 0, -3, 3);
  const px = 180, py = 227, shift = turn * 7, lift = nod * 0.45, rad = tilt * Math.PI / 180;
  const X = (x, y) => px + (x - px) * Math.cos(rad) - (y - py) * Math.sin(rad) + shift;
  const Y = (x, y) => py + (x - px) * Math.sin(rad) + (y - py) * Math.cos(rad) + lift;
  const l = [X(151, 209), Y(151, 209)], r = [X(209, 209), Y(209, 209)];
  const by = 270 + breath, baseL = 140, baseR = 220;
  const neck = `M${l.join(" ")} C${l[0] - 1} ${l[1] + 24} 153 ${by - 18} ${baseL} ${by} Q180 ${by + 28} ${baseR} ${by} C207 ${by - 18} ${r[0] + 1} ${r[1] + 24} ${r.join(" ")} Z`;
  return { tilt, turn, nod, X, Y, l, r, by, baseL, baseR, neck, transform: `translate(${shift} ${lift}) rotate(${tilt} ${px} ${py})` };
}
function OrganicFemaleCharacter(o) {
  const p = femalePresets[o.person ?? "mama"] || femalePresets.mama, hair = o.hair || "shoulder", mood = o.mood || "neutral", skin = o.skin || p.skin, hc = o.hairColor || p.hair, shirt = o.shirt || p.shirt;
  if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(o.id)) throw new Error("OrganicFemaleCharacter: unique SVG-safe id required");
  const id = o.id + "-", { turn, nod, X, Y, l, r, by, baseL, baseR, neck, transform } = femaleNeckPose(o);
  const gaze = bounded(o.gaze, 0, -1, 1), depth = bounded(o.depth, 1, 0, 1), blink = bounded(o.blink, 0, 0, 1), sway = bounded(o.sway, 0, -6, 6), w = p.face;
  const L = 180 - 70 * w, R = 180 + 70 * w, chin = 180 + turn * 14, nose = 180 + turn * 27;
  const face = `M${L} 118 C${L - 5} 76 ${146 + turn * 8} 55 ${180 + turn * 6} 55 C${222 + turn * 5} 55 ${R + 6} 83 ${R} 126 C${R - 1} 163 ${R - 4} 192 ${225 + turn * 10} 211 Q${chin + 19} 237 ${chin} 238 Q${chin - 25} 237 ${135 + turn * 9} 210 C${L + 5} 190 ${L - 1} 156 ${L} 118Z`;
  const cap = hair === "side" ? `M${L - 12} 156 C${L - 26} 126 ${L - 26} 77 131 50 C164 30 208 34 236 50 C${R + 22} 72 ${R + 26} 121 ${R + 10} 158 Q${R + 4} 153 ${R - 3} 144 Q${R - 7} 122 ${R - 12} 117 C207 123 177 109 151 89 Q132 120 ${L + 7} 125 L${L + 3} 151Z` : `M${L - 12} 156 C${L - 26} 126 ${L - 26} 77 131 50 C164 30 208 34 236 50 C${R + 22} 72 ${R + 26} 121 ${R + 10} 158 Q${R + 4} 153 ${R - 3} 144 Q${R - 7} 122 ${R - 14} 111 C219 112 191 103 ${172 + turn * 8} 83 C154 111 137 120 ${L + 7} 121 Q${L + 4} 138 ${L + 3} 151 Z`;
  let back = "";
  const s = sway;
  if (hair === "bob") back = `M${L - 15} 131 C${L - 31} 80 128 36 180 35 C236 35 ${R + 31} 74 ${R + 17} 135 Q${R + 18} 207 ${R - 1 + s} 246 Q214 263 180 252 Q130 260 ${L - 3 + s} 243 Q${L - 22} 200 ${L - 15} 131Z`;
  else if (hair === "long") back = `M${L - 16} 130 C${L - 29} 75 128 35 180 35 C237 35 ${R + 29} 80 ${R + 17} 131 C${R + 10} 228 ${R + 35 + s} 310 ${R + 26 + s} 366 Q${R - 10 + s} 384 215 359 Q180 374 137 359 Q${L - 14 + s} 378 ${L - 30 + s} 353 C${L - 13} 282 ${L - 25} 199 ${L - 16} 130Z`;
  else if (hair === "pony" || hair === "bun") back = `${hair === "pony" ? `M226 105 C275 82 302 107 300 170 Q297 231 ${282 + s} 284 Q261 299 251 279 Q279 206 257 161Z` : "M215 58 C217 23 256 16 274 45 Q287 71 256 87Z"} M${L - 15} 130 C${L - 29} 76 129 35 180 35 C237 35 ${R + 29} 80 ${R + 17} 130 Q${R + 14} 209 223 241 Q180 258 137 241 Q${L - 19} 196 ${L - 15} 130Z`;
  else back = `M${L - 15} 130 C${L - 30} 80 129 35 180 35 C238 35 ${R + 30} 79 ${R + 17} 131 C${R + 12} 195 ${R + 20 + s} 235 ${R + 11 + s} 270 Q${R - 12 + s} 287 215 266 Q180 278 145 267 Q${L - 12 + s} 285 ${L - 23 + s} 268 C${L - 13} 218 ${L - 22} 187 ${L - 15} 130Z`;
  const act=o.performance, engaged=bounded(act?.engage,0,0,1), tense=bounded(act?.stern,0,0,1),warmth=bounded(act?.warmth,0,0,1); const brow = mood === "worry" ? 5 : mood === "sad" ? 4 : mood === "forced" ? 2 : mood === "disappointed" ? 3 : 0, smile = mood === "smile" ? 8 : mood === "forced" ? 4 : mood === "sad" ? -3 : mood === "disappointed" ? -4 : mood === "worry" ? -2 : 0;
  const eyeY = 153 + nod * 0.7, eyeW1 = 15 * (1 - turn * 0.23), eyeW2 = 15 * (1 + turn * 0.23), eyes = [{ x: 146 + turn * 18, w: eyeW1, side: -1 }, { x: 213 + turn * 18, w: eyeW2, side: 1 }];
  const eye = ({ x, w: w2, side }) => {
    let h = Math.max(0.5, (act ? (6.7 + 1.0*engaged - (act?.quietClose?2.7:1.9)*tense - .85*warmth) : (mood === "smile" ? 4.4 : mood === "worry" ? 7 : 5.7)) * (1 - blink)), by2 = eyeY - 22, inner = side === -1 ? 1 : -1;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${x - w2} ${by2 + 2 + brow * inner * 0.3 + tense*(side===1?5.5:-.6)} Q${x} ${by2 - 3 - brow + tense*2.1} ${x + w2} ${by2 + 1 - brow * inner + tense*(side===-1?5.5:-.6)}`, stroke: mixColor(hc, skin, 0.36), strokeWidth: act?1.95+tense*.38:"1.95", strokeOpacity: .87, strokeLinecap: "round", fill: "none" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${x - w2} ${eyeY} Q${x} ${eyeY - h * 1.8} ${x + w2} ${eyeY} Q${x} ${eyeY + h * 1.2} ${x - w2} ${eyeY}Z`, fill: "url(#"+id+"eyeWhite)" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: x + gaze * 4 + turn * 3, cy: eyeY - 0.4, rx: Math.min(4.9, w2 * 0.36), ry: Math.min(5.5, h), fill: "url(#"+id+"iris)" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: x + gaze * 4 + turn * 3 - 1.4, cy: eyeY - 1.8, r: blink > 0.7 ? 0 : .84, fill: "#ead6c0", opacity: .68 }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${x - w2} ${eyeY} Q${x} ${eyeY - h * 1.8} ${x + w2} ${eyeY}`, stroke: mixColor(hc, skin, .39), strokeOpacity: .64, strokeWidth: "1.25", fill: "none", strokeLinecap: "round" }),
      " "
    ] });
  };
  const ear = (x, side) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    " ",
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${x} 147 C${x + side * 17} 138 ${x + side * 20} 152 ${x + side * 14} 167 Q${x + side * 8} 183 ${x} 174Z`, fill: `url(#${id}skin)` }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${x + side * 4} 154 Q${x + side * 13} 149 ${x + side * 9} 166`, stroke: mixColor(skin, "#694d42", 0.34), strokeWidth: "1.45", opacity: ".35", fill: "none", strokeLinecap: "round" }),
    " "
  ] });
  const neckline = `M${baseL - 6} ${by - 2} Q180 ${by + 31} ${baseR + 6} ${by - 2}`;
  const torso = `M134 ${by - 2} C112 ${by + 4} 75 ${by + 8} 49 ${by + 31} Q25 ${by + 55} 19 418 L341 418 Q335 ${by + 55} 311 ${by + 31} C285 ${by + 8} 248 ${by + 4} 226 ${by - 2} Q180 ${by + 31} 134 ${by - 2}Z`;
  const baseShoulder = `M134 ${by - 2} C112 ${by + 4} 75 ${by + 8} 49 ${by + 31} Q25 ${by + 55} 19 418 H341 Q335 ${by + 55} 311 ${by + 31} C285 ${by + 8} 248 ${by + 4} 226 ${by - 2}Z`;
  const bright = (c, t) => mixColor(c, "#f4d6b9", t * depth), dark = (c, t) => mixColor(c, "#352d2a", t * depth);
  const softLookDefs="<radialGradient id=\"IDskinlight\"><stop stop-color=\"#ffe3c3\" stop-opacity=\".28\"/><stop offset=\".50\" stop-color=\"#ffe3c3\" stop-opacity=\".10\"/><stop offset=\"1\" stop-color=\"#ffe3c3\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"IDskinshade\"><stop stop-color=\"#78564f\" stop-opacity=\".22\"/><stop offset=\".50\" stop-color=\"#78564f\" stop-opacity=\".09\"/><stop offset=\"1\" stop-color=\"#78564f\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"IDsoftsocket\"><stop stop-color=\"#825a50\" stop-opacity=\".13\"/><stop offset=\".52\" stop-color=\"#825a50\" stop-opacity=\".05\"/><stop offset=\"1\" stop-color=\"#825a50\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"IDcheek\"><stop stop-color=\"#b96d61\" stop-opacity=\".12\"/><stop offset=\".48\" stop-color=\"#b96d61\" stop-opacity=\".04\"/><stop offset=\"1\" stop-color=\"#b96d61\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"IDeyeWhite\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#d6baa5\"/><stop offset=\".58\" stop-color=\"#f1e3d4\"/><stop offset=\"1\" stop-color=\"#e8d6c4\"/></linearGradient><radialGradient id=\"IDiris\" cx=\".39\" cy=\".34\" r=\".72\"><stop stop-color=\"#80695a\"/><stop offset=\".58\" stop-color=\"#5a483e\"/><stop offset=\"1\" stop-color=\"#453832\"/></radialGradient><linearGradient id=\"IDsoftlid\"><stop stop-color=\"#665044\" stop-opacity=\".08\"/><stop offset=\".25\" stop-color=\"#665044\" stop-opacity=\".70\"/><stop offset=\".65\" stop-color=\"#665044\" stop-opacity=\".78\"/><stop offset=\"1\" stop-color=\"#665044\" stop-opacity=\".08\"/></linearGradient><radialGradient id=\"IDhairlight\"><stop stop-color=\"#dec0a3\" stop-opacity=\".20\"/><stop offset=\".50\" stop-color=\"#dec0a3\" stop-opacity=\".07\"/><stop offset=\"1\" stop-color=\"#dec0a3\" stop-opacity=\"0\"/></radialGradient>".replaceAll("ID",id);
  const defs = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    " ",
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
      softLookDefs,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", { id: `${id}skin`, cx: ".31", cy: ".29", r: ".86", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: bright(skin, 0.37) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: ".57", stopColor: skin }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: dark(skin, 0.26) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: `${id}neck`, x1: "0", y1: "0", x2: ".85", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: dark(skin, 0.23) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: ".44", stopColor: skin }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: bright(skin, 0.12) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", { id: `${id}hair`, cx: ".28", cy: ".2", r: ".84", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: bright(hc, 0.34) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: ".42", stopColor: bright(hc, 0.11) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: ".76", stopColor: hc }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: dark(hc, 0.28) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: `${id}back`, x1: "0", y1: "0", x2: "1", y2: ".8", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: bright(hc, 0.09) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: ".65", stopColor: dark(hc, 0.22) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: hc })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", { id: `${id}glow`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: bright(hc, 0.56), stopOpacity: 0.23 * depth }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: bright(hc, 0.56), stopOpacity: "0" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", { id: `${id}nose`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: dark(skin, 0.38), stopOpacity: 0.25 * depth }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: skin, stopOpacity: "0" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: `${id}cloth`, x1: ".15", y1: "0", x2: ".9", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: bright(shirt, 0.17) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: ".55", stopColor: shirt }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "1", stopColor: dark(shirt, 0.22) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", { id: `${id}faceClip`, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: face }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", { id: `${id}hairClip`, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: cap }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", { id: `${id}neckClip`, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: neck }) })
    ] }),
    " "
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    " ",
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { "data-character": "organic-female-v03", children: [
      defs,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: baseShoulder, fill: `url(#${id}cloth)` }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { transform, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: back, fill: `url(#${id}back)` }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { "data-part": "connected-neck", d: neck, fill: `url(#${id}neck)` }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { clipPath: `url(#${id}neckClip)`, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: X(180, 230), cy: Y(180, 230), rx: "40", ry: "19", fill: "url(#"+id+"skinshade)", opacity: .86 * depth }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform, children: [
        ear(L + 1, -1),
        ear(R - 1, 1),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: face, fill: `url(#${id}skin)` }),
        // Local light stays inside the moving head silhouette.
      (0, import_jsx_runtime.jsx)("g", { clipPath: `url(#${id}faceClip)`, children:
        (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment,{children:[(0, import_jsx_runtime.jsx)("ellipse",{cx:139+turn*9,cy:126,rx:58,ry:91,transform:"rotate(-12 139 126)",fill:"url(#"+id+"skinlight)",opacity:depth}),(0, import_jsx_runtime.jsx)("ellipse",{cx:246+turn*8,cy:171,rx:52,ry:90,fill:"url(#"+id+"skinshade)",opacity:depth}),(0, import_jsx_runtime.jsx)("ellipse",{cx:138+turn*11,cy:184,rx:34,ry:24,fill:"url(#"+id+"cheek)",opacity:depth}),(0, import_jsx_runtime.jsx)("ellipse",{cx:220+turn*9,cy:185,rx:35,ry:24,fill:"url(#"+id+"cheek)",opacity:.7*depth})]}) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { clipPath: `url(#${id}faceClip)`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: cap, transform: "translate(0 4)", fill: dark(skin, 0.4), opacity: 0.045 * depth }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: cap, transform: "translate(0 2)", fill: dark(skin, 0.4), opacity: 0.045 * depth }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: nose + 4, cy: "178", rx: "11", ry: "15", fill: `url(#${id}nose)` }),
          p.age ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${130 + turn * 12} 179 Q${144 + turn * 12} 186 ${157 + turn * 12} 183 M${205 + turn * 12} 183 Q${220 + turn * 12} 186 ${230 + turn * 12} 179`, stroke: dark(skin, 0.3), strokeOpacity: 0.13 * p.age, strokeWidth: "1.05", fill: "none", strokeLinecap: "round" }),
            " "
          ] }) : ""
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: cap, fill: `url(#${id}hair)` }),
        (0, import_jsx_runtime.jsx)("g", { clipPath: `url(#${id}hairClip)`, children:
        (0, import_jsx_runtime.jsx)("ellipse", {cx:122,cy:86,rx:54,ry:42,transform:"rotate(-36 122 86)",fill:"url(#"+id+"hairlight)",opacity:depth}) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { clipPath: `url(#${id}hairClip)`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: "145", cy: "72", rx: "43", ry: "21", transform: "rotate(-32 145 72)", fill: `url(#${id}glow)` }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", { cx: "211", cy: "71", rx: "36", ry: "20", transform: "rotate(22 211 71)", fill: `url(#${id}glow)` })
        ] }),
        eyes.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { children: eye(e) }, e.side)),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${nose - 5} 173 Q${nose - 10} 181 ${nose + 2} 184`, stroke: dark(skin, 0.35), strokeOpacity: 0.055 * depth, strokeWidth: "1.45", strokeLinecap: "round", fill: "none" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${chin - 15} 207 Q${chin} ${207 + smile} ${chin + 15} 207`, stroke: "#92675a", strokeWidth: "2.5", strokeLinecap: "round", fill: "none" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { "data-part": "torso", d: torso, fill: `url(#${id}cloth)` }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: neckline, stroke: bright(shirt, 0.32), strokeWidth: "5.5", fill: "none", strokeLinecap: "round" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M65 ${by + 42} Q76 ${by + 77} 81 418 M294 ${by + 42} Q284 ${by + 77} 279 418`, stroke: dark(shirt, 0.18), opacity: 0.28 * depth, strokeWidth: "2.2", fill: "none" }),
      hair === "long" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${L - 5} 137 Q${L - 9} 214 ${L - 13 + s * 0.6} 271 Q${L - 18 + s} 310 ${L - 6 + s} 337 Q${L + 15 + s} 308 ${L + 13} 264 Q${L + 4} 208 ${L + 4} 155Z`, fill: `url(#${id}hair)` }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${R - 1} 139 Q${R + 7} 222 ${R + 12 + s * 0.6} 275 Q${R + 17 + s} 318 ${R + 4 + s} 344 Q${R - 15 + s} 311 ${R - 10} 266 Q${R - 4} 207 ${R - 8} 157Z`, fill: `url(#${id}hair)` })
        ] }),
        " "
      ] }) : "",
      o.anchors ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { fill: "none", stroke: "#f5e8d3", strokeWidth: "1.4", strokeDasharray: "4 3", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M${l.join(" ")} L${r.join(" ")} M${baseL} ${by}H${baseR}` }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { fill: "#d19c54", stroke: "#fff3df", strokeWidth: "1.6", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: (l[0] + r[0]) / 2, cy: (l[1] + r[1]) / 2, r: "5" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "180", cy: by, r: "5", fill: "#6499ae" })
        ] }),
        " "
      ] }) : ""
    ] }),
    " "
  ] });
}


export function mama(o,speak=0,emotion=0){let svg=OrganicFemaleCharacter(o);
  if (o.hair === "bun") {
    const id = o.id + "-", bun = "M210 62 C213 42 217 21 241 15 C267 9 287 28 288 48 C289 69 270 83 250 85 Q228 85 210 62Z";
    const nape = "M94 130 C78 76 129 35 180 35 C237 35 284 80 269 130 Q266 173 248 193 Q232 218 208 223 Q180 233 152 223 Q128 218 112 193 Q96 167 94 130Z";
    svg = svg.replace(/<path d="M215 58[^"]*" fill="url\(#[^"]+-back\)"><\/path>/, `<path d="${bun}" fill="url(#${id}hair)"/><defs><radialGradient id="${id}buncontact"><stop stop-color="#2f2623" stop-opacity=".34"/><stop offset="1" stop-color="#2f2623" stop-opacity="0"/></radialGradient><clipPath id="${id}bunclip"><path d="${bun}"/></clipPath></defs><ellipse cx="237" cy="77" rx="38" ry="35" fill="url(#${id}buncontact)" clip-path="url(#${id}bunclip)"/><path d="${nape}" fill="url(#${id}back)"/>`);
  }
  const base = "M134 268 Q92 272 67 289 Q44 321 54 410 L76 481 Q180 500 284 481 L306 410 Q316 321 293 289 Q268 272 226 268Z";
  const torso = "M134 268 Q92 272 67 289 Q44 321 54 410 L76 481 Q180 500 284 481 L306 410 Q316 321 293 289 Q268 272 226 268 Q180 301 134 268Z";
  svg = svg.replace(/(<\/defs>\s*<path d=")[^"]+/, `$1${base}`).replace(/(data-part="torso" d=")[^"]+/, `$1${torso}`);
  const turn = (o.turn || 0) / 22.5, chin = 180 + turn * 14, smile = o.person === "mama" ? -emotion * 7 : Math.max(0, (emotion - 0.15) / 0.75) * 9;
  const intent=clamp(o.performance?.stern??0,0,1), mouthWidth=15-(o.performance?.quietClose?2.7:1.4)*intent; const mouth = speak > 0.06 ? `<path d="M${chin - mouthWidth} ${207+intent*.8} Q${chin} ${205 - speak * 4} ${chin + mouthWidth} ${207+intent*.8} Q${chin} ${209 + speak * 13} ${chin - mouthWidth} ${207+intent*.8}Z" fill="#875d50"/>` : `<path d="M${chin - 15} 207 Q${chin} ${207 + smile} ${chin + 15} 207" stroke="#92675a" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
  svg = svg.replace(/<path[^>]*stroke="#92675a"[^>]*><\/path>/, mouth);
  svg = svg.replace(/<path d="M65 [^"]+ M294 [^"]+"[^>]*><\/path>/, "");
  return svg;
}
