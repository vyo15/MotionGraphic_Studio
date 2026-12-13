---
name: cinematic-organic-vector-lighting-depth
description: Teknik authoring organic cartoon vector, pencahayaan, material, grounding, soft shadow dan kedalaman sinematik untuk Tema 3.
version: 1.1.0
---
# Cinematic Organic Vector — Lighting, Material & Spatial Depth v1.1

Skill teknik authoring Master 2.0.0 / Remotion 4.0.538. Design System §Tema 3 tetap pemilik look dan applicability, POV Authoring pemilik anatomi/rig/kontak, Portrait Camera pemilik proyeksi, Motion Direction pemilik gerak, QA Checklist pemilik bukti. Tidak ada preset runtime, engine, dependency, manifest field, workflow, instalasi akun, atau gate baru. Gunakan di Konsep → Storyboard → Build → pre-preview QA existing, hanya dalam scope yang diizinkan.

## 1. Intent & applicability
Default wajib untuk beat Tema 3 baru (termasuk third-person dalam style tersebut), dan revisi desain/depth yang secara eksplisit mencakup teknik ini. Pada hybrid hanya bagian vector/POV yang relevan; Tema 1/2, UI aktual, style eksplisit dan ACC tidak dipaksa berubah. Pengguna cukup memberi brief natural. Benchmark artistik: opening Scene 01–03 Kisah Perantauan, referensi meja, kardus, printer, gelas, buku, foto, dan tangan, 13 Des 2026. Ini arah kualitas yang disukai, bukan ACC visual, pixel parity, atau kewajiban menyalin aset/komposisi/warna setiap cerita. Tidak membutuhkan file benchmark pada setiap tugas; bila diminta kesamaan shot, baca referensi aktual dan catat keterbatasan. Target: bentuk cartoon vector organik, volume terbaca, soft directional light, natural grounding, tidak runcing, tidak berlapis seperti potongan kertas, bukan fotorealisme atau blur menyeluruh.

## 2. Dua belas kompetensi yang digunakan bersama
| Kompetensi | Keputusan authoring dan bukti yang dicari |
|---|---|
| Environmental lighting | Satu sumber key yang termotivasi (jendela/lampu/layar), ambient/fill; arah dan warna konsisten pada world yang sama. |
| Organic vector geometry | Kontur Bézier bersambung, radius sesuai bahan, volume/siluet jelas tanpa outline kasar atau sambungan yang tampak terlepas. |
| Continuous form shading | Base dominan; gradient halus mengikuti bentuk/normal semu, mask di dalam siluet; bukan tumpukan bidang gelap. |
| Soft shadow & penumbra | Bayangan kontak, proyeksi cast pada receiver, kelembutan sesuai jarak/sumber cahaya. |
| Ambient occlusion (stylized) | Penggelapan lokal tipis di sela dan sambungan yang menutup cahaya; tidak menghitamkan seluruh tepi. |
| Material look development | Respons diffuse, edge, ketebalan dan highlight berbeda per bahan. |
| Spatial composition | Support plane, scale, perspektif dan anchor benar sebelum shading; foreground/midground/background melayani fokus. |
| Occlusion & compositing | Urutan tampak mengikuti geometri; clip shadow hanya pada receiver, bukan menutup seluruh karakter/prop. |
| Indirect/bounce lighting | Pantulan warna lingkungan yang selektif pada sisi teduh; tidak membuat sumber cahaya kedua tanpa motivasi. |
| Cinematic color script | Mood dan exposure sesuai kejadian; bukan rumus warna emosional tetap. |
| Temporal consistency | Shadow dan gradient tetap world-coherent selama camera/pose berubah, tanpa flicker atau swimming. |
| Visual depth self-correction | Risk shot bergerak, periksa actual frame dan playback, catat evidence serta recheck dalam QA existing. |

