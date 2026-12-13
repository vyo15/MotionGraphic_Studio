/** Read-only static playback discovery. Unsupported expressions fail closed; never execute project code. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { discoverMediaTool } from './media-executables.mjs';
const require = createRequire(import.meta.url), U = Symbol('unresolved');
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const hashAudio = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const rel = (d, f) => path.relative(d, f).replaceAll('\\', '/');
const safe = (d, f) => { const r = path.relative(d, f); return !!r && !r.startsWith('..' + path.sep) && r !== '..' && !path.isAbsolute(r); };
export function atomicGenerated(file, data) { const body = JSON.stringify(data, null, 2) + '\n'; if (fs.existsSync(file)) {
    const s = fs.lstatSync(file);
    if (!s.isFile() || s.isSymbolicLink())
        throw Error('Unsafe generated file ' + file);
    const old = read(file);
    if (old.generator !== data.generator)
        throw Error('Foreign generated file ' + file);
    if (fs.readFileSync(file, 'utf8') === body)
        return;
} const tmp = file + '.' + randomUUID() + '.tmp'; try {
    fs.writeFileSync(tmp, body, { flag: 'wx' });
    fs.renameSync(tmp, file);
}
finally {
    fs.rmSync(tmp, { force: true });
} }
function walk(d) { if (!fs.existsSync(d))
    return []; if (fs.lstatSync(d).isSymbolicLink())
    throw Error('Symlink ' + d); return fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(e => { const f = path.join(d, e.name); if (e.isSymbolicLink())
    throw Error('Symlink ' + f); return e.isDirectory() ? walk(f) : e.isFile() ? [f] : []; }); }
export function discoverPlayback(dir, {previewProps, previewComposition} = {}) {
    const preview=previewProps!==undefined;
    const ts = require('typescript'), m = read(path.join(dir, 'motiongraphic-video.json')), files = walk(path.join(dir, 'src')).filter(f => /\.tsx?$/.test(f)), modules = new Map(), issues = new Set(), tracks = [];
    if (!Number.isFinite(m.fps) || !Number.isInteger(m.durationInFrames))
        return { tracks, issues: ['Manifest timeline unavailable'] };
    const entry = path.resolve(dir, m.entry ?? 'src/Video.tsx');
    if (!safe(dir, entry) || !files.includes(entry))
        return { tracks, issues: ['Entry unavailable'] };
    const load = f => { if (modules.has(f))
        return modules.get(f); const ast = ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), env = new Map(), mod = { f, ast, env }; modules.set(f, mod); for (const n of ast.statements) {
        if (ts.isImportDeclaration(n) && n.moduleSpecifier.text.startsWith('.')) {
            const b = path.resolve(path.dirname(f), n.moduleSpecifier.text), target = [b, b + '.tsx', b + '.ts', path.join(b, 'index.tsx')].find(x => files.includes(x));
            // Resolve only the already-read project manifest, not arbitrary JSON or executable imports.
            // Starter full/segment share this timing source; unknown imports still require review.
            if (b === path.resolve(dir, 'motiongraphic-video.json') && n.importClause?.name && !n.importClause.isTypeOnly)
                env.set(n.importClause.name.text, m);
            if (target && n.importClause?.namedBindings && ts.isNamedImports(n.importClause.namedBindings))
                for (const e of n.importClause.namedBindings.elements)
                    env.set(e.name.text, { imported: target, name: e.propertyName?.text ?? e.name.text });
        }
        else if (ts.isVariableStatement(n)) {
            for (const d of n.declarationList.declarations)
                if (ts.isIdentifier(d.name))
                    env.set(d.name.text, { node: d.initializer, mod });
        }
        else if (ts.isFunctionDeclaration(n) && n.name)
            env.set(n.name.text, { node: n, mod });
    } return mod; };
    // A module is relevant only when it directly contains Audio or imports another relevant module.
    const relevant = new Set(files.filter(f => /<(?:Audio|Html5Audio)\b/.test(fs.readFileSync(f, 'utf8'))));
    let changed = true;
    while (changed) {
        changed = false;
        for (const f of files)
            if (!relevant.has(f) && [...load(f).env.values()].some(v => v.imported && relevant.has(v.imported))) {
                relevant.add(f);
                changed = true;
            }
    }
    function lookup(name, env, depth) { if (depth > 40)
        return U; const v = env.get(name); if (v?.imported)
        return lookup(v.name, load(v.imported).env, depth + 1); if (v?.node) {
        if (ts.isArrowFunction(v.node) || ts.isFunctionExpression(v.node) || ts.isFunctionDeclaration(v.node))
            return v;
        return val(v.node, v.mod.env, depth + 1);
    } return env.has(name) ? v : U; }
    function val(n, env, depth = 0) {
        if (!n || depth > 40)
            return U;
        const v = x => val(x, env, depth + 1);
        if (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n))
            return v(n.expression);
        if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n))
            return n.text;
        if (ts.isNumericLiteral(n))
            return Number(n.text);
        if (n.kind === ts.SyntaxKind.TrueKeyword)
            return true;
        if (n.kind === ts.SyntaxKind.FalseKeyword)
            return false;
        if (n.kind === ts.SyntaxKind.NullKeyword)
            return null;
        if (ts.isIdentifier(n))
            return n.text === 'undefined' ? undefined : lookup(n.text, env, depth + 1);
        if (ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) {
            const a = v(n.expression), k = ts.isPropertyAccessExpression(n) ? n.name.text : v(n.argumentExpression);
            return a === U || a == null || k === U ? U : a[k];
        }
        if (ts.isArrayLiteralExpression(n))
            return n.elements.map(v);
        if (ts.isObjectLiteralExpression(n)) {
            const o = {};
            for (const p of n.properties) {
                if (ts.isSpreadAssignment(p)) {
                    const x = v(p.expression);
                    if (x === U)
                        return U;
                    Object.assign(o, x);
                }
                else if (ts.isPropertyAssignment(p))
                    o[p.name.text] = v(p.initializer);
                else if (ts.isShorthandPropertyAssignment(p))
                    o[p.name.text] = lookup(p.name.text, env, depth + 1);
                else
                    return U;
            }
            return o;
        }
        if (ts.isConditionalExpression(n)) {
            const c = v(n.condition);
            return c === U ? U : v(c ? n.whenTrue : n.whenFalse);
        }
        if (ts.isBinaryExpression(n)) {
            const a = v(n.left), b = v(n.right), op = n.operatorToken.kind;
            if (op === ts.SyntaxKind.AmpersandAmpersandToken)
                return a === U ? U : a ? b : a;
            if (op === ts.SyntaxKind.BarBarToken)
                return a === U ? U : a ? a : b;
            if (op === ts.SyntaxKind.QuestionQuestionToken)
                return a === U ? U : a ?? b;
            if (a === U || b === U)
                return U;
            switch (op) {
                case ts.SyntaxKind.EqualsEqualsEqualsToken: return a === b;
                case ts.SyntaxKind.ExclamationEqualsEqualsToken: return a !== b;
                case ts.SyntaxKind.LessThanToken: return a < b;
                case ts.SyntaxKind.PlusToken: return a + b;
                case ts.SyntaxKind.MinusToken: return a - b;
                case ts.SyntaxKind.LessThanEqualsToken: return a <= b;
                case ts.SyntaxKind.GreaterThanToken: return a > b;
                case ts.SyntaxKind.GreaterThanEqualsToken: return a >= b;
            }
        }
        if (ts.isPrefixUnaryExpression(n) && n.operator === ts.SyntaxKind.ExclamationToken) {
            const a = v(n.operand);
            return a === U ? U : !a;
        }
        if (ts.isCallExpression(n) && n.expression.getText() === 'staticFile')
            return v(n.arguments[0]);
        if (ts.isCallExpression(n) && ['Math.min', 'Math.max', 'Number.isFinite'].includes(n.expression.getText())) {
            const a = n.arguments.map(v);
            return a.includes(U) ? U : n.expression.getText() === 'Math.min' ? Math.min(...a) : n.expression.getText() === 'Math.max' ? Math.max(...a) : Number.isFinite(a[0]);
        }
        return U;
    }
    function bind(name, value, env) { if (ts.isIdentifier(name)) {
        env.set(name.text, value);
        return;
    } if (ts.isObjectBindingPattern(name)) {
        const rest = { ...(value === U ? {} : value) };
        for (const e of name.elements) {
            const k = e.propertyName?.text ?? e.name.text;
            if (e.dotDotDotToken) {
                bind(e.name, value === U ? U : rest, env);
                continue;
            }
            const x = value === U ? U : value?.[k];
            delete rest[k];
            bind(e.name, x === undefined && e.initializer ? val(e.initializer, env) : x, env);
        }
    } }
    function attrs(n, env) { const p = {}; for (const a of n.attributes.properties) {
        if (ts.isJsxSpreadAttribute(a)) {
            const x = val(a.expression, env);
            if (x === U)
                p.__unknown = true;
            else
                Object.assign(p, x);
        }
        else
            p[a.name.getText()] = !a.initializer ? true : ts.isJsxExpression(a.initializer) ? val(a.initializer.expression, env) : val(a.initializer, env);
    } return p; }
    function issue(mod, n, msg) { if (!preview && /(?:SoundCue|Scene03ReadableSfx)/.test(path.basename(mod.f)) && !/voiceover|voiceEnabled|\bVO\b/i.test(mod.ast.text))
        return; issues.add(rel(dir, mod.f) + ':' + (mod.ast.getLineAndCharacterOfPosition(n.getStart()).line + 1) + ' ' + msg); }
    function body(fn, props, ctx, depth) { if (depth > 35) {
        issues.add('Component recursion limit');
        return;
    } const { node, mod } = fn; if (!node?.body || !relevant.has(mod.f))
        return; const env = new Map(mod.env); if (node.parameters[0])
        bind(node.parameters[0].name, props, env); if (ts.isBlock(node.body)) {
        for (const n of node.body.statements) {
            if (ts.isVariableStatement(n)) {
                for (const d of n.declarationList.declarations)
                    bind(d.name, val(d.initializer, env), env);
            }
            else if (ts.isReturnStatement(n))
                visit(n.expression, env, mod, ctx, depth + 1);
            else if (ts.isIfStatement(n) && ts.isReturnStatement(n.thenStatement)) {
                const c = val(n.expression, env);
                if (c === true) {
                    visit(n.thenStatement.expression, env, mod, ctx, depth + 1);
                    return;
                }
                if (c === U)
                    issue(mod, n, 'Unresolved conditional return');
            }
        }
    }
    else
        visit(node.body, env, mod, ctx, depth + 1); }
    function visit(n, env, mod, ctx, depth) {
        if (!n || depth > 80)
            return;
        if (ts.isParenthesizedExpression(n) || ts.isJsxExpression(n)) {
            visit(n.expression, env, mod, ctx, depth + 1);
            return;
        }
        if (ts.isConditionalExpression(n) || ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
            const condition = ts.isConditionalExpression(n) ? n.condition : n.left, c = val(condition, env), yes = ts.isConditionalExpression(n) ? n.whenTrue : n.right, no = ts.isConditionalExpression(n) ? n.whenFalse : null;
            if (c === U) {
                if (/<\s*(Audio|Html5Audio|Sequence|[A-Z]\w*)\b/.test(n.getText())) {
                    visit(yes, env, mod, { ...ctx, uncertain: true }, depth + 1);
                    visit(no, env, mod, { ...ctx, uncertain: true }, depth + 1);
                }
            }
            else
                visit(c ? yes : no, env, mod, ctx, depth + 1);
            return;
        }
        if (ts.isJsxFragment(n)) {
            for (const c of n.children)
                visit(c, env, mod, ctx, depth + 1);
            return;
        }
        if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
            const open = ts.isJsxElement(n) ? n.openingElement : n, tag = open.tagName.getText(), p = attrs(open, env), children = ts.isJsxElement(n) ? n.children : [];
            if (tag === 'Sequence') {
                const from = p.from ?? 0, dur = p.durationInFrames ?? (ctx.end - ctx.start);
                if (!Number.isInteger(from) || !Number.isInteger(dur)) {
                    if (/Audio|Voice|SceneLayout/.test(n.getText()))
                        issue(mod, n, 'Nonliteral Sequence timing');
                    return;
                }
                if (from < 0 || dur <= 0) {
                    issue(mod, n, 'Negative/empty Sequence not supported for VO discovery');
                    return;
                }
                const start = ctx.start + from;
                for (const c of children)
                    visit(c, env, mod, { ...ctx, start, end: Math.min(ctx.end, start + dur), name: typeof p.name === 'string' ? p.name : ctx.name }, depth + 1);
                return;
            }
            if (tag === 'Audio' || tag === 'Html5Audio') {
                const raw = p.src, context = (ctx.name ?? '') + ' ' + n.getText() + ' ' + mod.f;
                const voice = /voiceover|voiceOver|voiceEnabled|\bVO\b/i.test(context);
                const music = typeof raw==='string' && /\/audio\/music\//i.test(raw);
                const sound = music || /\/sfx\/|SFX|musicFileName|SoundCue|Scene03ReadableSfx/i.test(context);
                if (sound && !voice && !preview)
                    return;
                if (sound && voice) {
                    issue(mod, n, 'Conflicting VO/SFX role');
                    return;
                }
                if (!voice && !sound) {
                    issue(mod, n, 'Audio role unresolved; no ASR');
                    return;
                }
                if(preview&&(p.muted===true||p.volume===0))return;
                if (ctx.uncertain || typeof raw !== 'string' || !raw.startsWith('videos/' + m.slug + '/') || p.__unknown) {
                    issue(mod, n, 'VO playback unresolved; no ASR');
                    return;
                }
                const f = path.resolve(dir, 'public', raw.slice(('videos/' + m.slug + '/').length));
                const trim = p.trimBefore ?? p.startFrom ?? 0, after = p.trimAfter ?? p.endAt;
                if (!safe(path.join(dir, 'public'), f) || !filesSafe(f) || !Number.isInteger(trim) || trim < 0 || after !== undefined && !Number.isInteger(after) || p.playbackRate !== undefined && p.playbackRate !== 1 || p.loop === true || p.muted === true || p.volume === 0) {
                    issue(mod, n, 'Unsupported VO trim/rate/missing source');
                    return;
                }
                const end = Math.min(ctx.end, after === undefined ? ctx.end : ctx.start + after - trim);
                if (end <= ctx.start) {
                    issue(mod, n, 'Empty VO range');
                    return;
                }
                tracks.push({ file: rel(dir, f), startFrame: ctx.start, endFrame: end, sourceStartFrame: trim, composition: ctx.composition, source: rel(dir, mod.f), gain: typeof p.volume === 'number' ? p.volume : preview&&p.volume===undefined?1:null, ...(preview?{role:voice?'vo':music?'music':'sfx'}:{}) });
                if(preview&&p.volume!==undefined&&typeof p.volume!=='number')issue(mod,n,'Audio gain unresolved');
                return;
            }
            if (/^[A-Z]/.test(tag)) {
                const fn = lookup(tag, env, 0);
                if (fn?.node) {
                    body(fn, p, ctx, depth + 1);
                    return;
                }
                if (tag === 'FinalCaptionTrack' && p.voiceEnabled === true)
                    issue(mod, n, 'FinalCaptionTrack unresolved');
            }
            for (const c of children)
                visit(c, env, mod, ctx, depth + 1);
            return;
        }
        if (ts.isCallExpression(n) && /\.map\(/.test(n.getText()) && /<(?:Audio|Html5Audio|Sequence)\b/.test(n.getText()))
            issue(mod, n, 'Dynamic JSX map requires explicit review');
    }
    function filesSafe(f) { try {
        return fs.lstatSync(f).isFile() && !fs.lstatSync(f).isSymbolicLink() && safe(path.join(dir, 'public'), fs.realpathSync(f));
    }
    catch {
        return false;
    } }
    const full = lookup(m.exportName ?? 'Video', load(entry).env, 0);
    if(!preview||previewComposition==='full'){
      if (full?.node) body(full, preview?previewProps:m.defaultProps ?? {}, { start: 0, end: m.durationInFrames, composition: 'full' }, 0);
      else issues.add('Video export unresolved');
    }
    const seg = path.join(dir, 'src/SegmentVideo.tsx');
    if (files.includes(seg)) {
        const fn = lookup('SegmentVideo', load(seg).env, 0);
        if (fn?.node)
            for (const [i, s] of (m.segments ?? []).entries())
                if(!preview||previewComposition===s.id)body(fn, { ...(preview?previewProps:m.defaultProps), segmentIndex: i }, { start: 0, end: s.durationInFrames, composition: s.id }, 0);
    }
    // Detect literal voice source references not accounted for, rather than silently calling them unused.
    const resolved = new Set(tracks.map(t => t.file));
    for (const f of preview?[]:files) {
        const text = fs.readFileSync(f, 'utf8');
        for (const match of text.matchAll(/staticFile\(['"]videos\/[^/'"]+\/(audio\/voiceover\/[^'"]+)['"]\)/g)) {
            const p = 'public/' + match[1];
            if (!resolved.has(p) && !/(FinalCaptionTrack|SegmentVideo)/.test(f))
                issues.add('Unresolved or disabled VO reference: ' + p);
        }
    }
    return { tracks, issues: [...issues].sort() };
}
export function inspectAudio(dir, { probe = false } = {}) { const m = read(path.join(dir, 'motiongraphic-video.json')), play = discoverPlayback(dir), tool = probe ? discoverMediaTool('ffprobe') : null, assets = walk(dir).filter(f => /\.(wav|mp3|m4a|flac|ogg|aac)$/i.test(f)).map(f => { const file = rel(dir, f), uses = play.tracks.filter(t => t.file === file), full = uses.some(t => t.composition === 'full'), stat = fs.statSync(f); let role = full ? 'active-vo' : uses.length ? 'segment-vo' : file.startsWith('production/vo-asr/') ? 'asr-derived' : file.startsWith('production/vo-original/') || /[-_]original\./i.test(file) ? 'original' : file.startsWith('production/vo-candidates/') ? 'candidate' : file.includes('/sfx/') ? 'sfx-path' : file.includes('/music/') ? 'music-path' : 'unknown'; const a = { file, role, bytes: stat.size, sha256: hashAudio(f) }; if (probe && full) {
    if (tool?.ok) {
        const r = spawnSync(tool.cmd, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], { encoding: 'utf8', timeout: 10000, windowsHide: true });
        if (r.status === 0) {
            const j = JSON.parse(r.stdout), s = j.streams.find(x => x.codec_type === 'audio');
            a.media = { durationMs: Number(j.format.duration) * 1000, sampleRate: Number(s?.sample_rate), channels: s?.channels, codec: s?.codec_name };
        }
    }
} return a; }); return { schemaVersion: 1, generator: 'audio-inventory-v1', slug: m.slug, fps: m.fps, durationInFrames: m.durationInFrames, status: play.issues.length ? 'REVIEW_REQUIRED' : 'STATIC_RESOLVED', ...play, assets }; }
export function audioAssetStamp(dir) { return JSON.stringify(walk(dir).filter(f => /\.(wav|mp3|m4a|flac|ogg|aac|mp4)$/i.test(f) && !rel(dir, f).startsWith('production/vo-asr/')).map(f => { const s = fs.statSync(f); return [rel(dir, f), s.size, s.mtimeMs, s.ctimeMs]; })); }
