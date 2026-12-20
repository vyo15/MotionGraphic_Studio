import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

// Only the operator's workflow. Never write approval fields or a render receipt.
function readStatus(dir,video){
 const file=path.join(dir,'OPERATOR-STATUS.json');
 const stat=fs.lstatSync(file,{throwIfNoEntry:false});
 if(!stat)return {file};
 if(!stat.isFile()||stat.isSymbolicLink())throw Error('Status file tidak aman');
 const data=JSON.parse(fs.readFileSync(file,'utf8'));
 if(data.schemaVersion!==1||data.id!==video.id||data.slug!==video.slug||
    !['SELESAI','UPLOAD','BUKA'].includes(data.action))throw Error('Status operator tidak sesuai project');
 return {file,data};
}
export function operatorLabel(dir,video){
 const action=readStatus(dir,video).data?.action;
 return action==='UPLOAD'?'SELESAI · SUDAH UPLOAD':action==='SELESAI'?'SELESAI':'';
}
export function recordOperatorStatus(dir,video,action){
 const manifest=JSON.parse(fs.readFileSync(path.join(dir,'motiongraphic-video.json'),'utf8'));
 if(!['SELESAI','UPLOAD','BUKA'].includes(action)||manifest.slug!==video.slug||manifest.id!==video.id)
  throw Error('Project atau status berubah');
 const {file,data}=readStatus(dir,video);
 if(data?.action===action||(!data&&action==='BUKA'))return;
 const recordedAt=new Date().toISOString();
 const next={schemaVersion:1,id:video.id,slug:video.slug,action,recordedAt,
  history:[...(data?.history??[]),{action,recordedAt}]};
 const tmp=file+'.'+randomUUID()+'.tmp';
 fs.writeFileSync(tmp,JSON.stringify(next,null,2)+'\n',{flag:'wx'});
 try{fs.renameSync(tmp,file);}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
}
