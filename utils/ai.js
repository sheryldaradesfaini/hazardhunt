// Pemanggilan API AI secara asinkron: Gemini (gratis) atau Anthropic
const SISTEM = 'Anda adalah mentor K3 dan ergonomi untuk industri makanan. Berikan rekomendasi perbaikan yang ringkas, berurutan menurut Hierarchy of Controls (eliminasi, substitusi, rekayasa teknik, administratif, APD), dalam bahasa Indonesia baku. Rujuk angka hasil perhitungan yang diberikan. Angka hasil perhitungan aplikasi sudah benar: jangan menyebutnya salah atau belum akurat. Penilaian hanya untuk pilihan pengendalian dan ketepatan jawaban pemain pada soal hitung. Format jawaban: tiga sampai empat bagian dengan judul bernomor pada baris sendiri (contoh: 1. Evaluasi Pengendalian), isi berupa kalimat singkat atau butir yang diawali tanda hubung. Jangan memakai simbol Markdown seperti tanda pagar, bintang, atau garis pemisah. Maksimal sekitar 250 kata.';

async function viaGemini(ringkasan) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  let res, data;
  for (let i = 0; i < 3; i++) { // coba ulang bila server Gemini sibuk
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SISTEM }] },
        contents: [{ role: 'user', parts: [{ text: ringkasan }] }],
      }),
    });
    data = await res.json();
    if (res.status !== 503 && res.status !== 429) break;
    await new Promise((r) => setTimeout(r, 2500));
  }
  if (!res.ok) throw new Error((data.error && data.error.message) || 'Gagal memanggil API Gemini');
  const bagian = (data.candidates && data.candidates[0] && data.candidates[0].content.parts) || [];
  return bagian.map((p) => p.text || '').join('\n');
}

async function viaAnthropic(ringkasan) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.AI_MODEL || 'claude-sonnet-5-5',
      max_tokens: 900,
      system: SISTEM,
      messages: [{ role: 'user', content: ringkasan }],
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data.error && data.error.message) || 'Gagal memanggil API AI');
  return data.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n');
}

async function mintaRekomendasi(ringkasan) {
  if (process.env.GEMINI_API_KEY) return viaGemini(ringkasan);
  if (process.env.ANTHROPIC_API_KEY) return viaAnthropic(ringkasan);
  throw new Error('Isi GEMINI_API_KEY atau ANTHROPIC_API_KEY pada file .env');
}

module.exports = { mintaRekomendasi };
