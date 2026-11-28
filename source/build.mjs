import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const origin = 'https://retalyt.com';
const locales = [
  { lang: 'pt-BR', path: '/', label: 'Português', badge: 'PT', og: 'pt_BR' },
  { lang: 'en', path: '/en/', label: 'English', badge: 'EN', og: 'en_US' },
  { lang: 'es', path: '/es/', label: 'Español', badge: 'ES', og: 'es_ES' },
  { lang: 'fr', path: '/fr/', label: 'Français', badge: 'FR', og: 'fr_FR' },
  { lang: 'de', path: '/de/', label: 'Deutsch', badge: 'DE', og: 'de_DE' },
];
const template = readFileSync(new URL('page.html', import.meta.url), 'utf8');
const copy = JSON.parse(readFileSync(new URL('copy.json', import.meta.url), 'utf8'));

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const alternateLinks = [...locales, { lang: 'x-default', path: '/' }];

function languagePicker(locale) {
  const options = locales.map(({ lang, path, label }) =>
    `<option value="${path}" lang="${lang}"${lang === locale.lang ? ' selected' : ''}>${label}</option>`
  ).join('');
  return `<div class="language-picker">
    <span class="language-face" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
      <span>${locale.badge}</span>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
    </span>
    <select id="language" aria-label="${escapeHtml(copy.language_label[locale.lang])}">${options}</select>
  </div>`;
}

for (const locale of locales) {
  const generated = {
    html_lang: locale.lang,
    canonical: origin + locale.path,
    alternates: alternateLinks.map(({ lang, path }) =>
      `<link rel="alternate" hreflang="${lang}" href="${origin}${path}">`
    ).join('\n  '),
    og_locale: locale.og,
    og_alternates: locales.filter(item => item !== locale).map(({ og }) =>
      `<meta property="og:locale:alternate" content="${og}">`
    ).join('\n  '),
    language_picker: languagePicker(locale),
  };
  const page = template.replace(/{{(\w+)}}/g, (_, key) => {
    if (Object.hasOwn(generated, key)) return generated[key];
    const value = copy[key]?.[locale.lang];
    if (!value) throw new Error(`Missing translation: ${locale.lang}/${key}`);
    return escapeHtml(value);
  });
  const folder = new URL(`..${locale.path}`, import.meta.url);
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL('index.html', folder), page);
}

const entries = locales.map(({ path }) => `  <url>
    <loc>${origin}${path}</loc>
${alternateLinks.map(alternate => `    <xhtml:link rel="alternate" hreflang="${alternate.lang}" href="${origin}${alternate.path}" />`).join('\n')}
  </url>`).join('\n');
writeFileSync(new URL('../sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`);
