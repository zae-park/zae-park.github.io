import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import publicAssets from './scripts/rehype-public-assets.mjs';
import tableScroll from './scripts/rehype-table-scroll.mjs';
const preview = process.env.BLOG_PREVIEW === '1';
export default defineConfig({
  site: 'https://zae-park.github.io',
  base: preview ? '/dev/' : '/',
  output: 'static',
  trailingSlash: 'always',
  outDir: preview ? './public-preview' : './dist',
  markdown: {remarkPlugins:[remarkMath],rehypePlugins:[rehypeKatex,tableScroll,[publicAssets,{base:preview?'/dev/':'/'}]],shikiConfig:{themes:{light:'github-light',dark:'github-dark'},defaultColor:false}},
});
