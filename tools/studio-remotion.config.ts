// Explicit dev-only native configuration. No effect on render or project props.
import {Config} from '@remotion/cli/config';
import path from 'node:path';
import fs from 'node:fs';
import {studioBuildPlugin,studioSourceModule} from './studio-source-integrity.mjs';
const session=process.env.MG_STUDIO_SESSION;
if(!session)throw Error('Studio revision config must be launched through npm run dev');
const root=fs.realpathSync(process.cwd());
Config.overrideWebpackConfig(config=>({...config,
 module:{...config.module,rules:[...(config.module?.rules??[]),{enforce:'pre',include:(file:string)=>studioSourceModule(root,file),use:[path.join(root,'tools','studio-source-digest-loader.cjs')]}]},
 plugins:[...(config.plugins??[]),studioBuildPlugin(root,session,{disableCache:process.env.MG_STUDIO_CACHE_BYPASS==='1'})]}));
