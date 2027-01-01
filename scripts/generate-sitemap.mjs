// Builds the production sitemap from the rendered pages, so it lists exactly the
// indexable URLs: self-canonical, not noindex, not marked data-sitemap="exclude".
import fs from 'node:fs';
import {htmlPages} from './html-pages.mjs';
if(process.env.BLOG_PREVIEW==='1')process.exit(0); // DEV is noindex and has no sitemap.
const urls=htmlPages('dist').filter(p=>!p.noindex&&!p.sitemapExcluded&&p.canonical===p.url);
const body=urls.map(p=>`<url><loc>${p.url}</loc>${p.modified?`<lastmod>${p.modified}</lastmod>`:''}${p.alternates.map(([lang,href])=>`<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join('')}</url>`).join('\n');
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`);
console.log(`Sitemap: ${urls.length} URLs`);
