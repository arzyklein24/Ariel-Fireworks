// Server only: the secret key never reaches the browser.
const URL_ = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY;
const ADMIN = process.env.ADMIN_KEY;

async function sb(path, opt = {}) {
  const headers = { apikey: KEY, ...opt.headers };
  if (KEY.startsWith('eyJ')) headers.Authorization = 'Bearer ' + KEY;
  const r = await fetch(URL_ + path, { ...opt, headers });
  const text = await r.text();
  if (!r.ok) throw new Error(text);
  return text ? JSON.parse(text) : null;
}

async function upload(dataUrl) {
  const name = Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg';
  await sb('/storage/v1/object/fireworks/' + name, {
    method: 'POST',
    headers: { 'Content-Type': 'image/jpeg' },
    body: Buffer.from(dataUrl.split(',')[1], 'base64'),
  });
  return URL_ + '/storage/v1/object/public/fireworks/' + name;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !KEY || !ADMIN) return res.status(500).json({ error: 'Missing environment variables in Vercel.' });
  try {
    const table = '/rest/v1/fireworks_items';
    if (req.method === 'GET') return res.json(await sb(table + '?select=*&order=id.asc'));
    if (req.headers['x-admin-key'] !== ADMIN) return res.status(401).json({ error: 'Wrong staff key.' });
    const id = Number(req.query.id);
    if (req.method === 'DELETE' && id) {
      await sb(table + '?id=eq.' + id, { method: 'DELETE' });
      return res.json({ ok: true });
    }
    if (req.method !== 'POST' && !(req.method === 'PUT' && id)) return res.status(405).json({ error: 'Not allowed.' });
    const { name, category, price, image } = req.body || {};
    if (!name || !category || !price) return res.status(400).json({ error: 'Name, category and price are required.' });
    const row = { name, category, price: String(price), image_url: image || '' };
    if (row.image_url.startsWith('data:image/jpeg;base64,')) row.image_url = await upload(row.image_url);
    await sb(table + (id ? '?id=eq.' + id : ''), {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row),
    });
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Database error. Check the Vercel logs.' });
  }
};
