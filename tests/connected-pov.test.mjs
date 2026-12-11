import test from 'node:test';
import assert from 'node:assert/strict';
import {projectEye,worldAnchor,laptopGeometry,screenHomography,mapScreen,screenMatrix3d,cartoonSize,solveContact,fitScreenContent,mapUIHotspot} from '../templates/production-toolkit/src/pov/connected-pov.mjs';
import {inspectMotionPlan,fingerprint} from '../tools/qa-motion-plan.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const match=(a,b)=>{near(a.x,b.x);near(a.y,b.y);};
const model=laptopGeometry({width:.6,depth:.4,thickness:.03,screenHeight:.36,bezel:.018,tilt:.2});
const camera={eye:{x:0,y:1.2,z:0},yaw:0,pitch:-.15,focal:800,cx:520,cy:790};
test('shared hinge and support remain identical through rigid yaw and camera changes',()=>{
 for(let i=0;i<60;i++){const yaw=-.6+i*.02,root={x:.15,y:.75,z:1.5};const p=v=>projectEye(worldAnchor(v,root,yaw),{...camera,yaw:.1+i*.001});match(p(model.base[2]),p(model.lid[2]));match(p(model.base[3]),p(model.lid[3]));near(worldAnchor(model.support,root,yaw).y,.75);}
});
test('perspective UI maps all four corners and interior points across 60 poses',()=>{
 for(let i=0;i<60;i++){
  const root={x:.15,y:.75,z:1.5},yaw=-.55+i*.018,c={...camera,yaw:.12+i*.002};const p=v=>projectEye(worldAnchor(v,root,yaw),c);
  const q=model.display.map(p),m=screenHomography(400,240,q);[[0,0],[400,0],[400,240],[0,240]].forEach(([x,y],j)=>match(mapScreen(m,{x,y}),q[j]));
  const [a,b,,d]=model.display;const u=.37,v=.64,local={x:a.x+u*(b.x-a.x)+v*(d.x-a.x),y:a.y+u*(b.y-a.y)+v*(d.y-a.y),z:a.z+u*(b.z-a.z)+v*(d.z-a.z)};match(mapScreen(m,{x:400*u,y:240*v}),p(local));
  const css=screenMatrix3d(m).slice(9,-1).split(',').map(Number),x=148,y=153.6,w=css[3]*x+css[7]*y+css[15];match({x:(css[0]*x+css[4]*y+css[12])/w,y:(css[1]*x+css[5]*y+css[13])/w},p(local));
 }
});
test('invalid projection fails rather than silently clamping or distorting',()=>{
 assert.throws(()=>projectEye(camera.eye,camera));assert.throws(()=>screenHomography(400,240,[{x:0,y:0},{x:1,y:1},{x:0,y:1},{x:1,y:0}]));assert.throws(()=>screenHomography(0,240,[]));
});
test('cartoon size scales all dimensions from one head unit',()=>{const a=cartoonSize(100),b=cartoonSize(200);for(const k of Object.keys(a))near(b[k],a[k]*2);assert.throws(()=>cartoonSize(-1));});
test('contact solver uses rotated tip and reports unreachable target without stretching',()=>{
 for(const handAngle of [0,.4,-.7,1.2]){const q=solveContact({shoulder:{x:0,y:0},target:{x:65,y:30},handOffset:{x:12,y:4},handAngle,handScale:1.2,upper:50,lower:45});assert.ok(q.limb.reachable);near(q.error,0);near(Math.hypot(q.limb.joint.x,q.limb.joint.y),50);}
 const q=solveContact({shoulder:{x:0,y:0},target:{x:300,y:30},handOffset:{x:12,y:4},upper:50,lower:45});assert.equal(q.limb.reachable,false);assert.ok(q.error>100);
});
function fixture(){const beats=[{scene:'A',text:'',startFrame:0,endFrame:30}];const manifest={motionPlanContract:'focus-driven-v1',width:1080,height:1920,durationInFrames:30};const quad=[{x:1,y:1},{x:20,y:2},{x:21,y:22},{x:0,y:24}];const pov={worldId:'room',eyeTarget:'screen',poseIn:'idle',poseOut:'point',assetStateIn:'file',assetStateOut:'file',cameraReason:'look',contactMode:'contact',screenMode:'projected',contactSamples:[0,29].map(offset=>({offset,actual:{x:12,y:30},target:{x:12,y:30},reachable:true,tolerancePx:2})),screenSamples:[0,29].map(offset=>({offset,expected:structuredClone(quad),actual:structuredClone(quad),tolerancePx:2}))};const plan={schemaVersion:1,status:'draft',narrationHash:fingerprint(beats),beats:[{beatIndex:0,focusTarget:'screen',reason:'look',stateIn:'idle',stateOut:'point',collisionPolicy:'none',intent:'point',motion:'hold',editableTargets:['screen'],handoff:{type:'start',reason:'first'},phases:{action:null,reaction:null,holdStart:0},camera:null,pov}]};return {manifest,narration:{beats},plan};}
const inspect=({manifest,narration,plan})=>inspectMotionPlan(manifest,narration,plan);
test('existing motion gate accepts declared valid samples and legacy without metadata',()=>{const f=fixture();assert.deepEqual(inspect(f).errors,[]);delete f.plan.beats[0].pov;assert.deepEqual(inspect(f).errors,[]);});
test('existing motion gate rejects corner mismatch, unreachable contact and duplicate offsets',()=>{const f=fixture(),p=f.plan.beats[0].pov;p.screenSamples[1].actual[2].x+=10;p.contactSamples[0].reachable=false;p.contactSamples[1].offset=0;const r=inspect(f);assert.equal(r.ok,false);for(const term of ['corner mismatch','contact unreachable','offset/tolerance'])assert.ok(r.errors.some(e=>e.includes(term)),r.errors.join('\n'));});
test('existing motion gate rejects missing projected samples and incomplete declaration',()=>{const f=fixture(),p=f.plan.beats[0].pov;delete p.screenSamples;delete p.eyeTarget;assert.equal(inspect(f).ok,false);});

test('UI source aspect stays unchanged and hotspots share letterbox transform',()=>{
 for(const aspect of [4/3,16/9,21/9]){const f=fitScreenContent(1920,1080,aspect);near(f.planeWidth/f.planeHeight,aspect);assert.ok(f.offsetX>=-1e-9&&f.offsetY>=-1e-9);const q=[{x:0,y:0},{x:480,y:40},{x:420,y:300},{x:30,y:260}],m=screenHomography(f.planeWidth,f.planeHeight,q);match(mapUIHotspot(m,f,{x:960,y:540}),mapScreen(m,{x:f.planeWidth/2,y:f.planeHeight/2}));near((1920*f.scale)/(1080*f.scale),16/9);}
});
