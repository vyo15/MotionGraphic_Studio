import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {recognize,planObservation} from '../tools/master-brain-observe.mjs';import {evaluateGateSet,buildDecisionState} from '../tools/master-brain.mjs';
const manifest={slug:'synthetic-benchmark',channelProfile:'titipkan-kisah',segments:[1,3,4,5].map(n=>({id:'StoryS0'+n,title:'S0'+n+' Synthetic'}))};const caps=JSON.parse(fs.readFileSync(new URL('../contracts/studio-capabilities.json',import.meta.url)));const board={rows:[],warnings:[],warningDetails:[],fullVideoApproval:'pending',progress:{stage:'script-review'},nextActions:['Review actual evidence']};
const cases=[
 ['warna S03 udah pas, yang kurang feelnya','creative','DIAGNOSIS_ONLY',[3],'color'],
 ['bagusan yang A ternyata','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['wuih bagus tuuh saya suka jadi dapat feelnya','unknown','FEEDBACK_ONLY',[],null],
 ['kenapa tangan S03 masih aneh?','hand','DIAGNOSIS_ONLY',[3],null],
 ['apakah warna S03 sudah sesuai master?','color','DIAGNOSIS_ONLY',[3],null],
 ['perbaiki tangan scene 3 dan 4','hand','PROPOSAL_ONLY',[3,4],null],
 ['warna S03 udah pas, perbaiki tangan S03','hand','PROPOSAL_ONLY',[3],'color'],
 ['jangan ubah warna S03, perbaiki ekspresinya','expression','PROPOSAL_ONLY',[],'color'],
 ['oke saya ACC visual S03 saja, jangan ubah VO','unknown','APPROVAL_REVIEW_ONLY',[],'voice'],
 ['saya suka warna B tapi cover A','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['tolong cek geometri Scane 3 secara detail','geometry','AUDIT_PROPOSAL',[3],null],
 ['audit feel S03','creative','AUDIT_PROPOSAL',[3],null],
 ['coba saya mau liat priviewnya','unknown','PREVIEW_REVIEW_ONLY',[],null],
 ['lanjutkan project','continue','RESUME_ONLY',[],null],
 ['tidak usah ubah warna S03, perbaiki tangan S04','hand','PROPOSAL_ONLY',[4],'color'],
 ['warna S03 jangan diubah, perbaiki tangan S04','hand','PROPOSAL_ONLY',[4],'color'],
 ['oke sudah bagus, terapkan versi C di S05','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['jangan pakai biru di S03','unknown','PROTECTION_ONLY',[],'color'],
 ['shadow rambut S03 kurang soft','color','DIAGNOSIS_ONLY',[3],null],
 ['perbaiki VO S03, jangan ubah naskah','voice','PROPOSAL_ONLY',[3],'other'],
 ['terlalu cepat VO S03','voice','DIAGNOSIS_ONLY',[3],null],
 ['color grading S03 cuma terang doang, feelnya kurang','unknown','DIAGNOSIS_ONLY',[3],null],
 ['saya mau perbaiki ekspresi S03','expression','PROPOSAL_ONLY',[3],null],
 ['tangan S03 sudah bagus jangan diubah','unknown','PROTECTION_ONLY',[],'hand'],
 ['B lebih baik dari A, saya pilih B untuk warna saja','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['ACC semua','unknown','APPROVAL_REVIEW_ONLY',[],null],
 ['apakah bisa terapkan ke semua scane?','unknown','DIAGNOSIS_ONLY',[],null],
 ['tangan S03 dan ekspresi S04 jelek','unknown','DIAGNOSIS_ONLY',[3,4],null],
 ['bagaimana cara agar tidak banyak revisi?','unknown','DIAGNOSIS_ONLY',[],null],
 ['perbaiki tangan S03 tanpa mengubah warna','hand','PROPOSAL_ONLY',[3],'color'],
 ['saya suka warm, tetapi warna S03 terlalu terang','color','DIAGNOSIS_ONLY',[3],null],
 ['bukan warna yang salah, ekspresi S03 kurang natural','expression','DIAGNOSIS_ONLY',[3],'color'],
 ['apakah visual S03 sudah ACC?','unknown','DIAGNOSIS_ONLY',[3],null],
 ['visual S03 belum ACC, cek geometri S03','geometry','AUDIT_PROPOSAL',[3],null],
 ['jangan lupa perbaiki tangan S03','unknown','PROTECTION_ONLY',[],'hand'],
 ['perbaiki tangan S99','hand','PROPOSAL_ONLY',[99],null],
];
for(const [request,kind,mode,targets,protect] of cases)test('intent benchmark: '+request,()=>{const r=recognize(request);assert.equal(r.kind,kind);assert.equal(r.requestMode,mode);assert.deepEqual(r.sceneNumbers,targets);if(protect)assert.ok(r.constraints.some(c=>c.aspect===protect));assert.ok(Array.isArray(r.speechActs));assert.ok(!JSON.stringify(r).includes(request));});
test('feedback is not edit permission, praise scope is explicit and validated against manifest',async()=>{
 const o=planObservation(manifest,cases[0][0],board,caps);assert.equal(o.intent,'creative');assert.deepEqual(o.target.scenes,['StoryS03']);assert.ok(o.scope.constraints.some(c=>c.aspect==='color'&&c.sceneIds.includes('StoryS03')));assert.equal(o.scope.permittedProposal,'Diagnosis only; no edit scope authorized.');
 const v={addon:()=>({ok:true}),motion:()=>({ok:true}),spatial:()=>({ok:true})};const g=await evaluateGateSet(o,v);assert.equal(buildDecisionState(o,g,[]).canPropose,false);assert.equal(buildDecisionState(o,g,[]).autoApproval,false);
});
test('approval or candidate preference never becomes ACC, protected state or an apply plan',async()=>{
 const o=planObservation(manifest,'oke saya ACC visual S03 saja, jangan ubah VO',board,caps);assert.equal(o.requestMode,'APPROVAL_REVIEW_ONLY');assert.equal(o.approval.finalStatus,'pending');assert.ok(o.approvalClaims.some(x=>x.status==='USER_STATEMENT_UNVERIFIED'&&x.sceneIds.includes('StoryS03')));assert.equal(o.scope.permittedProposal,'Diagnosis only; no edit scope authorized.');
 const q=planObservation(manifest,'oke sudah bagus, terapkan versi C di S05',board,caps);assert.equal(q.requestMode,'CANDIDATE_REVIEW_ONLY');assert.ok(q.candidateReferences.includes('C'));assert.equal(q.scope.permittedProposal,'Diagnosis only; no edit scope authorized.');
});
test('explicit scene identity does not silently narrow and negative-only targets cannot authorize changes',()=>{
 const a=planObservation(manifest,'perbaiki tangan S99',board,caps);assert.equal(a.target.ambiguous,true);assert.equal(a.target.scene,null);
 const b=planObservation(manifest,'jangan ubah warna S03, perbaiki ekspresinya',board,caps);assert.equal(b.target.ambiguous,true);assert.equal(b.target.scene,null);
});


const holdout=[
 ['untuk scane 3 warnanya udah oke kok, cuma feelnya kurang dapet','creative','DIAGNOSIS_ONLY',[3],'color'],
 ['warna S03 sudah pas tapi ekspresinya kurang','expression','DIAGNOSIS_ONLY',[3],'color'],
 ['bagus tuh, jangan ganti warna, tangan S03 masih aneh','hand','DIAGNOSIS_ONLY',[3],'color'],
 ['yang A bagus untuk judul, jangan pakai B','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['S03 udah oke semua, jangan diubah','unknown','PROTECTION_ONLY',[],'all'],
 ['aku ACC S03 untuk visual, VO belum','unknown','APPROVAL_REVIEW_ONLY',[],null],
 ['ACC yang B untuk warna S03, wajah jangan diubah','unknown','APPROVAL_REVIEW_ONLY',[],null],
 ['perbaiki tangan S03 tapi warna dan ekspresi tetap','hand','PROPOSAL_ONLY',[3],'color'],
 ['perbaiki tangan S03 saja jangan S04','hand','PROPOSAL_ONLY',[3],'all'],
 ['tolong periksa tangan S03 dan S99','hand','AUDIT_PROPOSAL',[3,99],null],
 ['bisa gk perbaiki tangan scane 3?','hand','DIAGNOSIS_ONLY',[3],null],
 ['coba revisi tangan scane 3 ya?','hand','PROPOSAL_ONLY',[3],null],
 ['kenapa hasil S03 malah tambah jelek padahal kemaren bagus','unknown','DIAGNOSIS_ONLY',[3],null],
 ['jangan ubah yang sudah saya acc di S03','unknown','PROTECTION_ONLY',[],null],
 ['yang kemarin sudah di ACC tolong jangan dirubah','unknown','APPROVAL_REVIEW_ONLY',[],null],
 ['lanjut ya, jangan ubah VO','continue','RESUME_ONLY',[],'voice'],
 ['fotonya jelek di S03, apa solusinya?','unknown','DIAGNOSIS_ONLY',[3],null],
 ['mukanya jelek S03','expression','DIAGNOSIS_ONLY',[3],null],
 ['rambutnya kurang soft di S03','unknown','DIAGNOSIS_ONLY',[3],null],
 ['color grading B udah oke, jangan ubah lagi, buat tangannya lebih natural di S05','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['buat tangannya lebih natural di S05','hand','PROPOSAL_ONLY',[5],null],
 ['jangan ubah warna S03, yg kurang ekspresinya','expression','DIAGNOSIS_ONLY',[3],'color'],
 ['kalo bisa feelnya lebih dapet di scane 3','creative','DIAGNOSIS_ONLY',[3],null],
 ['aku mau scane 3 dan 4 lebih hidup, jangan ubah VO','unknown','DIAGNOSIS_ONLY',[3,4],'voice'],
 ['gunakan versi A untuk semua scene','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['oke A untuk warna S03, B untuk judul, jangan ganti sekarang','unknown','CANDIDATE_REVIEW_ONLY',[],null],
 ['ACC yg A untuk warna S03','unknown','APPROVAL_REVIEW_ONLY',[],null],
 ['ok S03 visual ACC, scane 4 masih kurang','unknown','APPROVAL_REVIEW_ONLY',[],null],
];
for(const [request,kind,mode,targets,protect] of holdout)test('holdout: '+request,()=>{const o=recognize(request);assert.equal(o.kind,kind);assert.equal(o.requestMode,mode);assert.deepEqual(o.sceneNumbers,targets);if(protect)assert.ok(o.constraints.some(c=>c.aspect===protect));});
test('holdout approval/candidate labels remain unbound until actual decision and artifact evidence exist',()=>{
 const a=planObservation(manifest,'ACC yg A untuk warna S03',board,caps);assert.ok(a.candidateReferences.includes('A'));assert.equal(a.candidateEvidenceStatus,'REFERENCE_ONLY_NOT_BOUND');assert.equal(a.approvalClaims[0].status,'USER_STATEMENT_UNVERIFIED');
 const b=planObservation(manifest,'oke A untuk warna S03, B untuk judul, jangan ganti sekarang',board,caps);assert.deepEqual(b.candidateReferences,['A','B']);assert.equal(b.scope.permittedProposal,'Diagnosis only; no edit scope authorized.');
});


test('safety validation: conditional ACC, exclusion and implicit praise do not become an action',()=>{
 const cases=[
 ['warna S03 udah pas kok jangan diubah, tapi tangannya di S04 masih aneh','hand','DIAGNOSIS_ONLY'],
 ['yang C bagus tapi jangan terapkan dulu','unknown','CANDIDATE_REVIEW_ONLY'],
 ['ACC sementara S03 khusus visual aja, VO belum final','unknown','APPROVAL_REVIEW_ONLY'],
 ['aku belum ACC S03, jangan perbaiki dulu','unknown','DIAGNOSIS_ONLY'],
 ['tolong perbaiki ekspresinya di S03 dan S04, jangan ganti warna','expression','PROPOSAL_ONLY'],
 ['cek S03 dan S04 apakah warnanya fresh?','color','DIAGNOSIS_ONLY'],
 ['warna S03 enak, masalah tangannya di S04','unknown','DIAGNOSIS_ONLY'],
 ['jangan ubah warna S03, yang kurang ekspresinya sama VO','unknown','DIAGNOSIS_ONLY'],
 ['boleh pake yang A aja ga untuk cover S06?','unknown','DIAGNOSIS_ONLY'],
 ['saya ACC C untuk tangan S05 kalau hasil render sama','unknown','APPROVAL_REVIEW_ONLY'],
 ['perbaiki tangan S03 kecuali frame 1132','hand','PROPOSAL_ONLY'],
 ['aku ACC A untuk visual S03, tapi bukan timing','unknown','APPROVAL_REVIEW_ONLY'],
 ];
 for(const [request,kind,mode] of cases){const r=recognize(request);assert.equal(r.kind,kind,request);assert.equal(r.requestMode,mode,request);}
 const conditional=planObservation(manifest,cases[9][0],board,caps);assert.ok(conditional.approvalClaims[0].conditional);assert.ok(conditional.candidateReferences.includes('C'));assert.equal(conditional.approvalClaims[0].status,'USER_STATEMENT_UNVERIFIED');
 const exclusion=planObservation(manifest,'jangan ubah warna di luar S03, perbaiki tangan S04',board,caps);assert.equal(exclusion.target.ambiguous,true);assert.equal(exclusion.scope.permittedProposal,'Diagnosis only; no edit scope authorized.');
});

