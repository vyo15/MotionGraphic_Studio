import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const ts=createRequire(import.meta.url)('typescript');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const project=path.join(root,'projects','shutdown-otomatis-hook-realistis');
const read=p=>fs.readFileSync(path.join(project,p),'utf8');
const available=fs.existsSync(path.join(project,'motiongraphic-video.json'));
// Shutdown uses literal scene components in full and direct segment JSX.
// Classify by scene component identity, not Sequence count/name or audio layout.
function parse(source){const sf=ts.createSourceFile('video.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);assert.equal(sf.parseDiagnostics.length,0);return sf;}
function visit(root,fn){fn(root);ts.forEachChild(root,n=>visit(n,fn));}
function jsxTag(n,sf){return ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)?n.tagName.getText(sf):null;}
function sceneTags(n,sf){const result=[];visit(n,x=>{const tag=jsxTag(x,sf);if(tag&&/^Scene(?!SoundCues$)[A-Za-z0-9]+$/.test(tag))result.push(tag);});return result;}
function attr(n,name){const a=n.attributes.properties.find(x=>ts.isJsxAttribute(x)&&x.name.getText()===name);const e=a?.initializer;assert.ok(e&&ts.isJsxExpression(e)&&e.expression&&ts.isNumericLiteral(e.expression),`literal ${name} required`);return Number(e.expression.text);}
function visualSequences(source){const sf=parse(source),rows=[];visit(sf,n=>{if(!ts.isJsxElement(n)||jsxTag(n.openingElement,sf)!=='Sequence')return;const tags=sceneTags(n,sf);if(!tags.length)return;assert.equal(tags.length,1,'one visual scene per Sequence');rows.push({component:tags[0],start:attr(n.openingElement,'from'),duration:attr(n.openingElement,'durationInFrames')});});return rows;}
function segmentScenes(source){const sf=parse(source),map=new Map();visit(sf,n=>{if(!ts.isConditionalExpression(n)||!ts.isBinaryExpression(n.condition))return;const c=n.condition;if(c.left.getText(sf)!=='segmentIndex'||c.operatorToken.kind!==ts.SyntaxKind.EqualsEqualsEqualsToken||!ts.isNumericLiteral(c.right))return;const tags=sceneTags(n.whenTrue,sf);if(!tags.length)return;assert.equal(tags.length,1);const i=Number(c.right.text);assert.ok(!map.has(i),'duplicate segment scene');map.set(i,tags[0]);});return map;}
function verifyTimeline(m,n,v,parts){const rows=visualSequences(v),segments=segmentScenes(parts);assert.equal(rows.length,m.segments.length,'visual Sequence count');assert.equal(segments.size,m.segments.length,'native segment count');let end=0;for(const [i,s] of m.segments.entries()){assert.equal(s.startFrame,end,`${s.id} start`);assert.ok(Number.isInteger(s.durationInFrames)&&s.durationInFrames>0);assert.deepEqual([rows[i].start,rows[i].duration],[s.startFrame,s.durationInFrames],`${s.id} visual timing`);assert.equal(segments.get(i),rows[i].component,`${s.id} full/segment component parity`);end+=s.durationInFrames;}assert.equal(end,m.durationInFrames);let cursor=0;for(const b of n.beats){assert.equal(b.startFrame,cursor,'narration gap/overlap');assert.ok(Number.isInteger(b.endFrame)&&b.endFrame>b.startFrame);cursor=b.endFrame;}assert.equal(cursor,end,'narration coverage');}
const fixture={durationInFrames:20,segments:[{id:'A',startFrame:0,durationInFrames:10},{id:'B',startFrame:10,durationInFrames:10}]};
const narration={beats:[{startFrame:0,endFrame:5},{startFrame:5,endFrame:10},{startFrame:10,endFrame:20}]};
const visual='<><Sequence from={0} durationInFrames={10}><SceneA/><SceneSoundCues/></Sequence><Sequence from={10} durationInFrames={10}><SceneB/></Sequence><Sequence from={0} durationInFrames={20}><Audio/></Sequence></>';
const segment='<>{segmentIndex===0?<SceneA/>:null}{segmentIndex===1?<SceneB/>:null}</>';
test('timeline regression permits audio overlays and multiple narration beats per scene',()=>verifyTimeline(fixture,narration,visual,segment));
test('timeline regression detects missing visual, wrong timing, wrong segment and narration gap',()=>{for(const [v,p,n] of [[visual.replace('<SceneB/>','<Audio/>'),segment,narration],[visual.replace('from={10}','from={9}'),segment,narration],[visual,segment.replace('<SceneB/>','<SceneA/>'),narration],[visual,segment,{beats:[{startFrame:1,endFrame:20}]}]])assert.throws(()=>verifyTimeline(fixture,n,v,p));});
(available?test:test.skip)('Shutdown timeline, VO, source sequences and native segments match CURRENT manifest',()=>{
 const m=JSON.parse(read('motiongraphic-video.json')),n=JSON.parse(read('src/config/narration.json'));
 verifyTimeline(m,n,read('src/Video.tsx'),read('src/SegmentVideo.tsx'));
 assert.match(read('src/config/timing.ts'),new RegExp('VIDEO_FRAMES\\s*=\\s*'+m.durationInFrames+'\\b'));
 // Creative ACC belongs to state/lock, not hardcoded duration in engine regression.
});
