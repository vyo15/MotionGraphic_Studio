# Starter project — DRAFT, Win + R
Contoh 20 detik: hook, demonstrasi tombol → Run, CTA, cover silent. Ini source reusable yang sudah memiliki manifest/segment, narration, motion/spatial, sound dan blueprint; bukan konten ACC. Copy sebagai `projects/<slug>/` dalam FILE CHANGE ONLY. Ubah identity/segment IDs dan prefix literal aset; scene/story/timing/metadata wajib disesuaikan. Jangan mengubah stage menjadi review sebelum production gate dan pemeriksaan visual. Glyph reusable berada di src/components/VisualGlyphs.tsx, helper hotspot/timing di src/animations/interaction.ts; wrapper Interactive tetap literal per callsite. Untuk kamera kompleks copy production-toolkit lokal. Tidak ada import antar project.

Glyph kit: Windows, cursor (tip 2/34 × 2/44), folder, PC, switch, router, firewall, Ethernet plug, packet. These are small reusable vector building blocks, not a complete Windows or networking UI engine. The Win+R dialog is a copyable scene recipe; write new native layer names per scene. Pure timing/position helpers are source/Props-editable; use literal inline keyframes for native editing.

## Typography/layout
`designContract: compact-balanced-v1`: Poppins lokal, preview motion bersih tanpa overlay subtitle draft, visual zone 120–920 / 280–1360 dan guide center 520/1505, min gap 80 px. `showSubtitles: false` default; contoh guide dormant hanya kompatibilitas diagnostik, bukan kewajiban produksi; `showSafeZone` overlay Studio-only menampilkan zona highlight/objek/supporting, margin risiko UI, band caption/guide; zona rekomendasi fleksibel. Seluruh foreground termasuk teks bawah objek harus berada di area visual. Lihat Design System §4. Font library resmi dipasang sekali di PC (lihat `library/fonts/README.md`), scaffold/startup memprovision LocalFonts placeholder. Tanpa font lokal masih DRAFT; review gate tidak lolos. Jangan menyalin layout contoh tanpa menyesuaikan cerita. Final High/legacy diagnostic mematikan guide.

### Spatial QA (draft)
Pertahankan penanda `data-qa-track` pada target native dan pasangan `nativeName` di spatial-plan. Sesuaikan offset segment, keyframe, hiddenFrames, role dan pengecualian dengan scene baru. Jalankan capture opt-in setelah sync; lihat `docs/PRODUCTION-TOOLKIT.md` di Master. Tidak ada jaminan PASS visual dari source saja.

## Final Caption — word-caption-v1

Starter `word-caption-v1`: final caption/VO OFF sampai apply candidate. Ikuti Master `docs/WORKFLOW-FINAL-CAPTION.md`; sesuaikan segment offset/timeline saat build, satu track di luar scene. Jangan nyalakan final sebelum QA.

Adaptive caption: narration.json memuat visualMode/captionPolicy/captionReason dan captionTarget pada omit. S01/S03 typography lengkap; S02 UI caption show, S04 silent.
