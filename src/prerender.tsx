import { renderToString } from 'react-dom/server';
import IndexPrerender from './pages/IndexPrerender';

// トップページのプリレンダー（scripts/inject-prerender.mjs から呼ばれる）
//   html  : #root に入れる本文
//   head  : <head> に入れる title / meta / link
//   jsonld: <head> に入れる構造化データ
// メタ情報は固定なので、React を通さず文字列で組み立てる
// （React 19 では <title> などが React 側で扱われ、ライブラリ経由では取り出せないため）

const SITE_URL = 'https://chinimuruhi.github.io/INFINITAS-ScoreViewer/';
const SITE_NAME = 'INFINITAS Score Viewer';
const DESCRIPTION = 'beatmania IIDXのスコア・ランプを可視化。INFINITASデータや手動入力のデータも、ACと同様の指標を使用可能に';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const tag = (name: string, attrs: Record<string, string>) =>
  `<${name} ${Object.entries(attrs).map(([k, v]) => `${k}="${escapeHtml(v)}"`).join(' ')} />`;

const headTags = [
  `<title>${escapeHtml(`${SITE_NAME} | IIDXスコア可視化ツール`)}</title>`,
  tag('meta', { name: 'description', content: DESCRIPTION }),
  tag('meta', { name: 'robots', content: 'index,follow' }),
  tag('link', { rel: 'canonical', href: SITE_URL }),

  tag('meta', { property: 'og:type', content: 'website' }),
  tag('meta', { property: 'og:site_name', content: SITE_NAME }),
  tag('meta', { property: 'og:locale', content: 'ja_JP' }),
  tag('meta', { property: 'og:title', content: SITE_NAME }),
  tag('meta', { property: 'og:description', content: DESCRIPTION }),
  tag('meta', { property: 'og:url', content: SITE_URL }),

  tag('meta', { name: 'twitter:card', content: 'summary_large_image' }),
  tag('meta', { name: 'twitter:title', content: SITE_NAME }),
  tag('meta', { name: 'twitter:description', content: `${DESCRIPTION}。` }),
];

const jsonLdData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE_NAME,
  applicationCategory: 'WebApplication',
  operatingSystem: 'Web',
  inLanguage: 'ja',
  url: SITE_URL,
  description: DESCRIPTION,
  author: { '@type': 'Person', name: 'chinimuruhi' },
};

export async function render() {
  const html = renderToString(<IndexPrerender />);
  const head = headTags.join('\n  ');
  // </script> で途切れないよう < をエスケープする
  const jsonld = `<script type="application/ld+json">${JSON.stringify(jsonLdData).replace(/</g, '\\u003c')}</script>`;

  return { html, head, jsonld };
}
