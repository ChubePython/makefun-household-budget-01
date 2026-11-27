// Hand-rolled SVG charts — pure string builders, no DOM, no libraries.
// Every function returns an SVG string; tests in tests/charts.test.mjs
// check the math (slices sum to 100%, bars scale to the max, line points
// stay inside the box). Colors come from the category list in data.js.
import { clampPct, escapeHtml } from './format.js';

// Donut of spending by category. rows: [{name, color, value}]
export function donut(rows, size = 220, thickness = 34) {
  const total = rows.reduce((s, r) => s + r.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e5e0d5" stroke-width="${thickness}"/><text x="${cx}" y="${cy}" text-anchor="middle" dy=".35em" font-size="15" fill="#6b7280">No data</text></svg>`;
  }
  let offset = 0.25; // start at 12 o'clock
  const slices = rows
    .filter((r) => r.value > 0)
    .map((row) => {
      const frac = row.value / total;
      const len = Math.max(frac * c - 2, 0.5);
      const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${row.color}" stroke-width="${thickness}" stroke-dasharray="${len.toFixed(2)} ${(c - len).toFixed(2)}" stroke-dashoffset="${(-offset * c).toFixed(2)}"><title>${row.name}: ${row.pct}%</title></circle>`;
      offset += frac;
      return el;
    })
    .join('');
  const center = `<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="13" fill="#6b7280">Spent</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="19" font-weight="700" fill="#1f2937">$${Math.round(total).toLocaleString('en-US')}</text>`;
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${slices}${center}</svg>`;
}

// Horizontal bars for budget use. rows: [{name, used, limit, color, over}]
export function budgetBars(rows) {
  return rows
    .map((row) => {
      const pct = clampPct(row.pct);
      const bar = row.over ? '#b8455a' : (row.color ?? '#94a3b8');
      return `<div class="bbar"><div class="bbar-top"><span>${escapeHtml(row.name ?? '')}</span><span><strong>$${Math.round(row.used).toLocaleString('en-US')}</strong> of $${Math.round(row.limit).toLocaleString('en-US')}</span></div><div class="bbar-track"><div class="bbar-fill" style="width:${pct.toFixed(1)}%;background:${bar}"></div></div><div class="bbar-sub">${row.over ? `Over by $${Math.round(row.used - row.limit).toLocaleString('en-US')}` : `${Math.round(row.pct)}% used · $${Math.round(row.limit - row.used).toLocaleString('en-US')} left`}</div></div>`;
    })
    .join('');
}

// Vertical bars: monthly income vs spending. rows: [{label, income, spending}]
export function monthBars(rows, height = 180) {
  const max = Math.max(1, ...rows.flatMap((r) => [r.income, r.spending]));
  const w = 560;
  const gap = 14;
  const bw = (w - gap * (rows.length - 1)) / rows.length;
  const pad = 26;
  const inner = height - pad;
  let out = `<svg viewBox="0 0 ${w} ${height}" role="img" aria-label="Monthly income versus spending">`;
  rows.forEach((row, i) => {
    const x = i * (bw + gap);
    const ih = Math.max(2, (row.income / max) * inner);
    const sh = Math.max(2, (row.spending / max) * inner);
    const half = bw / 2 - 2;
    out += `<rect x="${x.toFixed(1)}" y="${(height - pad - ih).toFixed(1)}" width="${half.toFixed(1)}" height="${ih.toFixed(1)}" rx="3" fill="#2f6b4f"><title>${row.label} income $${Math.round(row.income).toLocaleString('en-US')}</title></rect>`;
    out += `<rect x="${(x + half + 4).toFixed(1)}" y="${(height - pad - sh).toFixed(1)}" width="${half.toFixed(1)}" height="${sh.toFixed(1)}" rx="3" fill="#c2703d"><title>${row.label} spending $${Math.round(row.spending).toLocaleString('en-US')}</title></rect>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#6b7280">${row.label}</text>`;
  });
  out += '</svg>';
  return out;
}

// Simple savings-rate line over months. points: [{label, rate}]
export function savingsLine(points, width = 560, height = 150) {
  const pad = 28;
  const max = Math.max(10, ...points.map((p) => p.rate));
  const min = Math.min(0, ...points.map((p) => p.rate));
  const span = max - min || 1;
  const x = (i) => pad + (i * (width - pad * 2)) / Math.max(1, points.length - 1);
  const y = (v) => pad / 2 + ((max - v) / span) * (height - pad);
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.rate).toFixed(1)}`).join(' ');
  const dots = points
    .map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.rate).toFixed(1)}" r="4" fill="#2f6b4f"><title>${p.label}: ${Math.round(p.rate)}% saved</title></circle>`)
    .join('');
  const labels = points
    .map((p, i) => `<text x="${x(i).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="11" fill="#6b7280">${p.label}</text>`)
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Savings rate by month"><path d="${d}" fill="none" stroke="#2f6b4f" stroke-width="2.5" stroke-linejoin="round"/>${dots}${labels}</svg>`;
}
