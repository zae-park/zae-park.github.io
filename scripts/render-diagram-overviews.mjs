import fs from 'node:fs';
import layouts from '../editorial/visuals/diagrams/overview-layouts.mjs';

const width = 760;
const cardHeight = 62;
const color = '#24588d';
const exception = '#995622';
const escape = value => value.replace(/[&<>"]/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

function text(value, x, y, size, { bold = false, anchor = 'middle', fill = '#213650' } = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold ? '700' : '400'}" text-anchor="${anchor}" fill="${fill}">${escape(value)}</text>`;
}

function rect(x, y, w, h, fill, stroke) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}"/>`;
}

function connector(points, label, x, y, dashed, anchor) {
  const stroke = dashed ? exception : color;
  const d = points.map(([px, py], i) => `${i ? 'L' : 'M'}${px} ${py}`).join(' ');
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.65" stroke-linejoin="round"${dashed ? ' stroke-dasharray="5 4"' : ''} marker-end="url(#${dashed ? 'exception' : 'arrow'})"/>`
    + (label ? text(label, x, y, 12, { bold: true, anchor, fill: stroke }) : '');
}

function direct(cards, from, to, label = '', dashed = false) {
  const [x, y, w] = cards[from];
  const [tx, ty, tw] = cards[to];
  if (y === ty) {
    const [a, b] = x < tx ? [x + w, tx] : [x, tx + tw];
    return connector([[a, y + 31], [b, y + 31]], label, (a + b) / 2, y + 24, dashed);
  }
  const cx = (Math.max(x, tx) + Math.min(x + w, tx + tw)) / 2;
  if (cx <= Math.max(x, tx)) throw new Error(`Connector ${from}→${to} requires explicit routing`);
  const [a, b] = y < ty ? [y + cardHeight, ty] : [y, ty + cardHeight];
  return connector([[cx, a], [cx, b]], label, cx + 9, (a + b) / 2 + 4, dashed, 'start');
}

for (const [id, figure] of Object.entries(layouts)) {
  const { title, height, cards, arrows, paths = [], panels = [], notes = [] } = figure;
  const output = [
    text(title, 25, 38, 22, { bold: true, anchor: 'start' }),
    ...panels.flatMap(([x, y, w, h, name]) => [
      rect(x, y, w, h, '#f1f5fa', '#dae4ef'),
      text(name, x + 15, y + 25, 15, { bold: true, anchor: 'start' }),
    ]),
    ...arrows.map(arrow => direct(cards, ...arrow)),
    ...paths.map(path => connector(...path)),
    ...Object.values(cards).flatMap(([x, y, w, heading, body, tone]) => [
      rect(x, y, w, cardHeight, tone === 'main' ? '#e9f2ff' : tone === 'note' ? '#fff7ed' : '#fff', tone === 'main' ? '#779bc5' : '#bdcddd'),
      text(heading, x + w / 2, y + 25, 14, { bold: true }),
      text(body, x + w / 2, y + 46, 12),
    ]),
    ...notes.map(([x, y, value]) => text(value, x, y, 13, { anchor: 'start' })),
  ];
  fs.writeFileSync(`source/diagrams/zae-vis-phase0/${id}-overview-layout.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
<title id="title">${escape(title)}</title>
<defs>
  <marker id="arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4 0 8Z" fill="${color}"/></marker>
  <marker id="exception" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4 0 8Z" fill="${exception}"/></marker>
</defs>
<rect width="${width}" height="${height}" fill="#fff"/>
<g font-family="Noto Sans CJK KR, Malgun Gothic, Apple SD Gothic Neo, sans-serif">
${output.join('\n')}
</g>
</svg>\n`);
}
