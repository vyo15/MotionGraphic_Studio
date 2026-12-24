import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import test from 'node:test';
const run=q=>execFileSync(process.execPath,[fileURLToPath(new URL('./tk-router.mjs',import.meta.url)),'--dry-run',q],{encoding:'utf8'});
for(const [q,pattern] of [
 ['cari naskah: __tk_no_match_932__',/0 baris cocok.*tanpa model/],
 ['di mana file VO',/6-luna .*low/],
 ['buat ide cerita',/6.2-sol .*medium/],
 ['cari scene 4 lalu audit semua scene',/6.3-astra .*high/],
 ['audit arsitektur master',/6.3-astra .*xhigh/]
]) test(q,()=>assert.match(run(q),pattern));