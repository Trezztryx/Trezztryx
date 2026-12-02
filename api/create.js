// Vercel Function: membuat QRIS lewat API dipayuk.
// API key dibaca dari Environment Variable DIPAYUK_API_KEY dan tidak pernah dikirim ke browser.
const MAX_AMOUNT = 10000000;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan metode POST.' });

  const key = process.env.DIPAYUK_API_KEY;
  if (!key) return res.status(500).json({ error: 'DIPAYUK_API_KEY belum diisi di Vercel.' });

  const { amount, note } = req.body || {};
  const n = Number(amount);
  if (!Number.isInteger(n) || n < 1 || n > MAX_AMOUNT)
    return res.status(400).json({ error: 'Nominal harus bilangan bulat, 1 sampai 10.000.000.' });

  const url = new URL('https://www.dipayuk.com/api/create');
  url.searchParams.set('apikey', key);
  url.searchParams.set('amount', n);
  url.searchParams.set('ref', 'QR-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase());
  if (note) url.searchParams.set('note', String(note).slice(0, 100));
  url.searchParams.set('qris_type', 'qris');

  try {
    const r = await fetch(url);
    res.status(r.status).json(await r.json());
  } catch {
    res.status(502).json({ error: 'Gagal menghubungi dipayuk. Coba lagi.' });
  }
};