## 3. Authoring recipe: geometry first, light second
1. **Set/staging.** Pada STORYBOARD existing catat world, support plane (meja/lantai/rak), posisi dan orientasi sumber cahaya, hero object, arah pandang, depth/z-order dan material utama. Untuk tiap prop penting: ID, ukuran/ketebalan, support/anchor, state, grip/pivot jika bergerak. Jangan menambahkan metadata wajib baru. Risk shot dipilih sesuai storyboard; satu benda ditaruh/diangkat atau karakter menoleh adalah contoh, bukan aksi yang harus ada di tiap cerita.
2. **Lighting map.** Tentukan arah key dari sumber ke objek; catat tint key, ambient/fill, sisi terang/teduh, receiver bayangan dan mood. Semua objek pada world yang sama mengambil keputusan dari map yang sama. Cahaya matahari dapat muncul sebagai area terang yang lembut pada receiver; sinar tampak di udara hanya jika atmosfer memotivasi, bukan overlay wajib. Jangan membuat segitiga sinar tajam menutupi informasi.
3. **Form.** Bangun kontur dan volume dalam perspektif terlebih dulu; pilih tone turunan base. Linear gradient untuk bidang atau perubahan arah, radial untuk volume bulat, beberapa stop halus untuk transisi. Untuk bidang keras gunakan batas geometri yang benar (tepi kardus tetap ada), tetapi jangan menggambar bayangan lancip/keras tanpa alasan. Clipped local shading dan satu medan kontinu lebih baik daripada banyak shape alpha yang overlap. Jangan memakai blur untuk menyembunyikan bentuk salah, gap tangan, atau objek melayang.
4. **Shadow.** Contact shadow lokal rapat di titik support; hilang bertahap saat terangkat. Cast shadow dibentuk dari footprint/siluet yang diproyeksikan menurut arah cahaya dan bidang receiver (bukan drop shadow seragam di screen space). Untuk sumber berluas, penumbra melebar saat jarak blocker–receiver meningkat; turunkan intensitas visual jika perlu, bukan hukum opacity universal. Ambient occlusion tipis pada celah/sambungan, bukan shadow kontak kedua yang menggelapkan tempat sama. Komposisikan contact dan cast sebagai kontribusi terbatas, hindari triple ellipse/opacity bertumpuk yang terlihat seperti cincin atau bercak. Gunakan gradient alpha kontinu, mask/clip dan Gaussian blur lokal; sisakan filter region cukup untuk penumbra. Uji bayangan pada receiver yang benar, tidak menembus tepi meja atau menutupi foreground yang seharusnya berada di depan.
5. **Bounce dan atmosphere.** Tint lokal lemah dari kayu/dinding/kain yang dekat; pertahankan nilai bentuk di sisi gelap. Background boleh lebih tenang melalui detail/kontras, bukan seluruh scene diblur. Cahaya di world, caption di screen; vignette hanya jika membantu, jangan pakai untuk menyamarkan kesalahan.
6. **Motion.** Hitung pose, support/contact state, receiver dan shadow dari frame yang sama. Pegangan mengikuti constraint POV Authoring; bayangan ikut perpindahan benda, bukan animasi dekorasi independen. Jika objek diangkat, ubah footprint/proyeksi dan penumbra secara kontinu; jika kembali menyentuh meja, contact shadow kembali tepat di anchor. Kamera mentransformasi world dan shadow bersama. Ubah arah cahaya hanya jika sumber/objek/world berubah secara masuk akal. Untuk world yang berotasi/mirror, konversi arah cahaya ke koordinat lokal sesuai transform (untuk vektor arah gunakan bagian linear inverse, bukan translasi), atau author gradien sesuai pose; jangan mirror arah matahari secara otomatis.

