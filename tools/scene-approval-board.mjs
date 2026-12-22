#!/usr/bin/env node
/**
 * Scene VO & ACC Board: derived, read-only view of the *actual* master sources.
 * Single sources: manifest for scene timing, narration.json for exact VO,
 * PRODUCTION-STATE.json for approvals. Never infer ACC from a video's appearance.
 * `--write` updates ONLY production/SCENE-VO-ACC-BOARD.md, not source/approval.
 */
import {enterWorkspace} from './production-lock.mjs';
import { projectFolders, projectDirectory } from './project-paths.mjs';
import fs from 'node:fs';
import {inspectCaptionProject} from './caption-contract.mjs';
import {soundApprovalRows} from './sfx-audition-policy.mjs';
import {resolveStateRows,resolveSceneId} from './approval-identity.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BOARD = 'SCENE-VO-ACC-BOARD.md';
const safeSlug = s => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const readJSON = file => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
const label = v => String(v ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
const fmtTime = (frame, fps) => `${(frame / fps).toFixed(2)}s`;
const normalized = v => String(v ?? '').toLowerCase();
// Legacy review labels are whole technical identifiers, never substrings of story titles.
const legacyBridge = s => /^(?:bridge|pengantar)(?:\s*(?:s?\d{1,2})\s*(?:to|ke|->|→|[-_])\s*(?:s?\d{1,2})|\s+antar[- ]scene)?$/iu.test(String(s??'').trim()) ||
  /^(?:pengantar\s*\/\s*bridge)\s+antar[- ]scene$/iu.test(String(s??'').trim());
const bridgeKey=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,'').replace(/(?:→|->|ke)/g,'to');
export function warningNextActions(details){
 const codes=new Set(details.map(w=>w?.code));
 const actions=[];
 if(codes.has('TIMING_CONFLICT'))actions.push('Rekonsiliasi konflik source/timing terlebih dahulu.');
 if(codes.has('SOURCE_MISSING')||codes.has('SOURCE_CONFLICT'))actions.push('Periksa kelengkapan dan identitas sumber; jangan mengubah approval otomatis.');
 if(codes.has('APPROVAL_PENDING'))actions.push('Pertahankan visual DIPILIH; minta ACC eksplisit sebelum mengunci.');
 if(codes.has('VO_UNVERIFIED'))actions.push('Periksa cakupan beat VO dan bukti rekaman; jangan rekam ulang VO ACC.');
 if(codes.has('SOUND_UNVERIFIED'))actions.push('Diagnosis data sound cue/approval sebelum mengandalkan hasilnya.');
 const known=new Set(['TIMING_CONFLICT','SOURCE_MISSING','SOURCE_CONFLICT','APPROVAL_PENDING','VO_UNVERIFIED','SOUND_UNVERIFIED']);
 if([...codes].some(code=>!known.has(code)))actions.push('Diagnosis warning yang belum dikenali; jangan menebak penyebab timing.');
 return actions;
}
function bridgeAssignments(m,segments,beats,warn){
 const grouped=new Map(segments.map(s=>[s.id,[]]));
 for(const beat of beats){
  const explicit=beat?.type==='bridge';
  if(beat?.type==='scene')continue;
  // A matching story title or scene ID is a normal scene even if spelled like a technical label.
  const matchesScene=segments.some(s=>normalized(s.id)===normalized(beat?.scene)||normalized(s.title)===normalized(beat?.scene));
  if(!explicit&&(matchesScene||!legacyBridge(beat?.scene)))continue;
  const fits=segments.filter(s=>Number.isInteger(beat.startFrame)&&Number.isInteger(beat.endFrame)&&beat.startFrame>=s.start&&beat.endFrame<=s.end&&beat.endFrame>beat.startFrame);
  const parent=explicit?(resolveSceneId(m,beat.parentSceneId)??segments.find(s=>s.id===beat.parentSceneId)?.id):fits[0]?.id;
  if(explicit&&!parent){warn('SOURCE_CONFLICT','Bridge eksplisit tanpa parentSceneId manifest yang valid; review slot tidak dipecah.');continue;}
  if(fits.length!==1||fits[0].id!==parent){warn('TIMING_CONFLICT','Bridge tidak berada dalam rentang scene induk yang tunggal; review slot tidak dipecah.');continue;}
  grouped.get(parent).push({beat,explicit});
 }
 for(const [id,group] of grouped){
  group.sort((a,b)=>a.beat.startFrame-b.beat.startFrame);
  if(group.some((x,i)=>i>0&&x.beat.startFrame<group[i-1].beat.endFrame)){
   warn('TIMING_CONFLICT','Bridge overlap pada '+id+'; review slot tidak dipecah.');grouped.set(id,[]);
  }
 }
 return grouped;
}
import {isSilentNarration as isSilent} from './narration-silence.mjs';
const safeMarkdown = text => String(text).replace(/\\/g,'\\\\').replace(/\*/g,'\\*').replace(/`/g,'\\`').replace(/\[/g,'\\[').replace(/\]/g,'\\]').replace(/\r?\n/g,' ').trim();

function visualStatus(raw) {
  const s = normalized(raw);
  if (/^(?:locked|terkunci|approved-locked|visual-locked|visual-approved-locked)$/.test(s)) return 'ACC / LOCKED';
  if (/^(?:approved|visual-approved|acc|disetujui)$/.test(s)) return 'ACC VISUAL (belum otomatis LOCKED)';
  if (/selected|dipilih/.test(s)) return 'DIPILIH / BELUM LOCKED';
  if (/review|revisi/.test(s)) return 'REVIEW';
  return 'BELUM ACC';
}
function voTextStatus(state, sceneNumber, row) {
  const perScene = String(row?.scriptApproval ?? row?.voTextApproval ?? '').toLowerCase();
  if (perScene) {
    if (/^(?:approved|acc|locked|vo-approved|approved-locked)$/.test(perScene)) return 'ACC TEKS';
    if (/draft|pending|review/.test(perScene)) return 'DRAFT / REVIEW';
  }
  const global = normalized(state?.scriptApproval);
  const scoped = global.match(/scenes?[-_ ]0?(\d+)[-_ ]0?(\d+)[-_ ]vo[-_ ]approved/);
  if (scoped) return sceneNumber >= +scoped[1] && sceneNumber <= +scoped[2] ? 'ACC TEKS (scope global)' : 'BELUM TERBUKTI ACC';
  if (/^(?:approved|locked|acc|vo-approved-all)$/.test(global)) return 'ACC TEKS (global)';
  return 'DRAFT / BELUM TERBUKTI ACC';
}
function recordingStatus(state, row, silent, hasBeat) {
  if (!hasBeat) return 'BELUM TERBUKTI (beat tidak tersedia)';
  if (silent) return 'N/A — TANPA VO';
  // Explicit legacy row status is displayed as a source claim, never promoted to ACC.
  const perScene = normalized(row?.recordingSync);
  if (perScene === 'recorded_not_sync_verified') return 'REKAMAN ADA (state); SYNC BELUM TERVERIFIKASI';
  if (perScene === 'recorded_synced') return 'REKAMAN/SYNC: klaim state; bukti review terpisah';
  if (perScene && !['not_recorded','pending','draft'].includes(perScene)) return `STATUS SCENE: ${label(row.recordingSync)}; PERIKSA BUKTI`;
  if (perScene) return 'VO GUIDE / BELUM DIREKAM (state)';
  const s = normalized(state?.voiceOverStatus);
  if (!s) return 'BELUM TERBUKTI (status rekaman tidak tersedia)';
  if (/^(?:not[-_ ]?recorded|unrecorded|belum[-_ ]?direkam|draft|guide)$/.test(s)) return 'VO GUIDE / BELUM DIREKAM';
  if (/^(?:recorded|rekaman-ada|recorded-synced|recorded-not-synced)$/.test(s)) return 'REKAMAN ADA; SYNC BELUM TERBUKTI';
  return `STATUS SUMBER LEGACY: ${label(state.voiceOverStatus)}; PERIKSA ACC REKAMAN DAN SYNC TERPISAH`;
}
function finalStatus(state) {
  const s = normalized(state?.fullVideoApproval);
  if (/^(?:final-approved|final-acc|published)$/.test(s)) return 'FINAL ACC (klaim status sumber)';
  return 'BELUM FINAL ACC';
}
function readBridgeLocks(projectDir) {
  const file=path.join(projectDir,'production','ALL-SCENES-ACC-20261121.json');
  const obj=readJSON(file);
  return Object.entries(obj?.scenes??{}).filter(([name])=>legacyBridge(name)).map(([name,row])=>({name,status:row?.status,source:'production/ALL-SCENES-ACC-20261121.json'}));
}
function bridgeLockFor(slot,locks,bridgeCount){
  if(!slot.bridge)return null;
  const matched=locks.filter(l=>bridgeKey(l.name)===bridgeKey(slot.id));
  if(matched.length===1)return matched[0];
  // Legacy generic lock is usable only where there is exactly one legacy bridge.
  return !slot.explicitBridge && bridgeCount===1 && locks.length===1 && /^(?:bridge|pengantar)(?:\s+antar[- ]scene)?$/i.test(locks[0].name)?locks[0]:null;
}
function analyze(projectDir) {
  const m = readJSON(path.join(projectDir, 'motiongraphic-video.json'));
  if (!m) throw Error('Manifest project tidak ditemukan: '+projectDir);
  if (!Number.isInteger(m.durationInFrames) || !Number.isInteger(m.fps) || m.fps<=0) throw Error('Manifest timing tidak valid: '+m.slug);
  const narration = readJSON(path.join(projectDir,'src/config/narration.json'));
  const state = readJSON(path.join(projectDir,'PRODUCTION-STATE.json'));
  const warnings = [],warningDetails=[];
  const warn=(code,message)=>{warnings.push(message);warningDetails.push({code,message});};
  if (!narration || !Array.isArray(narration.beats)) warn('SOURCE_MISSING','narration.json tidak tersedia/invalid; teks VO tidak dapat dipastikan.');
  if (!state || !Array.isArray(state.scenes)) warn('SOURCE_MISSING','PRODUCTION-STATE.json tidak tersedia/invalid; status ACC tidak bisa dipastikan.');
  const segments = (m.segments?.length ? m.segments.map((s,i)=>({id:s.id,title:s.title,start:s.startFrame,end:s.startFrame+s.durationInFrames,number:i+1})) : [{id:m.id,title:m.title,start:0,end:m.durationInFrames,number:1}]);
  const beats = Array.isArray(narration?.beats) ? narration.beats : [];
  const slots = [],bridgeByParent=bridgeAssignments(m,segments,beats,warn);
  for (const segment of segments) {
    // Only a specifically labeled transition beat creates an extra review row.
    // S02 in Easy2Boot includes Bridge 02→03 in its manifest; never edit manifest to split it.
    const bridgeBeats=bridgeByParent.get(segment.id)??[];
    let cursor=segment.start;
    for (const {beat:b,explicit} of bridgeBeats) {
      if (b.startFrame>cursor) slots.push({...segment,start:cursor,end:b.startFrame});
      slots.push({id:String(b.scene),title:'Pengantar / Bridge antar-scene',start:b.startFrame,end:b.endFrame,number:null,parentId:segment.id,bridge:true,...(explicit?{explicitBridge:true}:{})});
      cursor=b.endFrame;
    }
    if(cursor<segment.end)slots.push({...segment,start:cursor,end:segment.end});
  }
  const resolved=resolveStateRows(m,state?.scenes ?? []);
  resolved.warnings.forEach((message,i)=>warn(resolved.warningDetails?.[i]?.code??'UNKNOWN_WARNING',message));
  const stateRows=resolved.map;
  const bridgeLocks=readBridgeLocks(projectDir),bridgeCount=slots.filter(s=>s.bridge).length;
  const rows=slots.map((slot,index)=>{
    const overlap = beats.filter(b=>b.startFrame<slot.end && b.endFrame>slot.start);
    const matched = stateRows.get(slot.id);
    const parent = slot.bridge ? stateRows.get(slot.parentId) : null;
    const bridgeLock=bridgeLockFor(slot,bridgeLocks,bridgeCount);
    const rawVisual = slot.bridge ? (bridgeLock?.status ?? parent?.status ?? '') : (matched?.visualApproval ?? matched?.status ?? '');
    const exactVo = overlap.filter(b=>!isSilent(b.text)).map(b=>String(b.text).trim()).join(' ');
    const silent = overlap.length>0 && !exactVo;
    if(!overlap.length) warn('VO_UNVERIFIED',`Scene ${slot.id}: tidak ada beat VO pada frame ${slot.start}–${slot.end}.`);
    if(overlap.some(b=>b.startFrame<slot.start || b.endFrame>slot.end)) warn('TIMING_CONFLICT',`Scene ${slot.id}: ada beat VO lintas batas slot; audit timing diperlukan.`);
    return {
      ...slot,index:index+1,vo:exactVo,silent,beats:overlap.length,
      voText: !overlap.length?'BELUM TERBUKTI (beat tidak tersedia)':silent?'TANPA VO (visual saja)':voTextStatus(state,slot.number,matched),
      visual:visualStatus(rawVisual),visualRaw:rawVisual||'tidak ada status',
      recording:recordingStatus(state,matched,silent,overlap.length>0),final:finalStatus(state),
      notes:String((matched??parent)?.notes??''),
      approvalSource:slot.bridge&&bridgeLock?bridgeLock.source:'PRODUCTION-STATE.json'
    };
  });
  const coverage=beats.length ? beats.at(-1).endFrame : 0;
  if(coverage!==m.durationInFrames)warn('TIMING_CONFLICT',`VO beats menutup ${coverage} frame; manifest ${m.durationInFrames} frame.`);
  if (rows.some(s=>s.visual.includes('DIPILIH'))) warn('APPROVAL_PENDING','Status "visual-selected" tidak setara ACC/LOCKED; butuh keputusan eksplisit sebelum dikunci.');
  // An absent approval map is not approval. Show canonical cues as unapproved without mutating state.
  const cueFile=path.join(projectDir,'production','sound-cues.json');
  let soundRows=null;
  try { soundRows=soundApprovalRows(projectDir,state)??(fs.existsSync(cueFile)?soundApprovalRows(projectDir,{soundApprovals:{}}):null); }
  catch(e) { warn('SOUND_UNVERIFIED','Sound cue/approval data tidak dapat dibaca; review sumber: '+e.message); }
  const captionStatus=inspectCaptionProject(projectDir).status;
  const progress={
    reviewRows:rows.length, visualApproved:rows.filter(r=>r.visual.startsWith('ACC ')).length,
    voiced:rows.filter(r=>!r.silent&&r.beats>0).length, silent:rows.filter(r=>r.silent&&r.beats>0).length,
    missingBeats:rows.filter(r=>!r.beats).length,
    soundTotal:soundRows?.length??null,soundApproved:soundRows?.filter(c=>c.status==='ACC SOUND').length??null,
    captionStatus, stage:m.productionStage??'LEGACY',
  };
  // These are review suggestions, not a second state machine or a final QA result.
  const nextActions=warningNextActions(warningDetails);
  if(progress.visualApproved<progress.reviewRows)nextActions.push('Review visual/motion yang belum ACC (tahap 04).');
  if(progress.voiced)nextActions.push('Periksa bukti recording ACC dan sync aktual terpisah; jangan rekam ulang VO ACC (tahap 04–05).');
  if(captionStatus!=='ACC')nextActions.push('Periksa jalur dan receipt caption sesuai scope; legacy bukan izin migrasi otomatis (tahap 05–06).');
  if(progress.soundTotal===null||progress.soundApproved<progress.soundTotal)nextActions.push('Periksa cue/omit, Sound ACC dan mix sesuai scope (tahap 04–06).');
  nextActions.push('Baca QA-REPORT current dan jalankan gate yang relevan; native, listening, GUI dan FINAL ACC tidak disimpulkan oleh board (tahap 06–07).');
  return {slug:m.slug,id:m.id,title:m.title,fps:m.fps,durationInFrames:m.durationInFrames,rows,warnings,warningDetails,captionStatus,progress,nextActions,stateNotes:String(state?.notes??''),...(soundRows!==null?{soundRows}:{}),narrationStatus:narration?.status ?? 'tidak tersedia',scriptApproval:state?.scriptApproval??'tidak tersedia',storyboardApproval:state?.storyboardApproval??'tidak tersedia',fullVideoApproval:state?.fullVideoApproval??'tidak tersedia',voiceOverStatus:state?.voiceOverStatus??'tidak tersedia'};
}

function markdown(board) {
  const {rows,fps}=board;
  const totals={locked:rows.filter(r=>r.visual==='ACC / LOCKED').length,approved:rows.filter(r=>r.visual.startsWith('ACC ')).length,selected:rows.filter(r=>r.visual.startsWith('DIPILIH')).length};
  const out=[
    `# SCENE VO & ACC BOARD — ${safeMarkdown(board.title)}`,
    '',
    '> **AUTO-GENERATED / READ-ONLY VIEW.** Jangan edit file ini sebagai sumber keputusan. Edit sumber yang benar melalui patch terbatas setelah pengguna memberi ACC, kemudian jalankan `npm run sync`. Dokumen ini tidak membuktikan MP4 telah dirender atau edit GUI Save/reload telah diuji.',
    '',
    `- **Project:** \`${board.slug}\` · ${fps} FPS · ${board.durationInFrames} frame (${fmtTime(board.durationInFrames,fps)})`,
    `- **Visual:** ${totals.locked}/${rows.length} LOCKED · ${totals.approved}/${rows.length} ACC/LOCKED · ${totals.selected} hanya DIPILIH`,
    `- **VO narration status:** ${safeMarkdown(board.narrationStatus)}; **Script approval (state):** ${safeMarkdown(board.scriptApproval)}`,
    `- **Storyboard approval (state):** ${safeMarkdown(board.storyboardApproval)}`,
    `- **Rekaman (status sumber):** ${safeMarkdown(board.voiceOverStatus)} · **Final (status sumber):** ${safeMarkdown(board.fullVideoApproval)}`,
    ...(board.stateNotes?[`- **Catatan global state (kutipan sumber, bukan ACC baru):** ${safeMarkdown(board.stateNotes)}`]:[]),
    '',
    '## PRODUCTION PROGRESS — VIEW TURUNAN, BUKAN QA/ACC BARU', '',
    `- Stage manifest: ${label(board.progress.stage)}; visual ACC/LOCKED: ${board.progress.visualApproved}/${board.progress.reviewRows} baris review (termasuk bridge bila ada).`,
    `- Baris VO: ${board.progress.voiced}; silent: ${board.progress.silent}; beat tidak tersedia: ${board.progress.missingBeats}.`,
    `- Caption contract: ${label(board.progress.captionStatus)}; Sound ACC: ${board.progress.soundTotal===null?'BELUM TERBUKTI':`${board.progress.soundApproved}/${board.progress.soundTotal} cue`}. Mix dan QA aktual terpisah.`,
    '- Klaim status rekaman legacy dan keputusan bebas di state/decisionLog harus direkonsiliasi dengan bukti aktual; jangan otomatis mengubah ACC.',
    ...board.nextActions.map(a=>`- Next action: ${a}`), '',
    '## RINGKASAN SEMUA SCENE — WAJIB TAMPIL SEBELUM DETAIL REVISI',
    '',
    '| Scene | Rentang | VO teks | Visual/ACC | Rekaman | Final |',
    '|---|---|---|---|---|---|',
    ...rows.map(r=>`| ${label(r.id)}${r.bridge?' (BRIDGE)':''} | ${fmtTime(r.start,fps)}–${fmtTime(r.end,fps)} | ${label(r.voText)} | ${label(r.visual)} | ${label(r.recording)} | ${label(r.final)} |`),
    '',
    '## VO LENGKAP PER SCENE DAN CATATAN ACC',
  ];
  for(const r of rows) {
    out.push('',`### ${safeMarkdown(r.id)} — ${safeMarkdown(r.title)}`,'',
      `- **Waktu:** ${fmtTime(r.start,fps)}–${fmtTime(r.end,fps)} (${r.end-r.start} frame)` ,
      `- **VO teks:** ${r.voText} · **Visual:** ${r.visual} (sumber: ${r.approvalSource})`,
      `- **Rekaman/sync:** ${r.recording} · **Final:** ${r.final}`,
      '',!r.beats?'**VO:** *(BELUM TERBUKTI — beat tidak tersedia)*':r.silent?'**VO:** *(TANPA VO / COVER / VISUAL HOLD)*':`**VO asli:** “${safeMarkdown(r.vo)}”`);
    if(r.notes)out.push('',`**Catatan dari state:** ${safeMarkdown(r.notes)}`);
    if(r.bridge)out.push('',`**Perhatian:** beat BRIDGE berada di dalam segmen manifest \`${r.parentId}\`. Ini hanya baris review; tidak mengubah registrasi dan source scene ACC.`);
  }
  if(board.soundRows){out.push('','## SOUND ACC (terpisah dari visual, VO dan final)','','| Scene | Cue | Aksi | Sound ACC |','|---|---|---|---|',...board.soundRows.map(c=>`| ${label(c.scene)} | ${label(c.id)} | ${label(c.action)} | ${label(c.status)} |`),'','Status dihitung dari PRODUCTION-STATE soundApprovals + fingerprint cue/aset aktual; perubahan cue membuat ACC stale.');}
  if(board.captionStatus)out.push('','## FINAL CAPTION / TRANSCRIPT ACC','',`- Status: ${label(board.captionStatus)} (terpisah dari FINAL ACC; receipt terikat checksum source dan rekaman).`);
  out.push('','## PEMERIKSAAN DAN KONFLIK SUMBER','',...(board.warnings.length?board.warnings.map((w,i)=>`- PERIKSA [${board.warningDetails?.[i]?.code??'UNKNOWN_WARNING'}]: ${safeMarkdown(w)}`):['- Tidak ditemukan konflik dasar timing atau ketersediaan data.']),
    '', '## ATURAN SAAT DISKUSI DI CHATGPT', '',
    '1. Tampilkan **seluruh VO asli + status** semua scene dahulu, lalu detail scene yang sedang dibahas. Jangan ringkas VO menjadi parafrasa.',
    '2. Status **VO TEKS**, **VISUAL**, **REKAMAN/SYNC**, dan **FINAL** harus terpisah. Visual ACC tidak berarti VO final.',
    '3. Perubahan ACC hanya setelah persetujuan pengguna: catat di `PRODUCTION-STATE.json` + `decisionLog`; jangan edit hasil generated board untuk mengunci keputusan.',
    '4. Jika file metadata tertinggal dari source/preview, laporkan perbedaan. Scene ACC lain tidak boleh ditulis ulang.',
    '5. Untuk preview gerakan, kirim video yang benar-benar bergerak; foto/contact sheet hanya pendukung.',
    '', '**Sumber:** `motiongraphic-video.json`, `src/config/narration.json`, `PRODUCTION-STATE.json`; untuk Bridge yang punya catatan ACC eksplisit juga `production/ALL-SCENES-ACC-20261121.json`.',
    '');
  return out.join('\n');
}
function writeBoard(projectDir,body) {
  const dir=path.join(projectDir,'production');
  if(fs.existsSync(dir)&&fs.lstatSync(dir).isSymbolicLink())throw Error('Folder production symlink ditolak: '+dir);
  fs.mkdirSync(dir,{recursive:true});
  const file=path.join(dir,BOARD);
  if(fs.existsSync(file)&&fs.readFileSync(file,'utf8')===body)return false;
  // Do not follow symbolic links: especially important on Windows / shared workspaces.
  if(fs.existsSync(file)&&fs.lstatSync(file).isSymbolicLink())throw Error('Board symlink ditolak: '+file);
  fs.writeFileSync(file,body,'utf8');return true;
}
export {analyze,markdown,writeBoard,BOARD};

function main() {
 const args=process.argv.slice(2);if(args.includes('--write'))enterWorkspace(ROOT);const valid=new Set(['--all','--write','--check','--json','--help']);
 const unexpected=args.filter(a=>a.startsWith('--')&&!valid.has(a));if(unexpected.length)throw Error('Flag tidak dikenali: '+unexpected.join(','));
 if(args.includes('--help'))return console.log('Pakai: node tools/scene-approval-board.mjs [slug|--all] [--write|--check] [--json]\nDefault: output Markdown ke terminal (read-only). --write: perbarui file board generated; --check: pastikan file board sudah mutakhir (read-only).');
 if(args.includes('--write')&&args.includes('--check'))throw Error('Pilih satu: --write atau --check');
 const projects=path.join(ROOT,'projects'), selected=args.find(a=>!a.startsWith('--'));
 if(selected&&!safeSlug(selected))throw Error('Slug tidak aman: '+selected);
 const slugs=selected?[selected]:projectFolders(ROOT).map(d=>d.name);
 const boards=[];let stale=0;
 for(const slug of slugs) {
  if(!safeSlug(slug))throw Error('Folder project tidak aman: '+slug);
  const dir=projectDirectory(ROOT,slug);
  if(fs.lstatSync(dir).isSymbolicLink())throw Error('Symlink project ditolak: '+slug);
  if(!fs.existsSync(path.join(dir,'motiongraphic-video.json')))throw Error('Project tidak ada: '+slug);
  const data=analyze(dir),body=markdown(data),target=path.join(dir,'production',BOARD);
  if(args.includes('--write'))console.log(`[SCENE BOARD] ${slug}: ${writeBoard(dir,body)?'updated':'unchanged'}`);
  else if(args.includes('--check')) {const ok=fs.existsSync(target)&&fs.readFileSync(target,'utf8')===body;console.log(`[SCENE BOARD] ${slug}: ${ok?'OK':'STALE / NOT FOUND'}`);if(!ok)stale++;}
  else if(args.includes('--json'))boards.push(data);
  else console.log(body);
 }
 if(args.includes('--json')&&!args.includes('--write')&&!args.includes('--check'))console.log(JSON.stringify(boards,null,2));
 if(stale)process.exitCode=1;
}
const invoked=process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url);
if(invoked)try{main()}catch(e){console.error('[SCENE BOARD ERROR] '+e.message);process.exitCode=1}
