import fs from 'node:fs';

const sourceDir = 'editorial/visuals/diagrams';
const outputDir = 'source/diagrams/zae-vis-phase0';
const figures = JSON.parse(fs.readFileSync(`${sourceDir}/panels.json`, 'utf8'));
const width = 940;
const rowHeight = 92;
const font = 'Noto Sans CJK KR, Malgun Gothic, Apple SD Gothic Neo, sans-serif';

const escape = value => value.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character]);

function measure(value, size) {
  return [...value].reduce((sum, char) => {
    const relativeWidth = /[가-힣]/.test(char) ? 1
      : /[MWmw]/.test(char) ? 0.95
      : /[ilI.,:;|· ]/.test(char) ? 0.36
      : 0.64;
    return sum + size * relativeWidth;
  }, 0);
}

function wrap(value, available, size) {
  const lines = [];
  let line = '';
  for (const word of value.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (measure(candidate, size) <= available) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const char of word) {
      if (measure(line + char, size) > available) {
        lines.push(line);
        line = '';
      }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function text(value, x, y, size, color, { weight = 400, anchor = 'middle' } = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${escape(value)}</text>`;
}

function rect(x, y, w, h, fill, stroke) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}"/>`;
}

function readGraph(id) {
  const dot = fs.readFileSync(`${sourceDir}/${id}.dot`, 'utf8');
  const title = dot.match(/labelloc=t, label="([^"]+)"/)[1];
  const nodes = new Map([...dot.matchAll(/^(\w+) \[label=<<TABLE([^\n]+)<\/TABLE>>\];/gm)]
    .map(([, key, markup]) => {
      const name = markup.match(/<B>([^<]+)<\/B>/)[1];
      const detail = markup.match(/COLOR="#526079">([^<]*)<\/FONT>/)?.[1] ?? '';
      return [key, { name, detail }];
    }));
  const edges = new Map([...dot.matchAll(/^(\w+)(?::\w+)? -> (\w+)(?::\w+)? \[label="([^"]*)"([^\n]*)\];/gm)]
    .map(([, from, to, label, attributes]) => [`${from} ${to}`, { label, alternate: attributes.includes('style=dashed') }]));
  return { title, nodes, edges };
}

function drawNode(ids, x, y, w, nodes) {
  const labels = ids.map(id => {
    const node = nodes.get(id);
    if (!node) throw new Error(`Unknown node ${id}`);
    return node;
  });
  const grouped = labels.length > 1;
  const name = labels.map(node => node.name).join(' / ');
  const detail = grouped && labels.every(node => node.detail === labels[0].detail)
    ? labels[0].detail
    : labels.map(node => node.detail).filter(Boolean).join(' / ');
  const titleSize = /^[A-Za-z][A-Za-z0-9_]+$/.test(name)
    ? Math.max(12, Math.min(17, Math.floor(17 * (w - 18) / measure(name, 17))))
    : 17;
  const titleLines = wrap(name, w - 18, titleSize);
  const detailLines = wrap(detail, w - 18, 14);
  const contentHeight = titleLines.length * 20 + detailLines.length * 17;
  if (contentHeight > 84) throw new Error(`Node text exceeds its box for ${name}`);
  const top = y + (rowHeight - contentHeight) / 2;
  return [
    rect(x, y, w, rowHeight, grouped ? '#eef4ff' : '#ffffff', '#bac8da'),
    ...titleLines.map((line, n) => text(line, x + w / 2, top + 15 + n * 20, titleSize, '#142642', { weight: 700 })),
    ...detailLines.map((line, n) => text(line, x + w / 2, top + titleLines.length * 20 + 13 + n * 17, 14, '#445570')),
  ].join('\n');
}

function drawEdge(edge, x, y, gap) {
  const color = edge.alternate ? '#9a501c' : '#2b5992';
  const end = x + gap;
  const center = x + gap / 2;
  const labels = wrap(edge.label, gap - 10, 14);
  return [
    `<path d="M${x} ${y} H${end - 8}" fill="none" stroke="${color}" stroke-width="2"${edge.alternate ? ' stroke-dasharray="6 4"' : ''}/>`,
    `<path d="M${end - 9} ${y - 4} L${end} ${y} L${end - 9} ${y + 4} Z" fill="${color}"/>`,
    ...labels.map((line, n) => text(line, center, y - 9 - (labels.length - 1 - n) * 16, 14, color, { weight: 600 })),
  ].join('\n');
}

function render(id, panels) {
  const { title, nodes, edges } = readGraph(id);
  const used = new Set();
  const displayed = new Set();
  let y = 58;
  const elements = [text(title, 23, 33, 24, '#142642', { weight: 700, anchor: 'start' })];

  function drawPath(path, x, y, available) {
    const gap = path.length === 4 ? 87 : path.length === 3 ? 120 : 112;
    const box = Math.min(360, (available - (path.length - 1) * gap) / path.length);
    let left = x + (available - path.length * box - (path.length - 1) * gap) / 2;
    path.forEach((step, index) => {
      const ids = step.split('+');
      ids.forEach(node => displayed.add(node));
      elements.push(drawNode(ids, left, y, box, nodes));
      if (index < path.length - 1) {
        const keys = ids.flatMap(from => path[index + 1].split('+').map(to => `${from} ${to}`));
        const connections = keys.map(key => {
          if (!edges.has(key) || used.has(key)) throw new Error(`${id}: invalid or repeated edge ${key}`);
          used.add(key);
          return edges.get(key);
        });
        const edge = connections[0];
        if (connections.some(other => (other.label && other.label !== edge.label) || other.alternate !== edge.alternate)) {
          throw new Error(`${id}: grouped edges must share a label`);
        }
        elements.push(drawEdge(edge, left + box, y + rowHeight / 2, gap));
      }
      left += box + gap;
    });
  }

  for (const [heading, paths] of panels) {
    const rows = [];
    for (const source of paths) {
      const path = source.split(' ');
      const previous = rows.at(-1);
      if (path.length === 2 && !source.includes('+') && previous?.length === 1 &&
          previous[0].length === 2 && !previous[0].join('').includes('+')) {
        previous.push(path);
      } else {
        rows.push([path]);
      }
    }
    const panelHeight = 53 + rows.length * (rowHeight + 13);
    elements.push(rect(15, y, width - 30, panelHeight, '#f3f6fb', '#d6dfed'));
    elements.push(text(heading, 33, y + 29, 18, '#254675', { weight: 700, anchor: 'start' }));
    rows.forEach((row, index) => {
      const top = y + 44 + index * (rowHeight + 13);
      const available = (width - 64 - (row.length - 1) * 24) / row.length;
      row.forEach((path, column) => drawPath(path, 32 + column * (available + 24), top, available));
    });
    y += panelHeight + 14;
  }
  if (used.size !== edges.size || displayed.size !== nodes.size) {
    throw new Error(`${id}: missing ${[...edges.keys()].filter(edge => !used.has(edge)).join(', ')}; nodes ${displayed.size}/${nodes.size}`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}" viewBox="0 0 ${width} ${y}" role="img" aria-labelledby="title">
<title id="title">${escape(title)}</title>
<rect width="${width}" height="${y}" fill="#ffffff"/>
<g font-family="${font}">${elements.join('\n')}</g>
</svg>\n`;
}

fs.mkdirSync(outputDir, { recursive: true });
for (const [id, panels] of Object.entries(figures)) {
  const version = ['v02', 'v03', 'v08'].includes(id) ? '-r2' : '';
  fs.writeFileSync(`${outputDir}/${id}${version}-panel-layout.svg`, render(id, panels));
}

await import("./render-diagram-overviews.mjs");
