import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {solveLimb,limbPath,distance,projectAnchor,projectViewAnchor,blinkAt,smooth,mixPoint,contactError} from '../templates/production-toolkit/src/pov/geometry.mjs';
import {softPalette,mixColor,lightVector} from '../templates/production-toolkit/src/pov/shading.mjs';
import {handDigits,dorsalProfile,handPoses,handSkeleton,fingerChain} from '../templates/production-toolkit/src/pov/hand-kinematics.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('three authoring profiles, existing default and unchanged engine contracts',()=>{
 const caps=JSON.parse(read('contracts/studio-capabilities.json')),bridge=caps.creativeStyleBridge;
 assert.equal(bridge.default,'minimal-editorial');assert.equal(bridge.mode,'reference-only');
 assert.deepEqual(bridge.profiles.map(p=>p.id),['minimal-editorial','realistic-ui','immersive-pov-flat-vector']);
 assert.equal(caps.productionStandards.designContract,'compact-balanced-v1');assert.equal(caps.remotionVersion,'4.0.538');
 assert.equal(bridge.profiles[2].status,'draft-authoring-toolkit-native-not-verified');
 for(const p of bridge.profiles[2].rules){assert.ok(read(p).includes('Tema 3'),p);assert.ok(fs.existsSync(path.join(root,p)));}
 for(const p of ['CHATGPT-READ-FIRST.md','PRODUCTION-RULES.md','docs/chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md','docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'])assert.match(read(p),/POV/);
 assert.doesNotMatch(read('contracts/addon.schema.json'),/creativeProfile|immersive-pov-flat-vector/);
});
test('IK preserves both bone lengths, bend and limits across frame samples',()=>{
 const root={x:10,y:20};for(let f=0;f<=120;f++)for(const bend of [-1,1]){
 const target={x:10+80*Math.cos(f/20),y:20+80*Math.sin(f/20)};const v=solveLimb(root,target,60,50,{bend});
 near(distance(v.root,v.joint),60);near(distance(v.joint,v.end),50);assert.equal(v.reachable,true);near(v.error,0);assert.ok(v.angle>=12&&v.angle<=175);
 assert.ok(!limbPath(v.root,v.joint,v.end,[12,9,5]).match(/NaN|Infinity/));
 assert.equal(Math.sign((target.x-root.x)*(v.joint.y-root.y)-(target.y-root.y)*(v.joint.x-root.x)),bend);
 }
});
test('unreachable target is explicit; no stretching or invalid geometry',()=>{
 for(const target of [{x:999,y:0},{x:0,y:0}]){const v=solveLimb({x:0,y:0},target,60,50);assert.equal(v.reachable,false);assert.ok(v.error>0);near(distance(v.root,v.joint),60);near(distance(v.joint,v.end),50);}
 assert.throws(()=>solveLimb({x:0,y:0},{x:NaN,y:1},60,50));assert.throws(()=>solveLimb({x:0,y:0},{x:1,y:1},0,50));assert.throws(()=>limbPath({x:0,y:0},{x:0,y:0},{x:1,y:1},[1,2,3]));
});
test('five digits and distinct phalange counts; lengths fixed and curls bounded',()=>{
 assert.equal(handDigits.length,5);for(const pose of Object.values(handPoses)){
 const all=handSkeleton(pose);for(const digit of handDigits){const {joints,applied}=all[digit],profile=dorsalProfile[digit];assert.equal(joints.length,digit==='thumb'?3:4);
 for(let i=0;i<profile.lengths.length;i++){const a=joints[i],b=joints[i+1];near(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),profile.lengths[i]);assert.ok(applied[i]>=0&&applied[i]<=profile.limits[i]);}
 }}assert.deepEqual(fingerChain('index',[-10,999,999]).applied,[0,105,70]);assert.throws(()=>fingerChain('thumb',[1,2,3]));assert.notDeepEqual(fingerChain('thumb',[0,0],{thumbBase:20}).tip,fingerChain('thumb',[0,0]).tip);
});
test('study contact uses the actual projected finger anchor, reachable at hold',()=>{
 const tip=handSkeleton(handPoses.typing).index.tip,target={x:472,y:1055},scale=.55;
 for(let f=0;f<=60;f++){const t=smooth((f-10)/30),wrist=mixPoint({x:360,y:1190},{x:target.x-tip.x*scale,y:target.y-tip.y*scale},t),limb=solveLimb({x:185,y:1300},wrist,185,180,{bend:1});assert.equal(limb.reachable,true);const error=contactError({x:limb.end.x+tip.x*scale,y:limb.end.y+tip.y*scale},target);if(f>=40)near(error,0);else assert.ok(error>0);}
});
test('depth scale and shared plane keep matching contact anchors aligned',()=>{
 const c={x:0,y:0,z:0,focal:500,cx:520,cy:790};const a=projectAnchor({x:20,y:10,z:500},c),b=projectAnchor({x:20,y:10,z:1000},c);near(a.scale,1);near(b.scale,.5);near(a.x,540);near(b.x,530);assert.equal(contactError(a,projectAnchor({x:20,y:10,z:500},c)),0);assert.throws(()=>projectAnchor({x:0,y:0,z:0},c));
});
test('blink continuous, bounded, deterministic at scene offsets',()=>{
 assert.equal(blinkAt(0,5,10,15,20),0);assert.equal(blinkAt(10,5,10,15,20),1);assert.equal(blinkAt(15,5,10,15,20),1);assert.equal(blinkAt(20,5,10,15,20),0);for(let f=0;f<20;f++){const a=blinkAt(f,5,10,15,20);assert.ok(a>=0&&a<=1);assert.equal(a,blinkAt((f-5)+5,5,10,15,20));}assert.throws(()=>blinkAt(0,5,5,8,10));
});
test('soft palette retains base, bounds strength and avoids hard default contrast',()=>{
 const zero=softPalette('#E4B394',{strength:0}),p=softPalette('#E4B394');assert.equal(zero.base.toLowerCase(),zero.form.toLowerCase());assert.equal(zero.contactOpacity,0);assert.equal(p.base,'#E4B394');assert.ok(p.contactOpacity<.12);assert.deepEqual(softPalette('#E4B394',{strength:100}),softPalette('#E4B394',{strength:.45}));assert.equal(mixColor('#000000','#ffffff',.5),'#808080');assert.throws(()=>softPalette('red'));near(Math.hypot(...Object.values(lightVector({x:0,y:0},{x:3,y:4}))),1);
});
test('toolkit is unregistered, source-only example with unique named wrappers',()=>{
 const src=read('templates/production-toolkit/src/pov/StudyExample.tsx'),names=[...src.matchAll(/<Interactive\.G name="([^"]+)"/g)].map(m=>m[1]);assert.equal(names.length,3);assert.equal(new Set(names).size,3);assert.match(src,/useCurrentFrame\(\)\+sceneOffset/);assert.doesNotMatch(src,/registerRoot|Math.random|setInterval/);assert.doesNotMatch(read('src/Root.tsx'),/POVStudyExample/);
});

