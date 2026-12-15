import React from 'react';
import { Interactive } from 'remotion';
// V7.9 — direct JSX port of the reviewed live SVG. All geometry computed from local frame.
// No injected HTML, DOM, playback clock or additional renderer. Caption remains in Guide.
type Vec3 = [number, number, number];
type Extra = React.SVGProps<SVGPathElement> & React.SVGProps<SVGPolygonElement>;
const keyed = (nodes: React.ReactNode[]) => {
  const flat: React.ReactNode[] = [];
  const add = (node: React.ReactNode): void => { if (Array.isArray(node)) node.forEach(add); else flat.push(node); };
  nodes.forEach(add);
  return flat.map((node, i) => <React.Fragment key={i}>{node}</React.Fragment>);
};
export const CrampedRoomOrganic: React.FC<{
  frame: number;
}> = ({
  frame
}) => {
  const depth = 1,
    light = 1;
  const uid = 'kp-humble-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '-');
  const t = Math.max(0, Math.min(1, frame / 110)),
    ease = t * t * (3 - 2 * t),
    yaw = (-5 + 9 * ease) * Math.PI / 180,
    pitch = 13 * Math.PI / 180,
    f = 510,
    cx = 1.18 + .12 * ease,
    cy = 1.43,
    cz = -.65;
  const P = (x: number, y: number, z: number): [number, number] => {
    let X = x - cx,
      Y = y - cy,
      Z = z - cz;
    let u = X * Math.cos(yaw) - Z * Math.sin(yaw),
      v = X * Math.sin(yaw) + Z * Math.cos(yaw),
      d = v * Math.cos(pitch) - Y * Math.sin(pitch);
    return [270 + f * u / d, 430 - f * (Y * Math.cos(pitch) + v * Math.sin(pitch)) / d];
  };
  const S = (p: Vec3) => P(...p).map(v => v.toFixed(2)).join(' ');
  const pts = (a: Vec3[]) => a.map(S).join(' ');
  const poly = (a: Vec3[], fill: string, extra: Extra = {}) => <polygon points={pts(a)} fill={fill} {...extra} />;
  const path = (d: string, fill: string, extra: Extra = {}) => <path d={d} fill={fill} {...extra} />;
  const L = (a: Vec3, b: Vec3, c: string, w = 1, op = 1) => path(`M${S(a)}L${S(b)}`, 'none', {
    stroke: c,
    strokeWidth: w,
    opacity: op,
    strokeLinecap: 'round'
  });
  const url = (id: string) => `url(#${uid}-${id})`;
  let defs: React.ReactNode[] = [],
    out: React.ReactNode[] = [];
  function grad(id: string, colors: string[], a?: Vec3, b?: Vec3) {
    const v = a && b ? {
      gradientUnits: 'userSpaceOnUse' as const,
      x1: P(...a)[0],
      y1: P(...a)[1],
      x2: P(...b)[0],
      y2: P(...b)[1]
    } : {
      x1: '0%',
      y1: '0%',
      x2: '75%',
      y2: '100%'
    };
    defs.push(<linearGradient key={id} id={`${uid}-${id}`} {...v}>{colors.map((c, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />)}</linearGradient>);
    return url(id);
  }
  function rad(id: string, color: string, op: number, center = '50% 50%') {
    const [x, y] = center.split(' ');
    defs.push(<radialGradient key={id} id={`${uid}-${id}`} cx={x} cy={y} r="70%"><stop stopColor={color} stopOpacity={op} /><stop offset=".52" stopColor={color} stopOpacity={op * .42} /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>);
    return url(id);
  }
  const footShade = rad('foot-contact', '#504031', .47), joinShade = rad('join-contact', '#70533e', .24), shade = rad('contact', '#443d32', .42 * light),
    sun = rad('window-light', '#f6dda6', .42 * light, '38% 40%'),
    ao = rad('wall-ao', '#45535a', .24 * light),
    pillowshade = rad('pillow-ao', '#6b5649', .28 * light);
  defs.push(<radialGradient id={`${uid}-vignette`} cx="48%" cy="42%" r="73%"><stop offset=".37" stopColor="#283c42" stopOpacity="0" /><stop offset="1" stopColor="#283c42" stopOpacity={.16 * light} /></radialGradient>, <filter id={`${uid}-far`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={.8 * depth} /></filter>, <filter id={`${uid}-penumbra`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={4 * light} /></filter>);
  const wall = grad('wall', ['#e8d7b6', '#d0bfa0', '#a8aa95'], [.6, 2.65, 3], [2.5, .1, 3]),
    leftWall = grad('leftwall', ['#b6b19c', '#d5c5a9', '#a69e89'], [0, 2.6, 3], [0, 0, 0]),
    rightWall = grad('rightwall', ['#d7c6a9', '#b9b09a', '#9d9b8a'], [2.5, 2.5, 3], [2.5, 0, 0]),
    floor = grad('floor', ['#d2b797', '#b49b79', '#917357'], [1.25, 0, 3], [1.25, 0, .12]);
  const woodtop = grad('woodtop', ['#c5a27d', '#ad815b', '#956c4e']),
    woodfront = grad('woodfront', ['#aa8058', '#805b43', '#644a3b']),
    woodside = grad('woodside', ['#937053', '#6d5544']),
    cream = grad('linen', ['#f1e6cc', '#ded1b8', '#b7ad96']),
    foam = grad('foam', ['#e2d3b6', '#c1ae90', '#a18c72']);
  out.push(<rect width="540" height="960" fill="#b8a78f" />);
  out.push(poly([[0, 0, 3], [2.5, 0, 3], [2.5, 2.7, 3], [0, 2.7, 3]], wall));
  out.push(poly([[0, 0, 0], [0, 0, 3], [0, 2.7, 3], [0, 2.7, 0]], leftWall));
  out.push(poly([[2.5, 0, 3], [2.5, 0, 0], [2.5, 2.7, 0], [2.5, 2.7, 3]], rightWall));
  out.push(poly([[0, 2.7, 0], [2.5, 2.7, 0], [2.5, 2.7, 3], [0, 2.7, 3]], '#a59f8c'));
  out.push(poly([[0, 0, 0], [2.5, 0, 0], [2.5, 0, 3], [0, 0, 3]], floor));
  // inexpensive ceramic tiles, thin grout lines that recede with the actual floor plane
  for (let x = .5; x < 2.5; x += .5) out.push(L([x, 0, 0], [x, 0, 3], '#796c5d', .75, .20));
  for (let z = .5; z < 3; z += .5) out.push(L([0, 0, z], [2.5, 0, z], '#796c5d', .75, .20));
  out.push(poly([[0, 0, 3], [2.5, 0, 3], [2.5, .065, 3], [0, .065, 3]], '#91816b'));
  out.push(poly([[0, 0, 0], [0, 0, 3], [0, .065, 3], [0, .065, 0]], '#958570'));
  out.push(poly([[2.5, 0, 0], [2.5, 0, 3], [2.5, .065, 3], [2.5, .065, 0]], '#998873'));
  // window, one actual back wall light source, all shapes projected on same plane
  const win = (x: number, y: number, z = 2.985): Vec3 => [x, y, z];
  const wrect = (x0: number, y0: number, x1: number, y1: number, fill: string, z = 2.985, extra: Extra = {}) => poly([win(x0, y0, z), win(x1, y0, z), win(x1, y1, z), win(x0, y1, z)], fill, extra);
  const winClip = [win(.83, 1.45), win(1.67, 1.45), win(1.67, 2.23), win(.83, 2.23)];
  defs.push(<clipPath id={`${uid}-window-clip`}><polygon points={pts(winClip)} /></clipPath>);
  out.push(wrect(.76, 1.38, 1.74, 2.30, '#8e8875', 2.996, {
    opacity: '.34',
    filter: url('penumbra')
  }));
  out.push(wrect(.76, 1.39, 1.74, 2.30, '#e6d9ba'));
  out.push(wrect(.80, 1.43, 1.70, 2.26, '#aaa58f'));
  out.push(wrect(.83, 1.45, 1.67, 2.23, grad('glass', ['#b3c6ae', '#80a49b', '#537a7d'])));
  const beforeWindow = out;
  out = [];
  for (const [x, y, w, h, c] of [[.82, 1.47, .25, .42, '#71948a'], [1.09, 1.46, .22, .62, '#74948b'], [1.32, 1.46, .36, .35, '#668c84']] as [number, number, number, number, string][]) {
    out.push(wrect(x, y, x + w, y + h, c));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) out.push(wrect(x + .03 + j * .075, y + .08 + i * .09, x + .07 + j * .075, y + .13 + i * .09, '#d7ddbd', 2.984, {
      opacity: '.60'
    }));
  }
  const exterior = out;
  out = beforeWindow;
  out.push(<g clipPath={url('window-clip')} filter={url('far')}>{keyed(exterior)}</g>);
  out.push(wrect(1.232, 1.43, 1.267, 2.26, '#e4d8b8'));
  out.push(wrect(.80, 1.82, 1.70, 1.856, '#e4d8b8'));
  out.push(wrect(.74, 1.37, 1.76, 1.42, '#c0a783'));
  // plain short fabric curtains, irregular organic hems
  const curtain = grad('curtain', ['#b6a58b', '#e7d9be', '#c8b79c', '#f0e4c8', '#c1b096']);
  out.push(L([.62, 2.34, 2.96], [1.88, 2.34, 2.96], '#8a7b65', 3));
  for (let side of [0, 1]) {
    let x = side ? 1.65 : .67,
      sign = side ? 1 : -1;
    out.push(path(`M${S([x, 2.32, 2.96])}Q${S([x + .10, 2.35, 2.94])} ${S([x + .19, 2.32, 2.96])}L${S([x + .19 + sign * .035, 1.28, 2.92])}Q${S([x + .08, 1.23, 2.90])} ${S([x - sign * .035, 1.28, 2.92])}Q${S([x + .07, 1.75, 2.94])} ${S([x, 2.32, 2.96])}Z`, curtain));
  }
  // subtle motivated light on floor, clipped to receiver
  defs.push(<clipPath id={`${uid}-floor-clip`}><polygon points={pts([[0, 0, 0], [2.5, 0, 0], [2.5, 0, 3], [0, 0, 3]])} /></clipPath>);
  out.push(<g clipPath={url('floor-clip')}>{poly([[.78, 0, 2.92], [1.69, 0, 2.92], [2.18, 0, .72], [.56, 0, .72]], sun, {
      filter: url('penumbra')
    })}</g>);
  // wall-mounted shared fan: small simple plastic cage, no luxury appliances
  let [fx, fy] = P(1.99, 1.95, 2.95),
    fr = Math.abs(P(2.16, 1.95, 2.95)[0] - fx);
  out.push(<g transform={`translate(${fx} ${fy})`}><ellipse cx="2" cy="4" rx={fr * 1.22} ry={fr * 1.22} fill={ao} /><path d={`M-4 ${fr * .55}V${fr * 1.35}Q0 ${fr * 1.6} 6 ${fr * 1.35}V${fr * .5}`} fill="#9a9e8d" /><circle r={fr} fill="#c7c8b4" /><circle r={fr * .87} fill="#a9b2a3" /><g opacity=".9" transform={`rotate(${frame * 13})`}>{[0, 120, 240].map(r => <path key={r} d={`M0 0Q${fr * .13} ${-fr * .83} ${fr * .54} ${-fr * .63}Q${fr * .73} ${-fr * .26} 0 0Z`} fill="#788e88" transform={`rotate(${r})`} />)}</g><circle r={fr * .91} fill="none" stroke="#e2e0c9" strokeWidth="1.5" />{[0, 30, 60, 90, 120, 150].map(r => <path key={r} d={`M0 ${-fr * .87}V${fr * .87}`} stroke="#e0e0cd" strokeWidth=".6" opacity=".6" transform={`rotate(${r})`} />)}<circle r={fr * .14} fill="#d4d5c1" /></g>);

  // Furniture: box with visible face orientation; each object shares the same projection
  function box(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, top: string, side: string, front: string) {
    let s: React.ReactNode[] = [];
    s.push(poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], front));
    if (cx > (x0 + x1) / 2) s.push(poly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], side));else s.push(poly([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], side));
    s.push(poly([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], front));
    s.push(poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top));
    return s;
  }
  function footprint(x0: number, x1: number, z0: number, z1: number) {
    return poly([[x0 - .035, 0, z0 - .045], [x1 + .035, 0, z0 - .045], [x1 + .035, 0, z1 + .045], [x0 - .035, 0, z1 + .045]], shade, {
      filter: url('penumbra')
    });
  }
  // shared compact low shelf beneath window, 42cm wide, toiletries/books
  out.push(footprint(1.03, 1.47, 2.70, 2.97));
  out.push(poly([[1.015,0,2.69],[1.485,0,2.69],[1.485,0,2.99],[1.015,0,2.99]],footShade));
  out.push(box(1.02, 1.48, 2.70, 2.97, 0, .54, woodtop, woodside, woodfront));
  out.push(box(1.07, 1.43, 2.685, 2.69, .13, .43, '#7f6954', '#6d5544', grad('shelf-recess',['#68513e','#92795e','#aa8c6e'])));
  out.push(L([1.075,.43,2.68],[1.425,.43,2.68],'#5d4434',1.5,.36));
  out.push(box(1.10, 1.36, 2.71, 2.86, .17, .205, '#d3c5aa', '#a89477', '#baa889'));
  out.push(box(1.11, 1.34, 2.72, 2.86, .205, .23, '#7a9387', '#566f67', '#59756e'));
  out.push(box(1.05, 1.22, 2.73, 2.86, .54, .567, '#d7c9aa', '#ad9b80', '#c4b397'));
  out.push(box(1.06, 1.23, 2.74, 2.85, .567, .591, '#9a837d', '#7a6561', '#826d68'));
  // little mug and mirror-like personal item on shelf; no extra electronics
  let [mx, my] = P(1.39, .63, 2.81),
    mw = Math.abs(P(1.43, .63, 2.81)[0] - mx);
  out.push(<g transform={`translate(${mx} ${my})`}><path d={`M${mw * .8} 0Q${mw * 2.3} -1 ${mw * 2} 5Q${mw * 1.8} 10 ${mw * .8} 8`} fill="none" stroke="#d8ceb4" strokeWidth="2" /><path d={`M${-mw} -3Q0 -6 ${mw} -3L${mw * .8} 9Q0 12 ${-mw * .8} 9Z`} fill="#dfd3b8" /><ellipse cy="-3" rx={mw} ry="2.5" fill="#8e7d68" /></g>);

  // Compact economical wall shelf and mirror; storage stays outside the walking lane.
  const mirror = grad('mirror', ['#c2cbbb', '#8ea69c', '#72908a']);
  out.push(poly([[.014, 1.28, 2.43], [.014, 1.28, 2.73], [.014, 1.75, 2.73], [.014, 1.75, 2.43]], woodfront));
  out.push(poly([[.024, 1.31, 2.455], [.024, 1.31, 2.705], [.024, 1.72, 2.705], [.024, 1.72, 2.455]], mirror));
  out.push(poly([[.003,1.09,2.35],[.003,1.09,2.80],[.003,1.145,2.80],[.003,1.145,2.35]],joinShade,{filter:url('far')}));
  out.push(box(.025, .22, 2.35, 2.80, 1.12, 1.16, woodtop, woodside, woodfront));
  out.push(box(.065, .17, 2.40, 2.58, 1.16, 1.205, '#c8b9a1', '#b4a28b', '#b9a68e'));
  out.push(box(.065, .17, 2.41, 2.57, 1.205, 1.238, '#ae9694', '#907674', '#a68b89'));
  out.push(box(.065, .16, 2.65, 2.72, 1.16, 1.28, '#d7cbb3', '#bcae97', '#c9bca7'));
  // humble beds: 90cm x 200cm, 11cm foam, 15cm low simple wooden support.
  function bed(x0: number, x1: number, id: string, pal: string[]) {
    let z0 = .65,
      z1 = 2.65,
      low = .15,
      top = .26;
    let s: React.ReactNode[] = [footprint(x0, x1, z0, z1)];
    let inner = cx > (x0 + x1) / 2 ? x1 : x0;
    const sheet = grad(id + '-sheet', ['#eee1c8', '#ddceb3', '#b8a78c'], [x0, top, z1], [x1, top, z0]);
    const cloth = grad(id + '-cloth', pal, [x0, top, z1], [x1, top, z0]);
    const drape = grad(id + '-drape', [pal[0], pal[1], pal[2]], [inner, top, z1], [inner, .10, z0]);
    for (let xx of [x0 + .055, x1 - .11]) for (let zz of [z0 + .055, z1 - .11]) {
      s.push(poly([[xx-.03,0,zz-.03],[xx+.085,0,zz-.03],[xx+.085,0,zz+.085],[xx-.03,0,zz+.085]],footShade));
    }
    for (let xx of [x0 + .055, x1 - .11]) for (let zz of [z0 + .055, z1 - .11]) s.push(box(xx, xx + .055, zz, zz + .055, 0, .15, woodtop, woodside, woodfront));
    s.push(box(x0 - .012, x1 + .012, z0 - .01, z1 + .01, .075, low, woodtop, woodside, woodfront));
    s.push(poly([[x0,low+.001,z0],[x1,low+.001,z0],[x1,low+.001,z1],[x0,low+.001,z1]],joinShade));
    const bedSide=grad(id+'-foam-volume',['#e4d6bb','#d1c1a6','#b9a68a','#b09b81'],[inner,top,z0],[inner,low,z0]);
    // mattress rounded top, side and face; rounded corners in world coordinates
    let r = .043;
    s.push(path(`M${S([x0, low, z0 + r])}Q${S([x0, low, z0])} ${S([x0 + r, low, z0])}L${S([x1 - r, low, z0])}Q${S([x1, low, z0])} ${S([x1, low, z0 + r])}L${S([x1, top - .02, z0 + r])}Q${S([x1, top, z0])} ${S([x1 - r, top, z0])}L${S([x0 + r, top, z0])}Q${S([x0, top, z0])} ${S([x0, top - .02, z0 + r])}Z`, bedSide));
    s.push(path(`M${S([inner, low, z0 + r])}L${S([inner, low, z1 - r])}Q${S([inner, low, z1])} ${S([inner, low + .025, z1])}L${S([inner, top - .025, z1])}Q${S([inner, top, z1])} ${S([inner, top, z1 - r])}L${S([inner, top, z0 + r])}Z`, bedSide));
    s.push(path(`M${S([x0 + r, top, z0])}L${S([x1 - r, top, z0])}Q${S([x1, top, z0])} ${S([x1, top, z0 + r])}L${S([x1, top, z1 - r])}Q${S([x1, top, z1])} ${S([x1 - r, top, z1])}L${S([x0 + r, top, z1])}Q${S([x0, top, z1])} ${S([x0, top, z1 - r])}L${S([x0, top, z0 + r])}Q${S([x0, top, z0])} ${S([x0 + r, top, z0])}Z`, sheet));
    // blanket drape onto foot and inner side, not a floating flat panel
    let a = x0 + .014,
      b = x1 - .014,
      back = 2.08,
      front = z0 + .018;
    // Shared top/front/inner edge in world coordinates; underlay at corner eliminates raster hairlines.
    const h=top+.012,midX=(a+b)/2,backB=back-.035;
    const curve=`Q${S([midX,h+.003,front-.009])} ${S([a,h,front])}`;
    s.push(path(`M${S([a,h,back])}Q${S([midX,top+.028,back+.07])} ${S([b,h,backB])}L${S([b,h,front])}${curve}Z`,cloth));
    s.push(path(`M${S([a,h,front])}Q${S([midX,h+.003,front-.009])} ${S([b,h,front])}L${S([b,.12,front])}Q${S([b-.15,.10,front-.02])} ${S([midX,.13,front-.01])}Q${S([a+.15,.105,front-.02])} ${S([a,.14,front])}Z`,drape,{stroke:pal[1],strokeWidth:.55,strokeLinejoin:'round'}));
    let ix=inner===x1?b:a;const edgeBack=ix===b?backB:back;
    s.push(path(`M${S([ix,h,front])}L${S([ix,h,edgeBack])}L${S([ix,.16,edgeBack-.055])}Q${S([ix,.125,1.48])} ${S([ix,.15,1.00])}L${S([ix,ix===b?.12:.14,front])}Z`,drape,{stroke:pal[1],strokeWidth:.55,strokeLinejoin:'round'}));
    for(let k=1;k<=3;k++){const xx=a+(b-a)*k/4;s.push(path(`M${S([xx,top-.025,front-.001])}Q${S([xx+.017,.19,front-.001])} ${S([xx+.02,.145,front-.001])}`,'none',{stroke:pal[2],strokeWidth:2.8,strokeOpacity:.18,strokeLinecap:'round',filter:url('far')}));}
    // gentle seam / fold lines, local color, no harsh outlines
    s.push(path(`M${S([a + .04, top + .021, back - .045])}Q${S([(a + b) / 2, top + .026, back + .005])} ${S([b - .04, top + .018, back - .06])}`, 'none', {
      stroke: pal[0],
      strokeWidth: '2.1',
      opacity: '.55',
      strokeLinecap: 'round'
    }));
    for (let k = 0; k < 2; k++) {
      let xx = a + .21 + k * .28;
      s.push(path(`M${S([xx, top + .02, back - .22])}Q${S([xx + .035, top + .023, 1.44])} ${S([xx - .024, top + .02, front + .18])}`, 'none', {
        stroke: pal[k ? 2 : 0],
        strokeWidth: k ? 1.6 : 2.2,
        strokeOpacity: '.18',
        strokeLinecap: 'round',
        filter: url('far')
      }));
    }
    // organic pillow, 65x45cm, convex soft surface and compressing contact edge
    let pl = x0 + .125,
      pr = x1 - .125,
      pz0 = 2.115,
      pz1 = 2.58,
      mid = (pl + pr) / 2;
    s.push(poly([[pl - .015, top + .004, pz0 - .025], [pr + .015, top + .004, pz0 - .025], [pr + .015, top + .004, pz1 + .015], [pl - .015, top + .004, pz1 + .015]], pillowshade, {
      filter: url('far')
    }));
    defs.push(<radialGradient id={`${uid}-${id}-pillow`} cx="40%" cy="28%" r="78%"><stop stopColor="#f5e9d1"/><stop offset=".48" stopColor="#e8dbc1"/><stop offset=".78" stopColor="#d1c1a6"/><stop offset="1" stopColor="#b6a58a"/></radialGradient>);
    let pillow = url(id+'-pillow');
    s.push(path(`M${S([pl, .275, pz0 + .045])}Q${S([pl - .018, .302, pz0])} ${S([pl + .058, .322, pz0])}Q${S([mid, .385, pz0 + .05])} ${S([pr - .052, .332, pz0])}Q${S([pr + .018, .310, pz0 + .015])} ${S([pr, .28, pz0 + .062])}L${S([pr, .32, pz1 - .045])}Q${S([pr + .018, .35, pz1])} ${S([pr - .06, .372, pz1])}Q${S([mid, .39, pz1 - .025])} ${S([pl + .06, .369, pz1])}Q${S([pl - .015, .343, pz1])} ${S([pl, .318, pz1 - .045])}Z`, pillow));
    s.push(path(`M${S([pl + .06, .323, pz0 + .015])}Q${S([mid, .335, pz0 + .04])} ${S([pr - .06, .33, pz0 + .02])}`, 'none', {
      stroke: '#b1a38d',
      strokeWidth: '1.15',
      strokeOpacity: '.38',
      strokeLinecap: 'round'
    }));
    return s;
  }
  const environment = out;
  out = [];
  const left = bed(.035, .935, 'rose', ['#c29b98', '#a77f80', '#75575d']);
  const right = bed(1.565, 2.465, 'sage', ['#a3b7a5', '#76958a', '#456c64']);
  // Personal bag at foot of left bed, one shared compact fabric storage cabinet near door (not in central aisle)
  function bag(x: number, y: number, z: number, color: string) {
    const [sx, sy] = P(x, y, z),
      k = Math.abs(P(x + .24, y, z)[0] - sx);
    return <g transform={`translate(${sx} ${sy}) scale(${k / 70})`}><ellipse cx="0" cy="4" rx="45" ry="12" fill={shade} /><path d="M-14 -80Q-13 -94 0 -94Q14 -94 14 -80" fill="none" stroke="#665d59" strokeWidth="5" strokeLinecap="round" /><path d="M-31 -67Q-28 -81 0 -81Q28 -81 31 -67L37 -5Q34 4 0 4Q-34 4 -37 -5Z" fill={color} /><path d="M-26 -31Q0 -39 26 -31L28 -5Q0 0 -28 -5Z" fill="#b39b8a" opacity=".43" /><path d="M-21 -31Q0 -35 21 -31" fill="none" stroke="#ded0b8" strokeWidth="2" opacity=".6" /></g>;
  }
  let baggrad = grad('bag', ['#a99682', '#7f7067', '#594f4d']);
  out.push(bag(.69, 0, .40, baggrad));
  // compact folded cloth / towel on side-wall hooks, projected on wall, no floating items
  const T = (y: number, z: number): Vec3 => [2.49, y, z];
  out.push(L(T(1.78, 2.35), T(1.78, 2.72), '#8a7056', 3.2));
  out.push(path(`M${S(T(1.75, 2.44))}Q${S(T(1.78, 2.55))} ${S(T(1.75, 2.67))}L${S(T(1.20, 2.68))}Q${S(T(1.18, 2.54))} ${S(T(1.22, 2.43))}Z`, grad('towel', ['#c7aa96', '#a88779', '#826d66'])));
  // soft camera edge vignette; caption is screen-space and excluded from focus filtering
  return <svg width="100%" height="100%" viewBox="0 0 540 960" style={{
    overflow: 'hidden'
  }}>
 <defs>{keyed(defs)}</defs>
 <Interactive.G name="S06 — Lingkungan" data-qa-track="S06 — Lingkungan" style={{
      translate: "0px 0px",
      scale: 1,
      rotate: "0deg"
    }}>{keyed(environment)}</Interactive.G>
 <Interactive.G name="S06 — Kasur kiri" data-qa-track="S06 — Kasur kiri" style={{
      translate: "0px 0px",
      scale: 1,
      rotate: "0deg"
    }}>{keyed(left)}</Interactive.G>
 <Interactive.G name="S06 — Kasur kanan" data-qa-track="S06 — Kasur kanan" style={{
      translate: "0px 0px",
      scale: 1,
      rotate: "0deg"
    }}>{keyed(right)}</Interactive.G>
 <Interactive.G name="S06 — Barang pribadi" data-qa-track="S06 — Barang pribadi" style={{
      translate: "0px 0px",
      scale: 1,
      rotate: "0deg"
    }}>{keyed(out)}</Interactive.G>
 <rect width="540" height="960" fill={url('vignette')} pointerEvents="none" />
 </svg>;
};
