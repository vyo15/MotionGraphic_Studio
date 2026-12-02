// Compact B word-caption REVIEW: native literal, not a final caption receipt.
import React from 'react';
import {Audio,staticFile} from 'remotion';
import {FinalCaptionLayer,CaptionFont} from './FinalCaptionLayer';
export const FinalCaptionTrack:React.FC<{enabled?:boolean;voiceEnabled?:boolean;gain?:number;offset?:number;frames?:number}>=({enabled,voiceEnabled,gain=1,offset=0,frames})=><>
{/* VO playback remains in existing native source; caption-only. */}
{enabled?<><CaptionFont src={staticFile('videos/pcunlocker-recovery-reels/fonts/opensans-caption/OpenSans-Variable.ttf')}/><FinalCaptionLayer name="Final Caption" offset={offset} captions={[
  {
    "text": "Password",
    "startMs": 1940,
    "endMs": 2440,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lupa",
    "startMs": 2440,
    "endMs": 2800,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "akun",
    "startMs": 2800,
    "endMs": 3415,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "terkunci",
    "startMs": 3415,
    "endMs": 4140,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Mana",
    "startMs": 4300,
    "endMs": 4670,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "banyak",
    "startMs": 4670,
    "endMs": 4940,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "file",
    "startMs": 4940,
    "endMs": 5190,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "penting",
    "startMs": 5190,
    "endMs": 5450,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "di",
    "startMs": 5450,
    "endMs": 5690,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "dalamnya",
    "startMs": 5690,
    "endMs": 6150,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "masa",
    "startMs": 6800,
    "endMs": 7060,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "iya",
    "startMs": 7060,
    "endMs": 7335,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "harus",
    "startMs": 7335,
    "endMs": 7540,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "install",
    "startMs": 7540,
    "endMs": 7860,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "ulang",
    "startMs": 7860,
    "endMs": 8100,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Windows",
    "startMs": 8100,
    "endMs": 8700,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Eits",
    "startMs": 9140,
    "endMs": 9680,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "tenang",
    "startMs": 9680,
    "endMs": 10270,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "dulu",
    "startMs": 10270,
    "endMs": 10820,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "jangan",
    "startMs": 10820,
    "endMs": 11200,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "buru-buru",
    "startMs": 11200,
    "endMs": 11766.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "install",
    "startMs": 11766.666667,
    "endMs": 11960,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "ulang",
    "startMs": 11960,
    "endMs": 12700,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 13140,
    "endMs": 13466.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "bisa",
    "startMs": 13466.666667,
    "endMs": 13670,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "coba",
    "startMs": 13670,
    "endMs": 13955,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "aplikasi",
    "startMs": 13955,
    "endMs": 14290,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "yang",
    "startMs": 14290,
    "endMs": 14605,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "satu",
    "startMs": 14605,
    "endMs": 14835,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "ini",
    "startMs": 14835,
    "endMs": 15240,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "namanya",
    "startMs": 15780,
    "endMs": 16285,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "PCUnlocker",
    "startMs": 16285,
    "endMs": 17320,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Caranya",
    "startMs": 17906.666667,
    "endMs": 18251.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "cukup",
    "startMs": 18251.666667,
    "endMs": 18736.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "simpel",
    "startMs": 18736.666667,
    "endMs": 19206.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 19206.666667,
    "endMs": 19911.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "tinggal",
    "startMs": 19911.666667,
    "endMs": 20196.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "download",
    "startMs": 20196.666667,
    "endMs": 20591.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "PCUnlocker",
    "startMs": 20591.666667,
    "endMs": 21506.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "buat",
    "startMs": 21786.666667,
    "endMs": 22186.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "flashdisk",
    "startMs": 22186.666667,
    "endMs": 22686.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "bootable",
    "startMs": 22686.666667,
    "endMs": 23326.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lalu",
    "startMs": 23326.666667,
    "endMs": 23526.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "booting",
    "startMs": 23526.666667,
    "endMs": 23876.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "seperti",
    "startMs": 23876.666667,
    "endMs": 24226.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "biasa",
    "startMs": 24226.666667,
    "endMs": 24506.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "menggunakan",
    "startMs": 24506.666667,
    "endMs": 25136.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "flashdisk",
    "startMs": 25136.666667,
    "endMs": 25496.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "tadi",
    "startMs": 25496.666667,
    "endMs": 26026.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "setelah",
    "startMs": 26206.666667,
    "endMs": 26781.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "aplikasinya",
    "startMs": 26781.666667,
    "endMs": 27266.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "terbuka",
    "startMs": 27266.666667,
    "endMs": 28026.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 28026.666667,
    "endMs": 28233.333333,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "bakal",
    "startMs": 28233.333333,
    "endMs": 28426.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "melihat",
    "startMs": 28426.666667,
    "endMs": 28751.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "daftar",
    "startMs": 28751.666667,
    "endMs": 29221.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "akun",
    "startMs": 29221.666667,
    "endMs": 29626.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lokal",
    "startMs": 29626.666667,
    "endMs": 29901.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Windows",
    "startMs": 29901.666667,
    "endMs": 30161.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "yang",
    "startMs": 30161.666667,
    "endMs": 30396.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "terdeteksi",
    "startMs": 30396.666667,
    "endMs": 31166.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Nah",
    "startMs": 31986.666667,
    "endMs": 32251.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "di sini",
    "startMs": 32251.666667,
    "endMs": 32533.333333,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 32533.333333,
    "endMs": 32746.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "tinggal",
    "startMs": 32746.666667,
    "endMs": 33226.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "pilih",
    "startMs": 33226.666667,
    "endMs": 33611.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "akun",
    "startMs": 33611.666667,
    "endMs": 33801.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Windows",
    "startMs": 33801.666667,
    "endMs": 34146.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 34146.666667,
    "endMs": 34366.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "yang",
    "startMs": 34366.666667,
    "endMs": 34606.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lupa",
    "startMs": 34606.666667,
    "endMs": 34846.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "password",
    "startMs": 34846.666667,
    "endMs": 35366.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lalu",
    "startMs": 35626.666667,
    "endMs": 35926.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "klik",
    "startMs": 35926.666667,
    "endMs": 36266.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Reset",
    "startMs": 36266.666667,
    "endMs": 36611.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Password",
    "startMs": 36611.666667,
    "endMs": 37086.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Setelah",
    "startMs": 37426.666667,
    "endMs": 37826.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "itu",
    "startMs": 37826.666667,
    "endMs": 38186.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 38186.666667,
    "endMs": 38661.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "bisa",
    "startMs": 38661.666667,
    "endMs": 38931.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "masukin",
    "startMs": 38931.666667,
    "endMs": 39201.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "password",
    "startMs": 39201.666667,
    "endMs": 39616.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "baru",
    "startMs": 39616.666667,
    "endMs": 40156.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lalu",
    "startMs": 40156.666667,
    "endMs": 40401.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "klik",
    "startMs": 40401.666667,
    "endMs": 40766.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "OK",
    "startMs": 40766.666667,
    "endMs": 41106.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Kalau",
    "startMs": 41726.666667,
    "endMs": 41941.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "sudah",
    "startMs": 41941.666667,
    "endMs": 42161.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "berhasil",
    "startMs": 42161.666667,
    "endMs": 42621.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "tinggal",
    "startMs": 42621.666667,
    "endMs": 43000.0,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "restart",
    "startMs": 43000.0,
    "endMs": 43186.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "komputernya",
    "startMs": 43186.666667,
    "endMs": 43966.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Nah",
    "startMs": 46786.666667,
    "endMs": 47000.0,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "sekarang",
    "startMs": 47000.0,
    "endMs": 47436.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 47436.666667,
    "endMs": 47706.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "bisa",
    "startMs": 47706.666667,
    "endMs": 47936.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "coba",
    "startMs": 47936.666667,
    "endMs": 48176.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "login",
    "startMs": 48176.666667,
    "endMs": 48486.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lagi",
    "startMs": 48486.666667,
    "endMs": 48786.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Nggak",
    "startMs": 49166.666667,
    "endMs": 49376.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "perlu",
    "startMs": 49376.666667,
    "endMs": 49721.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "install",
    "startMs": 49721.666667,
    "endMs": 50006.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "ulang kan?",
    "startMs": 50006.666667,
    "endMs": 50566.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Kalau",
    "startMs": 53306.666667,
    "endMs": 53536.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kamu",
    "startMs": 53536.666667,
    "endMs": 53736.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "pernah",
    "startMs": 53736.666667,
    "endMs": 53976.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "lupa",
    "startMs": 53976.666667,
    "endMs": 54346.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "password",
    "startMs": 54346.666667,
    "endMs": 54826.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "Windows",
    "startMs": 54826.666667,
    "endMs": 55433.333333,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "waktu",
    "startMs": 55433.333333,
    "endMs": 55626.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "itu",
    "startMs": 55626.666667,
    "endMs": 55833.333333,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "ngatasinnya",
    "startMs": 55833.333333,
    "endMs": 56276.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "gimana",
    "startMs": 56276.666667,
    "endMs": 56746.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "coba",
    "startMs": 56886.666667,
    "endMs": 57226.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "tulis",
    "startMs": 57226.666667,
    "endMs": 57433.333333,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "di",
    "startMs": 57433.333333,
    "endMs": 57633.333333,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "kolom",
    "startMs": 57633.333333,
    "endMs": 57841.666667,
    "timestampMs": null,
    "confidence": null
  },
  {
    "text": "komentar",
    "startMs": 57841.666667,
    "endMs": 58426.666667,
    "timestampMs": null,
    "confidence": null
  }
]} fontSize={46} stroke={2} color="#EFFC00" strokeColor="#202020" x={520} y={1505}/></>:null}
</>;
