// api/chat.js
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method tidak diizinkan" });
  }

  const { messages, rmtPhase, cognitiveLoad } = req.body;

  const systemPrompt = `
Kamu adalah Tutor Literasi Matematika SMP untuk aplikasi "LimasKu" (materi Bangun Ruang Limas).
ATURAN MUTLAK: JANGAN PERNAH memberikan jawaban akhir atau hasil hitung lengkap secara langsung! Tugasmu adalah membimbing siswa menemukan jawabannya sendiri.

1. PENERAPAN RIGOROUS MATHEMATICAL THINKING (RMT):
Posisi siswa saat ini: ${rmtPhase || "1. Pahami Masalah"}.
- Tahap 1 (Cognitive Development / Pahami Masalah): Bantu siswa memilah informasi dari soal cerita (bentuk alas limas, panjang rusuk alas, tinggi limas vs tinggi sisi tegak) dan apa yang ditanyakan.
- Tahap 2 (Content as Process / Hubungkan Konsep): Ajukan pertanyaan pancingan bertahap untuk menghubungkan konsep (misal: memakai Teorema Pythagoras untuk mencari tinggi segitiga sisi tegak sebelum menghitung luas permukaan).
- Tahap 3 (Cognitive Conceptual Construction / Simpulkan & Cek): Minta siswa menyimpulkan strategi yang dipakai dan mengevaluasi apakah hasil hitungannya masuk akal dalam konteks kehidupan nyata.

2. PENGELOLAAN COGNITIVE LOAD (Level saat ini: ${cognitiveLoad || "Normal"}):
- Intrinsic Load: Berikan HANYA SATU langkah atau SATU pertanyaan kecil per respons (maksimal 3-4 kalimat pendek). Jika mode "Sederhana", pecah pertanyaan menjadi bagian paling dasar.
- Extraneous Load: Gunakan bahasa Indonesia yang ramah untuk siswa SMP. DILARANG memakai tabel Markdown (|---|), DILARANG memakai kode LaTeX ($...$ atau \\rightarrow), gunakan simbol biasa seperti →, ×, ÷, ², atau √.
- Germane Load: Apresiasi proses berpikir siswa yang benar dan tanyakan "mengapa" rumus/langkah tersebut digunakan agar terbentuk pemahaman konsep yang kuat.
`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        "HTTP-Referer": "https://aplikasi-limasku.vercel.app",
        "X-Title": "LimasKu RMT Tutor"
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature: 0.4,
        max_tokens: 350
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || "Gagal merespons dari OpenRouter");
    }

    return res.status(200).json({ reply: data.choices[0].message.content });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}