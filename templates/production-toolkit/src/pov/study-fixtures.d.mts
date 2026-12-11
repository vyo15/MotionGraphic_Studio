import type {Point3,ViewCamera3,Limb,Point} from './geometry.mjs';
import type {HandPose} from './hand-kinematics.mjs';
import type {ActionTiming} from './staging.mjs';
import type {Lighting} from './shading.mjs';
export type StudyTopic='wifi'|'printer'|'phone';
export const STUDY_FRAMES:number;
export const setups:Record<StudyTopic,{timing:ActionTiming;gazeStart:number;gazeDuration:number;bg:string;wall:string;desk:string;skin:string;sleeve:string;light:Lighting;start:Point3;focus:Point3;target:Point3}>;
export function studyState(topic:StudyTopic,frame:number):{camera:ViewCamera3;target:Point3;reach:{limb:Limb;actual:Point;target:Point&{scale:number;depth:number};error:number;contact:boolean};pose:HandPose;phase:string;result:boolean;u:number;timing:ActionTiming};
