type XY={x:number;y:number};
export function phoneGrip(swipe?:number):{skin:string;thumbMask:string;nail:XY;wrist:XY};
export function walletSupport():{skin:string;thumbMask:string};
export function pinchGrip(pressure?:number):{back:string;thumb:string;nail:string;offsetY:number;angle:number};
export function flapPose(open:number,hingeY?:number,length?:number):{edge:number;scaleY:number;inside:boolean};
export function carryPose(start:XY,end:XY,lift:number,rotation?:number):XY & {angle:number;transform:string};
