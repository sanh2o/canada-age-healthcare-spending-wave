import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { projectAgeShares, evaluateProvince } from '../web/js/model.js';

const data = JSON.parse(fs.readFileSync(new URL('../web/data/provinces.json', import.meta.url), 'utf8'));
const bc = data.provinces.find((p) => p.id === 'BC');
const nl = data.provinces.find((p) => p.id === 'NL');
const ab = data.provinces.find((p) => p.id === 'AB');

test('dataset enforces stylized public ratios license guard', () => {
  assert.equal(data.license_guard, 'public_stylized_ratios_only');
  assert.equal(data.provinces.length, 8);
  assert.equal(data.age_bands.length, 8);
});

test('85+ ratio is >= 10x young-adult baseline', () => {
  const b85 = data.age_bands.find((b) => b.id === '85+');
  assert.ok(b85.ratio >= 10);
});

test('projected age shares always sum to 1.0 identically', () => {
  for (const yr of [2024, 2030, 2040, 2045]) {
    const bs = projectAgeShares(bc, data.age_bands, yr, 0.5);
    const s = bs.reduce((acc, b) => acc + b.share, 0);
    assert.ok(Math.abs(s - 1.0) < 1e-9, `yr=${yr} sum=${s}`);
  }
});

test('explicit zero inflation and 2024 horizon gives zero increase', () => {
  const r = evaluateProvince(bc, data.age_bands, { targetYear: 2024, realInflationPctYr: 0, healthyAgingPct: 0 });
  assert.ok(Math.abs(r.demoPctIncrease) < 1e-9);
  assert.ok(Math.abs(r.inflPctIncrease) < 1e-9);
  assert.ok(Math.abs(r.totalPctIncrease) < 1e-9);
});

test('pure demographic aging alone raises BC 2045 per-capita spending even at 0% inflation', () => {
  const r = evaluateProvince(bc, data.age_bands, { targetYear: 2045, realInflationPctYr: 0, healthyAgingPct: 0 });
  assert.ok(r.demoPctIncrease > 10, `demoPct=${r.demoPctIncrease}`);
  assert.equal(r.inflPctIncrease, 0);
  assert.ok(r.pcTotal > r.pc2024);
});

test('older Newfoundland baseline has higher 2024 per-capita spend than younger Alberta', () => {
  assert.ok(nl.spend_cad_pc_2024 > ab.spend_cad_pc_2024);
  assert.ok(nl.share_65_2024 > ab.share_65_2024);
});

test('healthy aging compression strictly reduces projected spending', () => {
  const base = evaluateProvince(bc, data.age_bands, { targetYear: 2040, healthyAgingPct: 0 });
  const comp = evaluateProvince(bc, data.age_bands, { targetYear: 2040, healthyAgingPct: 20 });
  assert.ok(comp.pcTotal < base.pcTotal);
});

test('working-age taxpayers per 85+ senior decline from 2024 to 2045', () => {
  const r = evaluateProvince(bc, data.age_bands, { targetYear: 2045, immOffsetPctYr: 0 });
  assert.ok(r.workersPer85_T < r.workersPer85_2024);
});

test('higher medical inflation increases 2040 budget monotonically', () => {
  const lo = evaluateProvince(bc, data.age_bands, { targetYear: 2040, realInflationPctYr: 1.0 });
  const hi = evaluateProvince(bc, data.age_bands, { targetYear: 2040, realInflationPctYr: 3.0 });
  assert.ok(hi.budgetTotalB > lo.budgetTotalB);
});

test('immigration offset softens 85+ share jump', () => {
  const noImm = evaluateProvince(bc, data.age_bands, { targetYear: 2045, immOffsetPctYr: 0 });
  const hiImm = evaluateProvince(bc, data.age_bands, { targetYear: 2045, immOffsetPctYr: 2.0 });
  assert.ok(hiImm.share85_TPct < noImm.share85_TPct);
});

test('budget2024B equals pop * spend / 1000', () => {
  const r = evaluateProvince(bc, data.age_bands);
  assert.ok(Math.abs(r.budget2024B - (bc.pop_m_2024 * bc.spend_cad_pc_2024) / 1000) < 1e-9);
});

test('extraTaxPerWorkerCad is strictly positive by 2040 at 1.5% inflation', () => {
  for (const p of data.provinces) {
    const r = evaluateProvince(p, data.age_bands, { targetYear: 2040, realInflationPctYr: 1.5 });
    assert.ok(r.extraTaxPerWorkerCad > 1000, `${p.id}=${r.extraTaxPerWorkerCad}`);
  }
});
