import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderVisualProps} from '../tools/render-profiles.mjs';
import {cinematicLayerSource} from '../tools/caption-contract.mjs';
test('Story estimates cannot enter delivery profiles or replace actual narration',()=>{
 const props={conceptPreview:false,showFinalCaptions:false,showVoiceOver:false,showSubtitles:false};
 const pick=(key,extra={})=>renderVisualProps({...props,...extra},'compact-balanced-v1',key);
 assert.equal(pick('preview').conceptPreview,true);
 for(const key of ['high','social','caption-review','capcut'])assert.equal(pick(key,{conceptPreview:true}).conceptPreview,false);
 for(const field of ['showFinalCaptions','showVoiceOver','showSubtitles'])assert.equal(pick('preview',{[field]:true}).conceptPreview,false);
 assert.equal('conceptPreview' in renderVisualProps({},undefined,'preview'),false);
});
test('New phrase layers and review player have no shadow',()=>{
 assert.match(cinematicLayerSource(),/textShadow:'none'/);
 const html=fs.readFileSync(new URL('../templates/caption-review/player.html',import.meta.url),'utf8');
 assert.match(html,/\.portrait #caption\.phrase\s*\{[^}]*text-shadow:none/);
});
import {matchesPhraseLayer} from '../tools/caption-contract.mjs';
import ts from 'typescript';
import {beatAtFrame,captionMode} from '../tools/caption-policy.mjs';
test('Only exact legacy and current phrase layers are recognized',()=>{
 const old=cinematicLayerSource().replace("textShadow:'none'","textShadow:'0 2px 5px rgba(32,32,32,0.68)'");
 assert.ok(matchesPhraseLayer(old)&&matchesPhraseLayer(cinematicLayerSource()));
 assert.ok(!matchesPhraseLayer(old+' '));
});
test('Provisional pages, segment offsets and exclusions',()=>{
 const source=fs.readFileSync(new URL('../templates/caption-review/ProvisionalPhrase.tsx',import.meta.url),'utf8');
 const js=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
 let frame=0;
 const modules={
  react:{createElement:(_,props)=>props},
  remotion:{useCurrentFrame:()=>frame,useRemotionEnvironment:()=>({isStudio:false,isRendering:true})},
  '../config/narration.json':JSON.parse(fs.readFileSync(new URL('../templates/addon-starter/src/config/narration.json',import.meta.url))),
  '../config/caption-policy.mjs':{beatAtFrame,captionMode}
 };
 const api={};
 new Function('exports','require',js)(api,name=>modules[name]);
 const at=(f,offset=0,props={})=>{frame=f;return api.ProvisionalPhrase({conceptPreview:true,offset,...props})};
 for(let f=90;f<360;f++)assert.deepEqual(at(f),at(f-90,90));
 assert.ok(at(90));assert.equal(at(89),null);assert.equal(at(450),null);
 for(const key of ['showVoiceOver','showSubtitles','showFinalCaptions'])assert.equal(at(90,0,{[key]:true}),null);
 const page=f=>api.phraseAt('Aku pulang hari ini',f,10,s=>s.length*125).text;
 assert.equal(page(0),'Aku\npulang');assert.equal(page(9),'hari\nini');
 assert.throws(()=>api.phraseAt('panjang',0,10,()=>801));
});
