// Mengubah teks Markdown dari AI menjadi kartu HTML yang rapi (tanpa tanda # dan *)
(function () {
  const WARNA = ['#ff8a2b', '#e63946', '#2a9d8f', '#4c6ef5', '#b58cff'];
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Format tebal/miring, lalu bersihkan sisa simbol
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*+/g, '')
      .replace(/`/g, '');
  }

  window.renderAI = function (teks) {
    const bagian = [];
    let sek = null, para = [], daftar = null;
    const mulai = (judul) => { tutup(); sek = { judul, isi: [] }; bagian.push(sek); };
    const pastikan = () => { if (!sek) { sek = { judul: '', isi: [] }; bagian.push(sek); } };
    const tutupPara = () => { if (para.length) { pastikan(); sek.isi.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
    const tutupDaftar = () => { if (daftar) { pastikan(); sek.isi.push(`<${daftar.tag} class="ai-${daftar.tag}">` + daftar.item.map((i) => '<li>' + inline(i) + '</li>').join('') + `</${daftar.tag}>`); daftar = null; } };
    function tutup() { tutupPara(); tutupDaftar(); }

    String(teks || '').replace(/\r/g, '').split('\n').forEach((raw) => {
      const g = raw.trim();
      if (!g) { tutupPara(); return; }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(g)) { tutup(); return; }
      let m = g.match(/^#{1,6}\s+(.*)$/) || g.match(/^\*\*(.+?)\*\*:?$/);
      if (m) { mulai(m[1].replace(/\*\*/g, '')); return; }
      m = g.match(/^[*\-•]\s+(.*)$/);
      if (m) { tutupPara(); if (!daftar || daftar.tag !== 'ul') { tutupDaftar(); daftar = { tag: 'ul', item: [] }; } daftar.item.push(m[1]); return; }
      m = g.match(/^\d+[.)]\s+(.*)$/);
      if (m) { tutupPara(); if (!daftar || daftar.tag !== 'ol') { tutupDaftar(); daftar = { tag: 'ol', item: [] }; } daftar.item.push(m[1]); return; }
      tutupDaftar(); para.push(g);
    });
    tutup();

    return '<div class="ai-out">' + bagian.map((b, i) => {
      const w = WARNA[i % WARNA.length];
      const nomor = (b.judul.match(/^(\d+)[.)]\s*/) || [])[1];
      const judul = b.judul.replace(/^\d+[.)]\s*/, '');
      const kepala = b.judul ? `<div class="ai-head"><span class="ai-badge">${nomor || i + 1}</span><span>${inline(judul)}</span></div>` : '';
      return `<section class="ai-sec" style="--c:${w}">${kepala}${b.isi.join('')}</section>`;
    }).join('') + '</div>';
  };

  window.aiMuat = (el) => { el.innerHTML = '<div class="ai-loading"><span class="ai-spin"></span>AI sedang menganalisis hasil Anda...</div>'; };
  window.aiGalat = (el, pesan) => { el.innerHTML = '<div class="ai-err"></div>'; el.firstChild.textContent = 'Gagal: ' + pesan; };
})();
