# Peta dokumen Master — satu pemilik per fungsi

Mulai dari [CHATGPT-READ-FIRST](../CHATGPT-READ-FIRST.md), lalu [AGENTS](../AGENTS.md) dan [PRODUCTION-RULES](../PRODUCTION-RULES.md). Folder ini adalah peta, bukan workflow atau aturan baru. Untuk penggunaan sehari-hari lihat BACA-SAYA.md di root; prompt natural dan tiga command utama, bukan membaca modul secara manual. PRODUCTION-RULES §1A memilih satu profil. Mulai dari [aturan bersama](rules/core.md), kemudian pilih [Titipkan Kisah](rules/titipkan-kisah/aturan.md) atau [V-Tutorial](rules/teknologi/aturan.md). Paket memuat arahan editorial dan baseline suara. Kontrak teknis tetap di modul pemilik.

| Folder | Fungsi |
|---|---|
| `rules/` | Satu paket per profil. Untuk cerita, [Brief Emosi](rules/titipkan-kisah/brief-emosi.md) dan [Rencana Musik dan SFX](rules/titipkan-kisah/rencana-musik-sfx.md) mengisi storyboard dan SOUND-PLAN yang sama. |
| `chatgpt/` | [CHATGPT-PROJECT-INSTRUCTIONS](chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md) |
| `creative/` | [CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL](creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md), [CHATGPT-SOCIAL-MEDIA-SEO-GROWTH-SKILL](creative/CHATGPT-SOCIAL-MEDIA-SEO-GROWTH-SKILL.md), [STORYBOARD-TEMPLATE-UNIVERSAL](creative/STORYBOARD-TEMPLATE-UNIVERSAL.md) |
| `visual/` | [MOTIONGRAPHIC-DESIGN-SYSTEM](visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md), [PORTRAIT-CAMERA-STANDARD](visual/PORTRAIT-CAMERA-STANDARD.md), [POV-AUTHORING-STANDARD](visual/POV-AUTHORING-STANDARD.md), [CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL](visual/CHATGPT-CINEMATIC-ORGANIC-VECTOR-LIGHTING-DEPTH-SKILL.md) |
| `motion/` | [MOTION-DIRECTION-RULES](motion/MOTION-DIRECTION-RULES.md), [MOTION-PLAN-CONTRACT](motion/MOTION-PLAN-CONTRACT.md) |
| `audio/` | [CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL](audio/CHATGPT-VO-NATURALIZATION-PACING-RETENTION-SKILL.md), [WORKFLOW-VO-UNIVERSAL](audio/WORKFLOW-VO-UNIVERSAL.md), [SCENE-VO-ACC-WORKFLOW](audio/SCENE-VO-ACC-WORKFLOW.md), [SOUND-DIRECTION-RULES](audio/SOUND-DIRECTION-RULES.md), [SFX-LOCAL-FIRST](audio/SFX-LOCAL-FIRST.md) |
| `caption/` | [WORKFLOW-FINAL-CAPTION](caption/WORKFLOW-FINAL-CAPTION.md) |
| `production/` | [EDITABLE-CONTRACT](production/EDITABLE-CONTRACT.md), [PREVIEW-VIDEO-OUTPUT-CONTRACT](production/PREVIEW-VIDEO-OUTPUT-CONTRACT.md), [PRODUCTION-TOOLKIT](production/PRODUCTION-TOOLKIT.md), [QA-VISUAL-MOTION-CHECKLIST](production/QA-VISUAL-MOTION-CHECKLIST.md) |
| `operations/` | [ARTIFACT-HYGIENE](operations/ARTIFACT-HYGIENE.md), [MAINTENANCE-AND-RECOVERY](operations/MAINTENANCE-AND-RECOVERY.md), [OPERASIONAL-STUDIO](operations/OPERASIONAL-STUDIO.md) |

Router Project ChatGPT (pilih satu, bukan tiga sekaligus): [Master](chatgpt/CHATGPT-PROJECT-INSTRUCTIONS.md), [Titipkan Kisah](chatgpt/PROJECT-TITIPKAN-KISAH.md), [V-Tutorial](chatgpt/PROJECT-V-TUTORIAL.md).

