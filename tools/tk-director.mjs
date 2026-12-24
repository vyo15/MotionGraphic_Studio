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
  const prop = /\b(aset|asset|properti|benda|objek|obyek|prop|asset designer|technical artist|geometri|perspektif|proporsi|skala|svg|vektor|motor|ban|roda|setang|laptop|hp|ponsel|meja|kursi|gelas|tas|lemari|pintu|jendela|laci|engsel|gagang|botol|piring|kompor|rak)(nya|s)?\b/i.test(q);
  const contact = /\b(menggenggam|genggam\w*|mengangkat|meraih|memegang|pegang\w*|dipegang|menyentuh benda|kontak fisik|menembus|tertembus|selip|terangkat|membuka|dibuka|menutup|berputar|putaran|poros|engsel|mekanisme|pivot|grip)\b/i.test(q);
  const audioOnly = /\b(aset|asset) (audio|musik|suara|sfx|vo)\b/i.test(q) &&
    !/\b(visual|bentuk|geometri|gambar|3d|svg)\b/i.test(q);
  if (full || (!audioOnly && (prop || contact))) {
    add('Asset Designer','Technical Artist','Visdev','Layart');
    if (contact || /\b(bergerak|gerak\w*|tangan|animasi\w*|meluncur|ditarik|berjalan)\b/i.test(q)) add('Animator');
    add('QA');
  }
  if (hints.size===1 && /\b(feel\w*|rasa\w*|datar|hambar|emosi\w*|kurang|aneh|menyentuh)\b/i.test(q))
    add('Acting Coach','Film Editor','QA');
  if (audit || full) add('QA');
  return [...hints];
}

// Petunjuk awal saja. Bukti shot menentukan panduan yang akhirnya dibaca.
export function coordinatedHints(q) {
  const roles = new Set(directorHints(q));
  if (!roles.size) return [];
  const add = (...names) => names.forEach(name => roles.add(name));
  const all = /\b(audit|review|evaluasi|cek|periksa|buat\w*|rancang\w*)\b/i.test(q) &&
    /\b((seluruh|semua|setiap|tiap) (scene|scane|adegan|shot|video|film)|film (baru|penuh|utuh)|video (baru|penuh|utuh)|visual keseluruhan)\b/i.test(q);
  const face = /wajah|muka|ekspresi|tatapan|pupil|alis|kelopak|bibir|kontak mata|mimik|facial/i.test(q);
  const body = /karakter|anatomi|tokoh|kepala|badan|bahu|tubuh|pakaian|hijab|kerudung|proporsi manusia/i.test(q);
  const rig = /rigging|\brig\b|menembus|bocor|sendi|lengan|kaki|siku|tangan|berjalan|langkah|postur|pose|berjejer|berjajar|kaku/i.test(q);
  const env = /ruang|lingkungan|rumah|interior|dapur|denah|koridor|lorong|arsitektur|latar belakang|background|berjejer|berjajar/i.test(q);
  const light = /cahaya|lampu|bayangan|gelap|terang|kusam|lighting|pucat|shading|warna/i.test(q);
  const comp = /komposit|composit|kabut|kusam|layer|masking|bocor|halo tepi|blur|tertutup|kontras|menimpa/i.test(q);
  const explicit = /visual|gambar|tampilan|desain|ilustrasi|art director|artistik|artistic qa|siluet/i.test(q);
  const volume = /\b(motor|mobil|sepeda|kendaraan|helm|meja|kursi|sofa|lemari|rak|ranjang|laptop|gelas|pintu)(nya)?\b|\b3d\b|volume|ketebalan/i.test(q);
  const flat = /gepeng|pipih|karton|seperti kertas|kayak kertas/i.test(q);
  const camera = /kamera|\bpov\b|parallax|menoleh|dolly|orbit|perspektif/i.test(q);
  const moving = /berjalan|melangkah|bangkit|berdiri|turun dari|naik ke|menoleh|bergerak|animasi|berputar|menuju/i.test(q);
  const choose = /\b(2d|2\.5d|3d)\b/i.test(q);
  const spatial = volume || flat || camera || choose;
  const audio = roles.has('Sound') && /musik|audio|suara|\bvo\b|sfx|foley|noise|intonasi/i.test(q);
  if (audio && !explicit && !flat && !choose && !face && !body && !light && !comp && !/gerakan|animasi|kamera|menembus|berjejer|berjajar|pencahayaan/i.test(q))
    return ['Sutradara',...(/\bvo\b|intonasi|narasi|dialog/i.test(q)?['Acting Coach']:[]),'Sound',...(roles.has('QA') && /audit|review|evaluasi|\bqa\b/i.test(q)?['QA']:[])];
  const full = all || /audit (visual )?(penuh|menyeluruh|keseluruhan)/i.test(q);
  if (!(spatial || full || face || body || rig || env || light || comp || explicit ||
        roles.has('Technical Artist') || roles.has('Layart') || roles.has('Visdev') ||
        /jelek|aneh|hambar|datar|kurang bagus|tidak natural|nggak natural/i.test(q))) return [...roles];
  add('Art Director');
  if (full || body || face) add('Character Designer','Visdev');
  if (full || env) add('Environment Designer','Layart','Visdev');
  if (full || rig || (face && /rusak|berubah bentuk/i.test(q))) add('Character Rigging Artist','Animator');
  if (full || face) add('Facial Animation Specialist','Acting Coach','Animator');
  if (full || light) add('Lighting Artist','Visdev');
  if (full || comp) add('Compositing Artist');
  if (full || spatial) add('Spatial Geometry Specialist','Spatial QA','Layart');
  if (full || volume || flat || choose) add('3D Modeling Artist','Technical Artist','Stylized Rendering Artist');
  if (full || camera || (volume && moving)) add('Virtual Cinematographer','Layart');
  if (full || (spatial && moving)) add('Technical Animation Specialist','Animator');
  add('Artistic QA','QA');
  return ['Sutradara','Art Director',...[...roles].filter(r=>r!=='Sutradara' && r!=='Art Director')];
}
