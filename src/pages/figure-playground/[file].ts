import { page } from '../../../experiments/figure-lab/page.mjs';

export function getStaticPaths() {
  return process.env.BLOG_PREVIEW === '1' ? [{ params: { file: 'index.html' } }] : [];
}

export function GET() {
  return new Response(page(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
