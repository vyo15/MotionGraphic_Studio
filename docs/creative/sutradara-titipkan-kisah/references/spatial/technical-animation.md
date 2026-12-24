# Technical Animation Specialist · gerak yang tersambung

Di bawah [Animator](../../../animator/SKILL.md), yang tetap memimpin acting dan kontak. Ikuti [Motion Direction](../../../../motion/MOTION-DIRECTION-RULES.md). Timing mengikuti cue dan frame deterministik existing.

| Gejala | Periksa |
|---|---|
| Kamera berhenti mendadak | Kecepatan di sambungan segmen, bukan hanya easing tiap segmen |
| Arah pandang meloncat | Kontinuitas yaw dan pitch, jalur sudut terpendek |
| Benda diam ikut bergeser | Transform dunia benda tidak boleh bergantung pada kamera |
| Kaki meluncur | Kaki tumpu terkunci pada titik dunia selama menapak |
| Helm atau barang bergeser | Induk dan titik tumpu |
| Benda membesar tiba-tiba | Jarak mata dan perubahan focal |
| Kamera terasa seperti drone | Hubungan mata dengan tubuh, tumpuan dan langkah |

Gunakan `useCurrentFrame()`. Jangan memakai jam, angka acak tanpa seed atau clock renderer lain. Quaternion hanya bila orientasi tiga sumbu benar-benar diperlukan. Perubahan timing pada bagian ACC memerlukan izin.
