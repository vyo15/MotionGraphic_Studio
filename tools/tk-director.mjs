// Petunjuk awal untuk launcher Titipkan Kisah. Sutradara memvalidasi terhadap bahan aktual.
export function directorHints(q) {
  if (!/\bsutradara\b/i.test(q)) return [];
  const hints = new Set(['Sutradara']);
  const add = (...roles) => roles.forEach(role => hints.add(role));
  const full = /\b(seluruh|semua|setiap|tiap) (scene|scane|adegan|shot)|\b(video|film) (penuh|utuh)|\b(buat|bikin|rancang|susun)(kan)? (video|film|storyboard|rangkaian (adegan|scene|scane))\b/i.test(q);
  const audit = /\b(audit|qa|review|rundown|evaluasi|cek hasil|pembagian tugas|bagi tugas)\b/i.test(q);
  if (/\b(akting|acting|ekspresi\w*|kaku|gestur|gerak\w*|tatapan|reaksi\w*|animator|pose|tangan|wajah)\b/i.test(q))
    add('Acting Coach','Animator');
  if (/\b(suara\w*|vo|vo-nya|vonya|voxcpm2?|intonasi|narasi|dialog|pelafalan|artikulasi|take)\b/i.test(q))
    add('Acting Coach','Sound');
  if (/\b(sound|audio|noise|musik\w*|ambience|sfx|foley|mixing|deepfilternet)\b/i.test(q)) add('Sound');
  if (/\b(kamera\w*|layart|framing|pov|blocking|komposisi|sudut pandang)\b/i.test(q))
    add('Film Editor','Layart');
  if (/\b(ruang\w*|lokasi|latar|layout)\b/i.test(q)) add('Layart','Visdev');
  if (/\b(visdev|warna\w*|cahaya\w*|pencahayaan|atmosfer|properti)\b/i.test(q)) add('Visdev');
  if (/\b(ritme\w*|cut|pacing|transisi\w*|ending\w*|akhir\w*|motif|tempo|alur\w*|penutup)\b/i.test(q))
    add('Film Editor');
  if (/\b(ending\w*|penutup)\b/i.test(q)) add('Sound');
  if (/\b(subteks|subtext|konflik|psikologi|relasi|niat|karakterisasi)\b/i.test(q)) add('Acting Coach');
  if (full) add('Acting Coach','Film Editor','Visdev','Layart','Animator','Sound');
  if (hints.size===1 && /\b(feel\w*|rasa\w*|datar|hambar|emosi\w*|kurang|aneh|menyentuh)\b/i.test(q))
    add('Acting Coach','Film Editor','QA');
  if (audit || full) add('QA');
  return [...hints];
}
