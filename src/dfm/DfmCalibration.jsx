import { Fragment, useMemo, useState } from 'react';
import './dfm.css';
import {
  computeRelativeErrorPct,
  computeReverseFlowPct,
  evaluateCorrespondence,
  formatPct,
} from './dfmCalculations.js';

const STEPS = ['Test details', 'Measurements', 'Report'];

const emptyForm = {
  date: '',
  vehicle: '',
  dfm: '',
  vm: '',
  vMeasured: '',
  vInjReturn: '',
  tolerance: '',
  comments: '',
  customerRep: '',
  contractorRep: '',
};

function formatDate(isoDate) {
  if (!isoDate) return '___ / ___ / 20___';
  const [year, month, day] = isoDate.split('-');
  return `${day} / ${month} / ${year}`;
}

export default function DfmCalibration() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ ...emptyForm });

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const relativeErrorPct = useMemo(
    () => computeRelativeErrorPct(form.vm, form.vMeasured),
    [form.vm, form.vMeasured],
  );
  const reverseFlowPct = useMemo(
    () => (form.vInjReturn === '' ? null : computeReverseFlowPct(form.vm, form.vInjReturn)),
    [form.vm, form.vInjReturn],
  );
  const corresponds = useMemo(
    () => evaluateCorrespondence(relativeErrorPct, form.tolerance),
    [relativeErrorPct, form.tolerance],
  );

  const canGoToMeasurements = form.vehicle.trim() !== '' && form.dfm.trim() !== '';
  const canGoToReport = form.vm !== '' && form.vMeasured !== '' && Number(form.vm) !== 0;

  const goNext = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const goBack = () => setStep((s) => Math.max(s - 1, 0));
  const startOver = () => {
    setForm({ ...emptyForm });
    setStep(0);
  };

  return (
    <div className="dfm-page">
      <div className="dfm-intro no-print">
        <h1>DFM Calibration Check &amp; Test Report</h1>
        <p>
          Enter the check-test readings from Annex C and the report is calculated and formatted
          for you automatically — relative error, reverse-flow proportion, and a pass/fail resume.
        </p>
      </div>

      <div className="dfm-steps no-print">
        {STEPS.map((label, i) => (
          <Fragment key={label}>
            <div className={`dfm-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
              <div className="dfm-step-circle">{i < step ? '✓' : i + 1}</div>
              <div className="dfm-step-label">{label}</div>
            </div>
            {i < STEPS.length - 1 && <div className="dfm-step-line" />}
          </Fragment>
        ))}
      </div>

      <div className="dfm-card">
        {step === 0 && (
          <>
            <h2>Step 1 · Test details</h2>
            <p className="dfm-card-sub">Who, what, and when the check test was carried out.</p>

            <div className="dfm-field">
              <label htmlFor="date">Date of test</label>
              <input id="date" type="date" value={form.date} onChange={setField('date')} />
            </div>
            <div className="dfm-field">
              <label htmlFor="vehicle">Vehicle type, model, registration number</label>
              <input
                id="vehicle"
                type="text"
                placeholder="e.g. Volvo FM700, PRM01116"
                value={form.vehicle}
                onChange={setField('vehicle')}
              />
            </div>
            <div className="dfm-field">
              <label htmlFor="dfm">DFM model, serial number</label>
              <input
                id="dfm"
                type="text"
                placeholder="e.g. DFM-2100, SN 04582"
                value={form.dfm}
                onChange={setField('dfm')}
              />
            </div>

            <div className="dfm-actions">
              <span />
              <button className="dfm-btn dfm-btn-primary" disabled={!canGoToMeasurements} onClick={goNext}>
                Next: Measurements →
              </button>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2>Step 2 · Measurements</h2>
            <p className="dfm-card-sub">Readings taken during the check test, in liters.</p>

            <div className="dfm-field">
              <label htmlFor="vm">
                Actual fuel consumption, calibrated container (V<sub>m</sub>)
                <span className="dfm-hint">liters</span>
              </label>
              <input id="vm" type="number" step="any" inputMode="decimal" value={form.vm} onChange={setField('vm')} />
            </div>
            <div className="dfm-field">
              <label htmlFor="vMeasured">
                Fuel consumption per DFM reading (V<sub>measured</sub>)
                <span className="dfm-hint">liters</span>
              </label>
              <input
                id="vMeasured"
                type="number"
                step="any"
                inputMode="decimal"
                value={form.vMeasured}
                onChange={setField('vMeasured')}
              />
            </div>
            <div className="dfm-field">
              <label htmlFor="vInjReturn">
                Fuel amount from injectors reverse line (V<sub>inj.return</sub>)
                <span className="dfm-hint">liters — leave blank if not applicable</span>
              </label>
              <input
                id="vInjReturn"
                type="number"
                step="any"
                inputMode="decimal"
                value={form.vInjReturn}
                onChange={setField('vInjReturn')}
              />
            </div>
            <div className="dfm-field">
              <label htmlFor="tolerance">
                Max permissible relative error, per DFM specification
                <span className="dfm-hint">± %, from the DFM manual</span>
              </label>
              <input
                id="tolerance"
                type="number"
                step="any"
                inputMode="decimal"
                placeholder="e.g. 1.5"
                value={form.tolerance}
                onChange={setField('tolerance')}
              />
            </div>

            <div className="dfm-actions">
              <button className="dfm-btn dfm-btn-secondary" onClick={goBack}>
                ← Back
              </button>
              <button className="dfm-btn dfm-btn-primary" disabled={!canGoToReport} onClick={goNext}>
                Next: Report →
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="no-print">Step 3 · Report</h2>
            <p className="dfm-card-sub no-print">
              Review the calculated result below. Use Print to save/export a copy of this report.
            </p>

            <div className="dfm-report-meta">
              <strong>Date:</strong> {formatDate(form.date)} &nbsp;·&nbsp;
              <strong>Vehicle:</strong> {form.vehicle || '—'} &nbsp;·&nbsp;
              <strong>DFM:</strong> {form.dfm || '—'}
            </div>

            <table className="dfm-report-table">
              <tbody>
                <tr>
                  <th>
                    Actual fuel consumption, V<sub>m</sub> (liters)
                  </th>
                  <td className="dfm-value">{form.vm || '—'}</td>
                </tr>
                <tr>
                  <th>
                    Fuel consumption measured, V<sub>measured</sub> (liters)
                  </th>
                  <td className="dfm-value">{form.vMeasured || '—'}</td>
                </tr>
                <tr>
                  <th>
                    Relative error of fuel consumption measurement, δ
                    <span className="dfm-formula">δ = (V_measured − V_m) / V_m × 100%</span>
                  </th>
                  <td className="dfm-value">{formatPct(relativeErrorPct)}</td>
                </tr>
                <tr>
                  <th>
                    Actual fuel amount from injectors reverse line, V<sub>inj.return</sub> (liters)
                  </th>
                  <td className="dfm-value">{form.vInjReturn || '—'}</td>
                </tr>
                <tr>
                  <th>
                    Proportion of reverse flow in overall fuel consumption
                    <span className="dfm-formula">V_inj.return / V_m × 100%</span>
                  </th>
                  <td className="dfm-value">{formatPct(reverseFlowPct)}</td>
                </tr>
              </tbody>
            </table>

            <div className={`dfm-resume ${corresponds === null ? 'unknown' : corresponds ? 'pass' : 'fail'}`}>
              {corresponds === null && 'Enter the max permissible error (Step 2) to evaluate correspondence to specification.'}
              {corresponds === true &&
                `Resume: Fuel consumption measurement CORRESPONDS to the technical specification (|δ| = ${formatPct(
                  Math.abs(relativeErrorPct),
                )} ≤ ${form.tolerance}%).`}
              {corresponds === false &&
                `Resume: Fuel consumption measurement DOES NOT CORRESPOND to the technical specification (|δ| = ${formatPct(
                  Math.abs(relativeErrorPct),
                )} > ${form.tolerance}%).`}
            </div>

            <div className="dfm-field">
              <label htmlFor="comments">Comments</label>
              <textarea id="comments" value={form.comments} onChange={setField('comments')} />
            </div>

            <div className="dfm-signoff">
              <div className="dfm-field">
                <label htmlFor="customerRep">Representative of the CUSTOMER</label>
                <input id="customerRep" type="text" value={form.customerRep} onChange={setField('customerRep')} />
                <div className="dfm-signoff-line" />
              </div>
              <div className="dfm-field">
                <label htmlFor="contractorRep">Representative of the CONTRACTOR</label>
                <input id="contractorRep" type="text" value={form.contractorRep} onChange={setField('contractorRep')} />
                <div className="dfm-signoff-line" />
              </div>
            </div>

            <div className="dfm-actions no-print">
              <button className="dfm-btn dfm-btn-secondary" onClick={goBack}>
                ← Back
              </button>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="dfm-btn dfm-btn-secondary" onClick={startOver}>
                  New test
                </button>
                <button className="dfm-btn dfm-btn-primary" onClick={() => window.print()}>
                  Print report
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
