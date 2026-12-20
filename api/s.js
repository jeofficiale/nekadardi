export const config = { runtime: 'edge' };

const SITE = 'https://nekadardi.vercel.app';
const TITLES = [
  [8500, 'Enflasyon Kahini'],
  [6500, 'Pazar Esnafı Kadar Bilgili'],
  [4500, 'Ortalama Vatandaş'],
  [2500, 'Zam Haberlerini Görmezden Gelen'],
  [0, 'Hâlâ 2005’te Yaşıyor'],
];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Paylaşılan skor linki: X bu sayfanın etiketlerini okuyup kartı gösterir, insanlar ise ana sayfaya yönlenir.
export default function handler(req) {
  const q = new URL(req.url).searchParams;
  const n = Math.max(0, Math.min(99999, parseInt(q.get('n'), 10) || 0));
  const p = Math.max(0, Math.min(10000, Math.round(Number(q.get('p')) || 0)));
  const g = (q.get('g') || '').replace(/[^yks]/g, '').slice(0, 10);
  const title = TITLES.find(([min]) => p >= min)[1];
  const score = p.toLocaleString('tr-TR');
  const head = `Ne Kadardı?${n ? ' #' + n : ''} · ${score}/10.000`;
  const img = `${SITE}/api/og?n=${n}&p=${p}&g=${g}`;
  const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8">
<title>${esc(head)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(title)}. Sen kaç alırsın?">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ne Kadardı?">
<meta property="og:title" content="${esc(head)}">
<meta property="og:description" content="${esc(title)}. Geçmişteki fiyatları sen ne kadar hatırlıyorsun?">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${SITE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(head)}">
<meta name="twitter:description" content="${esc(title)}. Sen kaç alırsın?">
<meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0; url=/">
</head><body style="font-family:system-ui;background:#f2b23e;color:#2b1709;padding:40px">
<p><a href="/">Ne Kadardı?'ya git</a></p>
</body></html>`;
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}
