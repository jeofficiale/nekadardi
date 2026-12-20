import { ImageResponse } from '@vercel/og';

export const config = { runtime: 'edge' };

const FONT = 'https://cdn.jsdelivr.net/fontsource/fonts/rubik@latest/';
let fontsP;
function loadFonts() {
  if (!fontsP) {
    const files = [
      ['latin-500-normal.woff', 500], ['latin-ext-500-normal.woff', 500],
      ['latin-800-normal.woff', 800], ['latin-ext-800-normal.woff', 800],
    ];
    fontsP = Promise.all(files.map(([f, weight]) =>
      fetch(FONT + f).then((r) => {
        if (!r.ok) throw new Error('font');
        return r.arrayBuffer();
      }).then((data) => ({ name: 'Rubik', data, weight, style: 'normal' }))
    )).catch(() => { fontsP = null; return []; });
  }
  return fontsP;
}

// Küçük yardımcı: JSX olmadan eleman kurar.
const h = (type, style, ...children) => ({
  type,
  props: { style, children: children.length === 1 ? children[0] : children },
});

const TITLES = [
  [8500, 'Enflasyon Kahini'],
  [6500, 'Pazar Esnafı Kadar Bilgili'],
  [4500, 'Ortalama Vatandaş'],
  [2500, 'Zam Haberlerini Görmezden Gelen'],
  [0, 'Hâlâ 2005’te Yaşıyor'],
];
const COLORS = { y: '#5fd170', s: '#f2c14e', k: '#ff6b6b' };
const tl = (n) => n.toLocaleString('tr-TR');

function resultCard(n, p, g) {
  const title = TITLES.find(([min]) => p >= min)[1];
  const squares = g.split('').map((c) =>
    h('div', { width: 52, height: 52, borderRadius: 12, background: COLORS[c], marginRight: 10 })
  );
  return h('div', {
    width: 1200, height: 630, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    background: '#2b1709', color: '#fffaf1', padding: '56px 72px', fontFamily: 'Rubik',
  },
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
      h('div', { display: 'flex', fontSize: 40, fontWeight: 800 },
        'Ne Kadardı?',
        n > 0 ? h('span', { color: '#f2b23e', marginLeft: 14 }, '#' + n) : h('span', { color: '#c9ad8a', marginLeft: 14, fontWeight: 500 }, '· serbest oyun')
      ),
      h('div', { fontSize: 30, fontWeight: 800, color: '#f2b23e' }, 'nekadardi.vercel.app')
    ),
    h('div', { display: 'flex', flexDirection: 'column' },
      h('div', { display: 'flex', alignItems: 'flex-end' },
        h('div', { fontSize: 150, fontWeight: 800, color: '#ff5a5f', lineHeight: 1 }, tl(p)),
        h('div', { fontSize: 52, fontWeight: 800, color: '#c9ad8a', marginLeft: 16, marginBottom: 16 }, '/ 10.000')
      ),
      h('div', { fontSize: 50, fontWeight: 800, color: '#f2b23e', marginTop: 10 }, title)
    ),
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
      h('div', { display: 'flex' }, ...(squares.length ? squares : [h('div', {}, '')])),
      h('div', { fontSize: 36, fontWeight: 800 }, 'Sen kaç alırsın?')
    )
  );
}

function introCard() {
  return h('div', {
    width: 1200, height: 630, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center',
    background: '#f2b23e', color: '#2b1709', padding: '64px 80px', fontFamily: 'Rubik',
  },
    h('div', { display: 'flex', alignSelf: 'flex-start', background: '#c8232b', color: '#fff', fontSize: 28, fontWeight: 800, borderRadius: 999, padding: '8px 24px' }, 'Her gün 10 yeni soru'),
    h('div', { fontSize: 128, fontWeight: 800, lineHeight: 1, marginTop: 24 }, 'Ne Kadardı?'),
    h('div', { fontSize: 40, fontWeight: 500, marginTop: 20, maxWidth: 900 }, 'Simit, benzin, dolar, iPhone… Geçmişte kaç TL’ydi, hatırlıyor musun?'),
    h('div', { display: 'flex', alignSelf: 'flex-start', background: '#2b1709', color: '#fffaf1', fontSize: 34, fontWeight: 800, borderRadius: 18, padding: '14px 26px', marginTop: 34 }, 'nekadardi.vercel.app')
  );
}

export default async function handler(req) {
  const q = new URL(req.url).searchParams;
  const p = Number(q.get('p'));
  const n = Math.max(0, Math.min(99999, parseInt(q.get('n'), 10) || 0));
  const g = (q.get('g') || '').replace(/[^yks]/g, '').slice(0, 10);
  const hasScore = q.has('p') && Number.isFinite(p) && p >= 0 && p <= 10000;
  const fonts = await loadFonts();
  return new ImageResponse(hasScore ? resultCard(n, Math.round(p), g) : introCard(), {
    width: 1200,
    height: 630,
    fonts,
    headers: { 'cache-control': 'public, max-age=86400, immutable' },
  });
}