// Numeric projection regression only; does not certify camera artistry or geometry of authored contours.
test('oriented projection is opt-in, matches legacy at zero angles and centers the eye target',()=>{
 const c={x:15,y:25,z:40,focal:500,cx:520,cy:790};
 const p={x:100,y:85,z:640};const a=projectAnchor(p,c),b=projectViewAnchor(p,c);near(a.x,b.x);near(a.y,b.y);near(a.scale,b.scale);near(b.depth,600);
 for(const yaw of [-75,-30,0,30,75])for(const pitch of [-45,0,25,60]){
  const y=yaw*Math.PI/180,q=pitch*Math.PI/180,d=600;
  const target={x:c.x+d*Math.sin(y)*Math.cos(q),y:c.y+d*Math.sin(q),z:c.z+d*Math.cos(y)*Math.cos(q)};
  const view={...c,yaw,pitch},v=projectViewAnchor(target,view);near(v.x,c.cx);near(v.y,c.cy);near(v.depth,d);
  const right={...target,x:target.x+Math.cos(y)*50,z:target.z-Math.sin(y)*50};assert.ok(projectViewAnchor(right,view).x>v.x);
  near(contactError(v,projectViewAnchor({...target},view)),0);
 }
});
test('oriented projection keeps contact anchors identical and rejects near/behind or invalid geometry',()=>{
 const c={x:0,y:0,z:0,focal:500,cx:520,cy:790,yaw:30,pitch:15};
 for(let frame=0;frame<=90;frame++){const view={...c,yaw:-30+60*frame/90,pitch:15*frame/90};const tip={x:20,y:40,z:500};const a=projectViewAnchor(tip,view);near(contactError(a,projectViewAnchor({...tip},view)),0);assert.ok(a.depth>0);}
 assert.throws(()=>projectViewAnchor({x:0,y:0,z:-10},{...c,yaw:0,pitch:0}),/near plane/);
 assert.throws(()=>projectViewAnchor({x:0,y:0,z:1},{...c,yaw:0,pitch:0,near:2}),/near plane/);
 for(const extra of [{pitch:90},{pitch:-90},{focal:0},{near:0},{yaw:NaN}])assert.throws(()=>projectViewAnchor({x:0,y:0,z:500},{...c,...extra}));
});
test('POV v1.1 authoring routes to existing owners, adaptive specificity and review evidence without new runtime contract',()=>{
 const routing=read('CHATGPT-READ-FIRST.md'),story=read('docs/creative/STORYBOARD-TEMPLATE-UNIVERSAL.md'),qa=read('docs/production/QA-VISUAL-MOTION-CHECKLIST.md');
 for(const term of ['Cinematic Subjective POV','Storyboard §POV authoring','Portrait Camera §POV','QA Checklist §Tema 3'])assert.ok(routing.includes(term),term);
 for(const term of ['World layout','Character model sheet','Camera blocking','Performance blocking','Risk-first animatic','Cross-topic validation','bukan template isi'])assert.ok(story.includes(term),term);
 for(const term of ['Subjective camera','World/perspective','Topic specificity','Physical interaction','Continuity','BELUM DIUJI','fresh recheck','tidak perlu render tiga video'])assert.ok(qa.toLowerCase().includes(term.toLowerCase()),term);
 assert.match(read('docs/visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md'),/Style identity ≠ story identity/);
 assert.match(read('docs/motion/MOTION-DIRECTION-RULES.md'),/attachment/);
 assert.match(read('docs/visual/PORTRAIT-CAMERA-STANDARD.md'),/projectViewAnchor/);
 assert.match(read('docs/production/PRODUCTION-TOOLKIT.md'),/tidak wajib melewati enam studi/);
 assert.doesNotMatch(read('contracts/addon.schema.json'),/projectViewAnchor|creativeProfile|immersive-pov-flat-vector/);
});

