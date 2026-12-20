# Menunggu — tema Mama

Komposisi asli untuk cerita ini. Semua nada dihasilkan secara matematis tanpa melodi pinjaman, sampel instrumen atau stem dari Perantauan. Timbre tuts sintetis dengan pad, bukan rekaman piano. Python 3.10.0 dan NumPy 1.26.4. Simpan kode di luar Master sebagai menunggu.py dan jalankan python menunggu.py menunggu.wav 2. Pilihan 0 dominan pad, 1 dominan tuts, 2 campuran yang dipakai. SHA-256 WAV 2fb2df980debb8e9465d6a5e4aa6e661146017aec7f8ad77e162b9698d4fa644.

```python
# Tema "Menunggu" | generator musik orisinal | Python + NumPy | 48 kHz
# Tidak menggunakan sampel, MIDI eksternal atau stem rekaman.
from pathlib import Path
import sys,wave,numpy as np
R=48000
N=1486*1600
# Sparse felt-like keys and bowed air. A quiet rising sixth returns reharmonised.
notes=[
(1.03,50,.45),(2.14,57,.38),
(7.14,62,.82),(8.06,69,.54),(9.14,66,.59),(10.92,57,.38),
(12.77,61,.49),(14.26,59,.65),(16.03,54,.46),
(17.84,55,.55),(19.17,62,.47),(20.49,59,.51),
(26.98,54,.38),(28.22,50,.61),(29.38,57,.59),(30.43,61,.57),
(31.39,64,.56),(32.28,66,.64),(33.93,69,.49),
(34.87,62,.83),(35.79,69,.54),(36.87,66,.61),(38.04,64,.36),
(42.31,59,.46),(44.89,54,.52),(45.54,62,.63),(46.46,69,.45),(47.54,64,.42)]
beds=[(.2,4.3,[38,57]),(6.84,12.9,[47,54,62]),(11.64,17.56,[43,50,57]),
(16.94,22.52,[40,55,59]),(25.53,29.96,[47,54]),(28.15,34.81,[38,57,66]),
(32.74,39.32,[43,54,59]),(42.32,49.5,[47,54,64])]
def score(style):
    keys=np.zeros(N);pad=np.zeros(N)
    for start,n,v in notes:
        i=round(start*R);t=np.arange(min(N-i,R*5))/R;f=440*2**((n-69)/12)
        y=0
        for h,a in enumerate([1,.37,.116,.054,.028,.01],1):
            w=2*np.pi*f*h*(1+.00012*h*h)*t
            y+=a*np.exp(-(1.08+.48*(h-1))*t)*(.61*np.sin(w)+.39*np.sin(1.0016*w))
        keys[i:i+len(t)]+=v*y*(1-np.exp(-t/.008))*np.clip((5-t)*6,0,1)
    for start,end,chord in beds:
        i=int(start*R);t=np.arange(int(end*R)-i)/R
        env=np.sin(np.pi*t/(end-start))**1.65
        for n in chord:
            w=2*np.pi*440*2**((n-69)/12)*t
            pad[i:i+len(t)]+=env*(np.sin(w+.17*np.sin(3*t))+.55*np.sin(w*.998)+.13*np.sin(2*w))
    k,b=[(.55,.32),(1,.06),(.88,.19)][style]
    dry=keys*k+pad*b
    stereo=np.tile(dry[:,None],(1,2))
    for j in range(1,29):
        for c in range(2):
            lag=int((.021+j*.0377+.009*np.sin(j*7+c*5))*R)
            stereo[lag:,c]+=dry[:-lag]*.166*np.exp(-j/9)
    t=np.arange(N)/R
    env=np.interp(t,[0,.8,3.14,4.04,6.78,7.29,10.3,16.7,19,21,22.38,25.65,27.6,31.84,34.79,37.45,38.98,42.24,43,45,46.7,49.43],[0,.67,.48,0,0,1,.8,.64,.64,.35,0,0,.45,.85,1,.88,0,0,.46,1,1,0])
    stereo*=env[:,None]
    return stereo*(10**(-36/20)/np.sqrt(np.mean(stereo**2)))
def save(f,y):
    with wave.open(str(f),'wb') as w:
        w.setparams((2,2,R,0,'NONE','NONE'));w.writeframes(np.round(y*32767).astype('<i2').tobytes())
if __name__=='__main__':
    save(Path(sys.argv[1]),score(int(sys.argv[2]) if len(sys.argv)>2 else 2))

```


2026-12-20: timeline project kini memiliki lead 54f tanpa musik; seluruh angka lokal source WAV tetap, playback global +1,8 detik.

## Opening musik — 20 Des 2026
Source menunggu.wav dan semua VO tetap asli. menunggu-opening.wav adalah versi playback global: 1540 frame/51,333 s stereo PCM16 48 kHz. Pad D2/A3 mengikuti motif awal, attack 0–0,28 s, duck saat notifikasi, fade ke score asli 1,58–2,67 s. Setelah 2,67 s, PCM persis sama dengan playback lama (+54f) hingga akhir. SHA-256 5bd398ca23a619432cdb85b0f205893cbb9b16df32afa5f9c130a1cf06b52ba3. Source SHA 2fb2df980debb8e9465d6a5e4aa6e661146017aec7f8ad77e162b9698d4fa644.