## 4. Material & organic character recipe
| Material | Volume dan cahaya | Hindari |
|---|---|---|
| Kayu | Matte/satin, arah serat selektif mengikuti bidang, tint hangat, contact shadow | garis serat berisik, gradient tidak mengikuti perspektif |
| Kardus/kertas | Ketebalan tepi, top/side/front terproyeksi, diffuse matte, lipatan/tape selektif | highlight glossy, shadow lancip buatan |
| Plastik/printer | Radius prop masuk akal, highlight lebar redup, slot/cekungan lokal | efek chrome atau garis neon |
| Gelas/keramik | Kontur luar/dalam, rim, handle dan volume silindris, shadow di buku/meja | seluruh benda berupa satu ellipse/gradient plastik |
| Kaca/logam | Refleksi dan highlight terbatas sesuai bahan, occlusion/ketebalan tetap terbaca | kilau fotoreal yang merebut fokus |
| Kulit & telinga | Siluet menyatu, tone base dominan, form gradient halus; inner ear cukup perubahan tone/kurva lembut | garis kasar, telinga seperti shape tempel, disk sambungan |
| Rambut | Massa utama organik, arah pertumbuhan, highlight luas selektif, occlusion lokal pada garis rambut | helm datar, banyak potongan overlapping, strand detail realistis |
| Wajah | Hidung dapat cukup disiratkan tone lokal sangat halus atau dihilangkan bila terbaca; alis ringan, tidak tebal/seram; ekspresi wajar | hidung bulat menonjol dari shadow berlebihan, mata/alis mengintimidasi tanpa maksud |
| Kain | Volume lengan/torso menyambung, lipatan sesuai pose, warna pantulan lokal | gradient per ruas tulang, siku/pergelangan putus |

Gunakan proporsi/handedness/model sheet dari POV Authoring; aturan di atas hanya teknik look. Karakter kedua, foto kenangan, tangan POV dan tubuh third-person memakai bahasa visual konsisten; perbedaan usia/identitas/warna kulit mengikuti brief, bukan satu template wajah. Keterbacaan ekspresi mengalahkan tambahan detail.

## 5. Coding di runtime existing (toolkit reusable opt-in)
- SVG/React editable: `linearGradient`, `radialGradient`, `clipPath`, `mask`, `feGaussianBlur` lokal; pilih `gradientUnits`/`filterUnits` sesuai world atau object bounding box. Gunakan ID stabil dan unik per instance/composition, termasuk full/segment; hindari collision dari defs global. Gunakan ukuran filter sesuai geometri aktual, hindari full-frame filter bertumpuk. Native named targets tetap literal sesuai Editable Contract; detail internal hanya source/Props-editable sampai Save/reload dibuktikan.
- Reuse `shading.mjs`, `Environment.tsx`, `MaterialField.tsx`, `OrganicCharacterHead.tsx`, `OrganicVectorArm.tsx` beserta dependency lokal sesuai Production Toolkit §Tema 3. `worldLight` menyediakan key, shade, bounce, fill dan spread bersama; `materialTones` menyediakan 11 respons warna semu; `localLightDirection` mempertahankan arah saat rotate/mirror; `receiverShadow` menurunkan cast/contact dari height. `ReceiverLight` dan `ReceiverShadow` ditempatkan dalam transform receiver; `MaterialField` memberikan gradient opak, `RecessShade` AO lokal ter-clip. Semua merupakan pendekatan artistik, bukan solver fotometrik, ray-tracing, collision, specular atau depth-sort otomatis. Helper legacy tetap tersedia.
- `OrganicCharacterHead` adalah seed kontur multi-angle dengan shading rambut/telinga, alis ringan dan tanpa garis hidung; `OrganicVectorArm` menggunakan IK/wrist/pose existing dan continuous sleeve. Author model sheet per karakter, kontur grip sulit, ekspresi, tubuh/pose, dan occlusion tetap diperlukan. Tidak menjamin anatomi atau native GUI editability. `LightingStudy` hanya contoh source-only untuk uji receiver/lift, bukan layout wajib, shot cerita, atau project terdaftar.
- Untuk prototype authoring, misalkan d = jarak benda ke receiver dalam unit world yang sama; t = clamp(d / referenceDistance, 0, 1). Contoh tuning artistik `contactOpacity = baseContact * (1-t)^2`, `blur = minBlur + (maxBlur-minBlur)*t`, dengan radius/offset cast berasal dari receiver dan arah cahaya. `referenceDistance > 0`; parameter dipilih berdasarkan shot dan dievaluasi pada skala output. Ini heuristic terbatas, bukan ray tracing atau rumus fisik universal; untuk t=0 contact paling rapat dan t=1 hilang; cast masih bisa ada. Gunakan frame-derived interpolation, stable IDs dan transform, tanpa random/timer atau efek state-dependent saat render.
- Urutan konseptual paint: receiver → cast/contact yang relevan → benda/karakter di depth sebenarnya → detail/foreground occlusion; lighting/mood ditempatkan pada receiver/form yang sesuai. Jangan menerapkan filter gelap pada parent yang juga memuat subtitle. Tidak bake scene menjadi gambar/video; tidak membuat renderer baru.

