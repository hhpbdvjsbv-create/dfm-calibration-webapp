// Formulas from Annex C — Template of check test report:
//   δ (relative error) = (V_measured − V_m) / V_m × 100 %
//   reverse-flow proportion = V_inj.return / V_m × 100 %

export function computeRelativeErrorPct(vm, vMeasured) {
  const m = Number(vm);
  const meas = Number(vMeasured);
  if (!m || Number.isNaN(m) || Number.isNaN(meas)) return null;
  return ((meas - m) / m) * 100;
}

export function computeReverseFlowPct(vm, vInjReturn) {
  const m = Number(vm);
  const inj = Number(vInjReturn);
  if (!m || Number.isNaN(m) || Number.isNaN(inj)) return null;
  return (inj / m) * 100;
}

export function evaluateCorrespondence(relativeErrorPct, tolerancePct) {
  if (relativeErrorPct === null || tolerancePct === '' || tolerancePct === null || tolerancePct === undefined) {
    return null;
  }
  const tol = Number(tolerancePct);
  if (Number.isNaN(tol)) return null;
  return Math.abs(relativeErrorPct) <= tol;
}

export function formatPct(value, digits = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${value.toFixed(digits)}%`;
}
