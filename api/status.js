// Vercel Function: cek status tagihan QRIS.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const key = process.env.DIPAYUK_API_KEY;
  if (!key) return res.status(500).json({ error: 'DIPAYUK_API_KEY belum diisi di Vercel.' });

  const id = String(req.query.id || '');
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return res.status(400).json({ error: 'ID tidak valid.' });

  const url = new URL('https://www.dipayuk.com/api/status');
  url.searchParams.set('apikey', key);
  url.searchParams.set('id', id);

  try {
    const r = await fetch(url);
    res.status(r.status).json(await r.json());
  } catch {
    res.status(502).json({ error: 'Gagal menghubungi dipayuk. Coba lagi.' });
  }
};
