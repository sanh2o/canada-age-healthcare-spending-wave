// Pure ES module: Canada demographic aging & healthcare spending wave model

export function projectAgeShares(prov, ageBands, year = 2040, immOffsetPctYr = 0.0) {
  const yrs = Math.max(0, year - 2024);
  // Shift mass from working-age (15-54) into 65-74, 75-84, and 85+
  const rawShift = Math.max(0, prov.aging_rate_pts_yr * yrs - (immOffsetPctYr / 100) * 0.22 * yrs);
  const delta65 = Math.min(0.14, rawShift);
  const base65Sum = 0.195;
  const prov65Scale = prov.share_65_2024 / base65Sum;

  const out = ageBands.map((b) => ({ ...b, share: b.share_base_2024 }));
  for (const b of out) {
    if (b.id === '65-74') b.share = Math.max(0.05, b.share_base_2024 * prov65Scale + delta65 * 0.35);
    if (b.id === '75-84') b.share = Math.max(0.03, b.share_base_2024 * prov65Scale + delta65 * 0.38);
    if (b.id === '85+')   b.share = Math.max(0.01, prov.share_85_2024 + delta65 * 0.27);
  }
  // Re-balance working-age bands so shares sum to 1.0 exactly
  const nonWork = out.filter((b) => !['15-34', '35-54'].includes(b.id)).reduce((s, b) => s + b.share, 0);
  const workTarget = Math.max(0.25, 1 - nonWork);
  const baseWork = 0.258 + 0.255;
  for (const b of out) {
    if (b.id === '15-34') b.share = workTarget * (0.258 / baseWork);
    if (b.id === '35-54') b.share = workTarget * (0.255 / baseWork);
  }
  return out;
}

function weightedIndex(bands, healthyAgingPct = 0) {
  const factor = Math.max(0.5, 1 - healthyAgingPct / 100);
  return bands.reduce((s, b) => {
    const isSenior = ['65-74', '75-84', '85+'].includes(b.id);
    return s + b.share * b.ratio * (isSenior ? factor : 1.0);
  }, 0);
}

export function evaluateProvince(prov, ageBands, params = {}) {
  const targetYear = Math.max(2024, Math.min(2050, params.targetYear ?? 2040));
  const realInflationPctYr = Math.max(0, params.realInflationPctYr ?? 1.5);
  const healthyAgingPct = Math.max(0, Math.min(40, params.healthyAgingPct ?? 0));
  const immOffsetPctYr = Math.max(0, Math.min(2.5, params.immOffsetPctYr ?? 0));

  const yrs = targetYear - 2024;
  const b2024 = projectAgeShares(prov, ageBands, 2024, 0);
  const bTarget = projectAgeShares(prov, ageBands, targetYear, immOffsetPctYr);

  const idx2024 = weightedIndex(b2024, 0);
  const idxDemo = weightedIndex(bTarget, healthyAgingPct);
  const demoMult = idxDemo / idx2024;
  const inflMult = Math.pow(1 + realInflationPctYr / 100, yrs);
  const totalPcMult = demoMult * inflMult;

  const pc2024 = prov.spend_cad_pc_2024;
  const pcDemoOnly = pc2024 * demoMult;
  const pcTotal = pc2024 * totalPcMult;

  // Total provincial budget (CAD $B) assuming flat base population scale (or slight growth from imm)
  const popScale = Math.pow(1 + (immOffsetPctYr * 0.45) / 100, yrs);
  const budget2024B = (prov.pop_m_2024 * pc2024) / 1000;
  const budgetDemoB = (prov.pop_m_2024 * popScale * pcDemoOnly) / 1000;
  const budgetTotalB = (prov.pop_m_2024 * popScale * pcTotal) / 1000;

  const s85_2024 = b2024.find((b) => b.id === '85+').share;
  const s85_T = bTarget.find((b) => b.id === '85+').share;
  const sWork2024 = b2024.filter((b) => ['15-34', '35-54', '55-64'].includes(b.id)).reduce((s, b) => s + b.share, 0);
  const sWorkT = bTarget.filter((b) => ['15-34', '35-54', '55-64'].includes(b.id)).reduce((s, b) => s + b.share, 0);
  const workersPer85_2024 = sWork2024 / Math.max(0.001, s85_2024);
  const workersPer85_T = sWorkT / Math.max(0.001, s85_T);

  const extraTaxPerWorkerCad = (pcTotal - pc2024) / Math.max(0.2, sWorkT);

  return {
    id: prov.id,
    name: prov.name,
    targetYear,
    demoPctIncrease: (demoMult - 1) * 100,
    inflPctIncrease: (inflMult - 1) * 100,
    totalPctIncrease: (totalPcMult - 1) * 100,
    pc2024,
    pcDemoOnly,
    pcTotal,
    budget2024B,
    budgetDemoB,
    budgetTotalB,
    share85_2024Pct: s85_2024 * 100,
    share85_TPct: s85_T * 100,
    workersPer85_2024,
    workersPer85_T,
    extraTaxPerWorkerCad,
    bands2024: b2024,
    bandsTarget: bTarget,
  };
}
