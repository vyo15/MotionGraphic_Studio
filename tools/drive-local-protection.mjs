/** OS-bound local protection for OAuth/session data. Never part of portable envelope. */
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const fail=()=>{throw Error('Windows DPAPI unavailable or data cannot be decrypted; reconnect on this device. No plaintext fallback.');};
function dpapi(mode,input){
 const action=mode==='protect'?'Protect':'Unprotect';
 const script=`$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim()); $v=[Security.Cryptography.ProtectedData]::${action}($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Convert]::ToBase64String($v))`;
 const exe=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
 const res=spawnSync(exe,['-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(script,'utf16le').toString('base64')],{input,encoding:'utf8',windowsHide:true,timeout:30000,maxBuffer:1024*1024});
 const value=res.stdout?.trim();if(res.status!==0||res.error||!value||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))fail();return value;
}
export function sealLocal(doc,{platform=process.platform,protect=dpapi}={}){
 if(platform!=='win32')return doc;
 return {localProtection:'dpapi-current-user-v1',payload:protect('protect',Buffer.from(JSON.stringify(doc),'utf8').toString('base64'))};
}
export function unsealLocal(doc,{platform=process.platform,protect=dpapi}={}){
 if(!doc||!Object.hasOwn(doc,'localProtection'))return doc;
 if(platform!=='win32'||doc.localProtection!=='dpapi-current-user-v1'||typeof doc.payload!=='string'||!doc.payload||Object.keys(doc).length!==2)fail();
 try{return JSON.parse(Buffer.from(protect('unprotect',doc.payload),'base64').toString('utf8'));}catch{fail();}
}
