/** Portable OAuth desktop client only. No refresh/access token, no plaintext output. */
import fs from 'node:fs';
import path from 'node:path';
import {createCipheriv,createDecipheriv,randomBytes,scryptSync} from 'node:crypto';
export const PORTABLE_NAME='google-drive.portable.enc';
const AAD=Buffer.from('MotionGraphic Studio|Google Drive desktop client|v1');
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const KDF={N:131072,r:8,p:1,maxmem:192*1024*1024};
const MAX=16384;
const key=(password,salt)=>{need(typeof password==='string'&&password.length>=16&&password.length<=1024,'Gunakan passphrase minimal 16 karakter (disarankan 6 kata acak)');return scryptSync(password,salt,32,KDF);};
export function desktopClient(doc){
 const c=doc?.installed;
 need(c&&typeof c.client_id==='string'&&/^[A-Za-z0-9_-]{1,180}\.apps\.googleusercontent\.com$/.test(c.client_id)&&typeof c.client_secret==='string'&&c.client_secret.length>0&&c.client_secret.length<=512,'Gunakan OAuth Desktop client JSON yang valid');
 return {client_id:c.client_id,client_secret:c.client_secret};
}
export function encryptClient(doc,password){
 const c=desktopClient(doc),salt=randomBytes(32),iv=randomBytes(12),k=key(password,salt),plain=Buffer.from(JSON.stringify({installed:c}));
 try{const cipher=createCipheriv('aes-256-gcm',k,iv);cipher.setAAD(AAD);const data=Buffer.concat([cipher.update(plain),cipher.final()]);return {version:1,salt:salt.toString('hex'),iv:iv.toString('hex'),tag:cipher.getAuthTag().toString('hex'),ciphertext:data.toString('hex')};}finally{k.fill(0);plain.fill(0);}
}
export function decryptClient(doc,password){
 const valid=(s,n)=>typeof s==='string'&&s.length===n&&/^[0-9a-f]+$/.test(s);
 need(doc&&doc.version===1&&Object.keys(doc).length===5&&valid(doc.salt,64)&&valid(doc.iv,24)&&valid(doc.tag,32)&&typeof doc.ciphertext==='string'&&doc.ciphertext.length>0&&doc.ciphertext.length<=MAX&&doc.ciphertext.length%2===0&&/^[0-9a-f]+$/.test(doc.ciphertext),'Format credential portable tidak valid');
 const k=key(password,Buffer.from(doc.salt,'hex'));let first,plain;
 try{const d=createDecipheriv('aes-256-gcm',k,Buffer.from(doc.iv,'hex'));d.setAAD(AAD);d.setAuthTag(Buffer.from(doc.tag,'hex'));first=d.update(Buffer.from(doc.ciphertext,'hex'));plain=Buffer.concat([first,d.final()]);return desktopClient(JSON.parse(plain.toString('utf8')));}catch{throw Error('Passphrase salah atau credential portable rusak');}finally{k.fill(0);first?.fill(0);plain?.fill(0);}
}
function readSmall(file){const st=fs.lstatSync(file);need(st.isFile()&&!st.isSymbolicLink()&&st.size<=MAX,'File credential tidak valid');try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{throw Error('Format JSON credential tidak valid');}}
export function createPortable(root,source,password){
 const realRoot=fs.realpathSync(root),f=fs.realpathSync(source),rel=path.relative(realRoot,f);
 need(path.isAbsolute(rel)||rel==='..'||rel.startsWith('..'+path.sep),'Pindahkan JSON asli ke luar Master terlebih dahulu');
 const dest=path.join(realRoot,PORTABLE_NAME);need(!fs.existsSync(dest),'Credential portable sudah ada; backup dan pindahkan file lama terlebih dahulu jika ingin mengganti');
 const doc=encryptClient(readSmall(f),password);const text=JSON.stringify(doc,null,2)+'\n';
 // Exclusive creation: never overwrite another credential. Verify round trip before writing.
 decryptClient(doc,password);fs.writeFileSync(dest,text,{flag:'wx',mode:0o600});return dest;
}
export function openPortable(root,password){return decryptClient(readSmall(path.join(root,PORTABLE_NAME)),password);}

/** Explicit rotation. Old encrypted envelope backed up outside Master; never writes plaintext. */
export function rotatePortable(root,source,password,backupRoot){
 const realRoot=fs.realpathSync(root),f=fs.realpathSync(source),relative=p=>path.relative(realRoot,p),outside=p=>{const r=relative(p);return path.isAbsolute(r)||r==='..'||r.startsWith('..'+path.sep);};
 need(outside(f),'Pindahkan JSON asli ke luar Master terlebih dahulu');
 const dest=path.join(realRoot,PORTABLE_NAME);const prior=readSmall(dest);need(prior?.version===1&&typeof prior.ciphertext==='string','Existing portable envelope invalid; inspect manually');
 fs.mkdirSync(backupRoot,{recursive:true});const realBackup=fs.realpathSync(backupRoot);need(outside(realBackup),'Backup harus di luar Master');
 const doc=encryptClient(readSmall(f),password);decryptClient(doc,password);
 const folder=path.join(realBackup,'CredentialHistory');fs.mkdirSync(folder,{recursive:true,mode:0o700});need(outside(fs.realpathSync(folder))&&!fs.lstatSync(folder).isSymbolicLink(),'Unsafe credential backup folder');
 const backup=path.join(folder,Date.now()+'-'+randomBytes(8).toString('hex')+'.enc');fs.copyFileSync(dest,backup,fs.constants.COPYFILE_EXCL);fs.chmodSync(backup,0o600);
 const tmp=dest+'.'+randomBytes(8).toString('hex')+'.tmp';try{fs.writeFileSync(tmp,JSON.stringify(doc,null,2)+'\n',{flag:'wx',mode:0o600});fs.renameSync(tmp,dest);}finally{fs.rmSync(tmp,{force:true});}return backup;
}
