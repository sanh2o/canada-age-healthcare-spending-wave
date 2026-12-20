import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateProvince } from '../web/js/model.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'web/data/provinces.json'), 'utf8'));

const header = 'id,province,pc_2024_cad,demo_2040_pct,total_2040_pct,budget_2024_b,budget_2040_b,workers_per_85_2040';
const lines = [header];
for (const p of data.provinces) {
  const r = evaluateProvince(p, data.age_bands, { targetYear: 2040, realInflationPctYr: 1.5 });
  lines.push([
    p.id, `"${p.name}"`, r.pc2024, r.demoPctIncrease.toFixed(1), r.totalPctIncrease.toFixed(1),
    r.budget2024B.toFixed(2), r.budgetTotalB.toFixed(2), r.workersPer85_T.toFixed(1),
  ].join(','));
}
fs.writeFileSync(path.join(root, 'results/results.csv'), lines.join('\n') + '\n', 'utf8');

const bc = evaluateProvince(data.provinces.find((p) => p.id === 'BC'), data.age_bands, { targetYear: 2040, realInflationPctYr: 0 });
const md = [
  '# Results — The Silver Tsunami Curve: Canada’s Age-Spending Wave',
  '',
  `- Provinces modeled: **${data.provinces.length}** (stylized public-report relative age-spending ratios only)`,
  `- BC pure demographic pressure by 2040 (0% medical inflation): **+${bc.demoPctIncrease.toFixed(1)}%** per capita`,
  '',
].join('\n');
fs.writeFileSync(path.join(root, 'results/RESULTS.md'), md, 'utf8');
console.log(`Wrote ${data.provinces.length} province rows to results/results.csv and results/RESULTS.md`);
