# Edit source

- `src/scenes/Scene03.tsx`: posisi, animasi dompet, receh, catatan, pensil dan lalat.
- `src/components/Art.tsx`: bentuk objek dan karakter, warna, isi catatan, resi dan UI HP.
- `src/config/narration.json`: teks sumber dan estimasi beat; retime dengan workflow Master, jangan mengedit timing terpisah tanpa update plan.
- `motiongraphic-video.json`: segment. Props `showVoiceover`, `showMusic`/`musicGain`, `showSfx`/`sfxGain` mengontrol track terpisah. `showReferenceAudio` historis tidak aktif. Closing V10: `src/scenes/EmotionalOutro.tsx` memakai terminal S12 dari manifest; jangan menghapus isolation/position/zIndex foreground.
- Layer `Interactive.Div` bernama literal per scene, child SVG editable lewat source. Native drag/Save belum diuji.
- Font diprovision oleh Master dari `library/fonts/official` saat dev. Tidak kirim font/dependency/cache.