### First-preview look continuity (di storyboard/QA existing)
Sebelum build scene penuh, internal pilih risk shot dan representatif look: satu world, hero prop, material kontras, karakter/hand bila relevan, receiver dan cahaya. Tetapkan look bible ringan di storyboard existing (arah key/fill/bounce, tone material, kontur karakter, skala/anchor dan exposure) serta state IN/OUT per world. Gunakan referensi yang disetujui sebagai batas revisi; jangan menyamakan preferensi dengan ACC. Saat pergantian shot/world, bandingkan silhouette, support, shadow, material, exposure, frame handoff dan keterbacaan. Jika hasil tidak konsisten, koreksi root cause dalam scope sebelum preview, bukan redesign scene yang sudah sesuai. Perubahan mood/lighting termotivasi; tidak semua cerita memakai palet opening. Tidak menambah approval, field manifest, checklist mesin atau jalur produksi baru.

## 6. Review evidence / self-correction existing
Di risk shot dan scene terdampak, lihat actual before/contact/lift/release/settle bila relevan, camera move/cut/handoff, first/last dan frame antara sesuai QA Checklist. Pada build baru periksa seluruh beat Tema 3; pada revisi hanya target dan continuity. Periksa ukuran HP normal speed, fokus, safe zone dan caption isolation. Jangan menyamakan code/sample/still dengan motion PASS.

| Gejala | Temuan dan koreksi | Bukti fresh recheck |
|---|---|---|
| Meja hilang, benda mengambang | Perbaiki support plane, projection/contact anchor dahulu | Kontak actual, perspektif dan frame batas |
| Shadow lancip/bertumpuk | Identifikasi source/receiver, satukan alpha, atur penumbra lokal | Contact dan cast terbaca sebagai satu pencahayaan |
| Benda berbeda dunia | Samakan world lighting, skala, exposure dan material response | Perbandingan antarprop dan handoff |
| Wajah/hair/ear terlihat ditempel | Perbaiki kontur/occlusion, continuous tone, ekspresi | Pose yang terlihat, termasuk turn jika ada |
| Bayangan bergerak ketika kamera saja bergerak | Ikat shadow dengan world; cek transform/mirror dan ID | Frame sebelum/saat/setelah camera move dan full/segment |
| Lampu berubah tanpa sebab / flicker | Gunakan frame deterministic, state cahaya termotivasi | Playback normal dan sampling rapat |
| Blur/lighting menutupi teks/aksi | Batasi filter/clip, hierarchy dan screen-space text | Keterbacaan HP dan caption nonintersection |

Catat expected/observed, severity, frame/time, candidate hash, fix dan status recheck pada QA-REPORT existing. Gunakan status PASS/FAIL/BELUM DIUJI/TIDAK RELEVAN; N/A beralasan, tidak memaksa sinar matahari/karakter/aksi jika tidak ada dalam shot. Konsep preview DRAFT; native render, GUI, listening, static gate dan ACC terpisah. Jangan mengubah video/VO/subtitle/ACC di luar scope. Tidak ada skor kualitas otomatis atau jaminan kesamaan pixel.

## 7. Referensi teknik (advisory)
- MDN SVG gradients and filters: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/radialGradient dan https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feGaussianBlur — teknik SVG.
- Pixar lighting/stylization: https://sciencebehindpixar.org/pipeline/lighting dan https://renderman.pixar.com/stories/stylization-at-pixar — prinsip artistik, bukan engine atau aset yang diimpor.
- Remotion frame-based animation: https://www.remotion.dev/docs/interpolate — sesuaikan dengan runtime Master. Referensi ini tidak membuktikan instalasi skill eksternal atau hasil render.
