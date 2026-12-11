export type Point={x:number;y:number};
export type Point3=Point&{z:number};
export type Camera3=Point3&{focal:number;cx:number;cy:number};
export type Limb={root:Point;joint:Point;end:Point;error:number;reachable:boolean;angle:number};
export function clamp(v:number,min:number,max:number):number;
export function distance(a:Point,b:Point):number;
export function smooth(t:number):number;
export function mixPoint(a:Point,b:Point,t:number):Point;
export function solveLimb(root:Point,target:Point,upper:number,lower:number,options?:{bend?:1|-1;minAngle?:number;maxAngle?:number}):Limb;
export function limbPath(root:Point,joint:Point,end:Point,radii:[number,number,number]):string;
export function projectAnchor(p:Point3,camera:Camera3):Point&{scale:number};

export type ViewCamera3=Camera3&{yaw?:number;pitch?:number;near?:number};
export function projectViewAnchor(p:Point3,camera:ViewCamera3):Point&{scale:number;depth:number};
export function contactError(a:Point,b:Point):number;
export function blinkAt(frame:number,start:number,closedFrom:number,closedTo:number,end:number):number;