Visual/spatial: Design System §1/4 pemilik applicability style dan fokus; Production Toolkit §2 pemilik implementasi `pov-context`; POV Authoring pemilik rig/continuity; Cinematic Organic Vector skill pemilik recipe teknik shading/material/depth, Seamless Organic Construction §3A (applicability lintas bentuk dari Design System §Style-aware representation) dan Adaptive Emotional Color & Lighting §5A; Creative Intelligence §3A pemilik intent, Design System §1A pemilik applicability/look, Storyboard catatan dan QA Checklist §B bukti. Subtitle: visual/preset milik Design System, ASR/timing/ACC milik Final Caption Workflow. VO: Workflow VO Universal dan Naturalization. Sound: Sound Direction dan Local-First. Motion: Decision Matrix/Vocabulary kini Lampiran A/B pada Motion Direction; §0 pemilik applicability universal + profil channel aktual + teknik/style per beat. Catatan Wyzowl lama telah diserap oleh Local-First dan Sound Direction. Jangan buat dokumen aktif kedua untuk topik yang sama.

Inventory creative module harus berisi tepat path kanonis yang direview oleh `tools/check-skill-integrity.mjs`; penambahan pemilik rule memerlukan review eksplisit pada daftar itu dan capability. File datar `docs/*.md` selain README adalah kandidat legacy, bukan rule aktif. Inventory `legacyFlatDocs` dan `npm run clean` mendeteksi tanpa menghapus. Referensi nama file pada project/arsip lama: cari basename yang sama di tabel di atas; Motion Decision Matrix dan Motion Vocabulary menunjuk ke Motion Direction, Wyzowl Transition Draft ke SFX Local-First. Jangan migrasi project/ACC atau snapshot arsip hanya untuk perubahan dokumentasi.

## Pemilik keputusan lintas modul

| Keputusan | Pemilik | Handoff |
|---|---|---|
| Mode, urutan produksi dan acuan timing | PRODUCTION-RULES §1–2 | Storyboard existing; modul VO/motion/sound mengikuti keputusan |
| Scope, ACC/LOCK dan delivery | AGENTS | State/decisionLog; Scene VO & Approval Board sebagai view |
| Applicability modul per tugas/beat | CHATGPT-READ-FIRST | Modul pemilik, tidak menambah workflow |
| Story, viewer state, emotional intent | Creative Intelligence | Storyboard; Social SEO untuk riset/Insights |
| Izin/privasi adaptasi | PRODUCTION-RULES §2 | Storyboard existing; QA Checklist review konsep/final |
| Visual/look, rig, camera, motion, shading | Design System / POV Authoring / Portrait Camera / Motion Direction / Organic Lighting (masing-masing sesuai fungsi) | Satu storyboard dan source/plan pemilik |
| VO, sound, final caption | VO Workflow / Sound Direction / Final Caption Workflow (masing-masing sesuai fungsi) | Narration, audio, cue dan receipt existing |
| Evidence, diagnosis, recheck dan status | QA Checklist | Satu QA-REPORT existing; Preview Contract memiliki output/receipt preview |

## Cari aturan berdasarkan kebutuhan channel

| Topik | Titipkan Kisah | V-Tutorial | Pemilik tunggal |
|---|---|---|---|
| Subtitle | Frasa provisional sejak konsep (§5A), cinematic phrase (proposal/preview-only opt-in atau jalur final opt-in sesuai workflow pemilik) | Word caption opt-in, atau caption existing | [Design System](visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md), [Final Caption Workflow](caption/WORKFLOW-FINAL-CAPTION.md) |
| Motion | Natural acting, emotional hold sesuai beat | Aksi/feedback/reading hold sesuai beat | [Motion Direction §0](motion/MOTION-DIRECTION-RULES.md) |
| VO | Storytelling | Explanatory | [VO Workflow](audio/WORKFLOW-VO-UNIVERSAL.md) |
| Sound | Mood sesuai cerita | Feedback teknis sesuai aksi | [Sound Direction](audio/SOUND-DIRECTION-RULES.md) |
| Story, cover, SEO | Profil cerita penonton | Profil teknologi | [Creative Intelligence](creative/CHATGPT-AUDIENCE-RETENTION-CREATIVE-INTELLIGENCE-SKILL.md), [Design System](visual/MOTIONGRAPHIC-DESIGN-SYSTEM.md), [Social SEO](creative/CHATGPT-SOCIAL-MEDIA-SEO-GROWTH-SKILL.md) |

Tabel hanya indeks routing; profil dan preset yang berlaku tetap dibaca dari modul pemilik, bukan tabel ini.
