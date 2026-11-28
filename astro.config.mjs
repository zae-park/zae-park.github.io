import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
const preview = process.env.BLOG_PREVIEW === '1';
export default defineConfig({
  site: 'https://zae-park.github.io',
  base: preview ? '/dev/' : '/',
  output: 'static',
  trailingSlash: 'always',
  outDir: preview ? './public-preview' : './dist',
  markdown: {remarkPlugins:[remarkMath],rehypePlugins:[rehypeKatex],shikiConfig:{themes:{light:'github-light',dark:'github-dark'},defaultColor:false}},
});