// v1.2: pure staging and actual study fixture regression; numerical evidence only.
import {lookAt,gazeBetween,projectSurface,orderSurfaces,reachContact,actionProgress} from '../templates/production-toolkit/src/pov/staging.mjs';
import {studyState,STUDY_FRAMES} from '../templates/production-toolkit/src/pov/study-fixtures.mjs';
test('lookAt centers target and camera interpolation preserves fixed world coordinates',()=>{
 const c={x:20,y:10,z:0,cx:540,cy:810,focal:1100},a={x:-200,y:-100,z:900},b={x:150,y:85,z:900};
 const v=lookAt(c,b),q=projectViewAnchor(b,{...c,...v});near(q.x,c.cx);near(q.y,c.cy);
 const before=JSON.stringify([a,b]);for(let f=0;f<=60;f++){const cam=gazeBetween(c,a,b,f/60);assert.ok(Number.isFinite(projectViewAnchor(a,cam).x));}assert.equal(JSON.stringify([a,b]),before);
 assert.throws(()=>lookAt(c,{x:c.x,y:c.y+5,z:c.z}));
});
test('projected planar corners, order and near-plane rejection are explicit',()=>{
 const c={x:0,y:0,z:0,focal:500,cx:0,cy:0},plane=z=>[{x:-10,y:-10,z},{x:10,y:-10,z},{x:10,y:10,z},{x:-10,y:10,z}];
 assert.equal(projectSurface(plane(100),c).points,'-50.000,-50.000 50.000,-50.000 50.000,50.000 -50.000,50.000');assert.deepEqual(orderSurfaces([{id:'near',vertices:plane(100)},{id:'far',vertices:plane(300)}],c).map(x=>x.id),['far','near']);assert.throws(()=>projectSurface(plane(0),c));
});
test('action timing preserves result after release and rejects invalid order',()=>{
 const t={reachStart:10,contactFrame:20,releaseFrame:30,endFrame:40};assert.equal(actionProgress(0,t).result,false);assert.equal(actionProgress(15,t).progress,.5);assert.equal(actionProgress(20,t).phase,'contact');assert.equal(actionProgress(35,t).progress,.5);assert.equal(actionProgress(40,t).result,true);assert.equal(actionProgress(40,t).progress,0);assert.throws(()=>actionProgress(0,{...t,contactFrame:5}));
});
test('reachContact handles rotation and mirror, refuses to pretend unreachable contact',()=>{
 const c={x:0,y:0,z:0,focal:100,cx:0,cy:0},args={root:{x:0,y:100},rest:{x:10,y:80},target:{x:20,y:0,z:100},camera:c,tip:{x:10,y:-15},scale:2,angle:35,mirror:true,upper:80,lower:65,progress:1};
 const v=reachContact(args);assert.equal(v.contact,true);near(v.error,0);near(distance(v.limb.root,v.limb.joint),80);assert.equal(reachContact({...args,target:{x:9000,y:0,z:100}}).contact,false);
});
test('three study fixtures: all frames deterministic, fixed limb lengths, contact and persistent result',()=>{
 for(const topic of ['wifi','printer','phone'])for(let f=0;f<STUDY_FRAMES;f++){
  const v=studyState(topic,f);assert.deepEqual(v,studyState(topic,f));assert.ok(v.reach.limb.reachable,`${topic} ${f}`);near(distance(v.reach.limb.root,v.reach.limb.joint),630);near(distance(v.reach.limb.joint,v.reach.limb.end),610);assert.equal(v.result,f>=v.timing.contactFrame);if(f>=v.timing.contactFrame&&f<=v.timing.releaseFrame){assert.equal(v.reach.contact,true,`${topic} ${f}`);near(v.reach.error,0);}if(f>=v.timing.endFrame)assert.equal(v.reach.contact,false);
 }
 const start=studyState('printer',81),end=studyState('printer',128);assert.ok(end.target.z<start.target.z);assert.ok(studyState('phone',117).target.y<studyState('phone',71).target.y);assert.deepEqual(studyState('wifi',95).target,studyState('wifi',113).target);
});
test('study components are isolated source-only and use distinct authored face contours',()=>{
 const h=read('templates/production-toolkit/src/pov/CharacterHead.tsx'),s=read('templates/production-toolkit/src/pov/CinematicStudy.tsx');assert.match(h,/threeQuarter:/);assert.match(h,/profile:/);assert.match(h,/down:/);assert.match(s,/studyState\(topic,frame\)/);assert.doesNotMatch(s,/registerRoot|Math.random|setInterval/);assert.doesNotMatch(read('src/Root.tsx'),/CinematicStudy/);
});
