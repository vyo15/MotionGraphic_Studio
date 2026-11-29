#!/usr/bin/env node
import {inspectCaptionProject} from './caption-contract.mjs';
const [dir,flag]=process.argv.slice(2);if(!dir||flag&&flag!=='--final'){console.error('npm run qa:captions -- projects/<slug> [--final]');process.exitCode=2;}else{const result=inspectCaptionProject(dir,{final:flag==='--final'});console.log(JSON.stringify(result,null,2));process.exitCode=result.ok?0:1;}
