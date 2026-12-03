/* Computed from the supplied synthetic rows; no new outcome values are generated. */
window.initPioneerStudio = function (api) {
  const { C, F, IDX, YEARS, COH, update, fmt, pct1, STAGE_SHORT } = api;
  const container = document.querySelector('#studioBody');
  let view = 'pulse';
  const fixed = n => Number.isFinite(n) ? n.toFixed(1) : '—';
  const escape = value => String(value).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));

  function render() {
    const { A, NIDX } = api.state();
    if (!A) return;
    document.querySelector('#studioCount').textContent = fmt(A.m.n) + ' modeled records in view';
    document.querySelectorAll('[data-studio-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.studioView === view)));
    if (view === 'pulse') {
      container.innerHTML = `<div class="studio-panel"><h3>Three cohorts. One capability journey.</h3><p class="studio-sub">Compare modeled deployment, public launch and capstone completion. Select a cohort to filter the explorer.</p><div class="pulse-grid">${COH.map(k => {
        const t = A.t[k]; const rate = t.n ? t.dep / t.n : 0;
        return `<button type="button" class="pulse-card" data-pulse-cohort="${k}" aria-pressed="${F.cohort === k}" aria-label="${YEARS[k]}: ${fmt(t.n)} modeled records, ${pct1(t.n ? rate : NaN)} deployed. Filter this cohort."><span class="pulse-year">${YEARS[k]}</span><strong class="pulse-total">${fmt(t.n)}</strong><span class="pulse-label">modeled learners</span><span class="pulse-stat"><span>First live deploy</span><strong>${pct1(t.n ? rate : NaN)}</strong></span><span class="pulse-meter" style="--fill:${rate * 100}%"><i></i></span><span class="pulse-meta"><span><b>${pct1(t.n ? t.launch/t.n : NaN)}</b>Public launch</span><span><b>${pct1(t.n ? t.cap/t.n : NaN)}</b>Capstone</span><span><b>${fixed(t.n ? t.gain/t.n : NaN)}</b>Score gain</span></span></button>`;
      }).join('')}</div><p class="studio-note">All filters except cohort apply to this comparison. The active cohort is highlighted. Score gain is measured in points on a 0–100 scale. Differences between cohorts are model assumptions, not observed progress.</p></div>`;
      container.querySelectorAll('[data-pulse-cohort]').forEach(b => b.addEventListener('click', () => { const k = +b.dataset.pulseCohort; F.cohort = F.cohort === k ? -1 : k; update(); }));
    } else if (view === 'lift') {
      const groups = Array.from({length:4}, () => ({n:0,pre:0,post:0}));
      for (let j=0;j<NIDX;j++) { const i=IDX[j], g=groups[C.ageBand[i]];g.n++;g.pre+=C.pre_total[i]/10;g.post+=C.post_total[i]/10; }
      container.innerHTML = `<div class="studio-panel"><h3>From understanding to application.</h3><p class="studio-sub">Mean assessment scores before and after the modeled program, grouped by age. All active filters apply.</p>${A.m.n ? `<div class="lift-axis" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>${groups.map((g,k) => {
        const pre=g.n?g.pre/g.n:0,post=g.n?g.post/g.n:0;
        return `<div class="lift-row" role="img" aria-label="Ages ${['11–12','13–14','15–16','17–18'][k]}: ${fmt(g.n)} modeled records; before ${g.n?fixed(pre):'no data'}, after ${g.n?fixed(post):'no data'}, gain ${g.n?fixed(post-pre):'no data'} points."><div class="lift-label"><strong>Ages ${['11–12','13–14','15–16','17–18'][k]}</strong><span>${fmt(g.n)} records</span></div><div class="lift-plot" style="--start:${pre}%;--end:${post}%;--range:${Math.max(0,post-pre)}%">${g.n?'<i class="lift-line"></i><i class="lift-point pre"></i><i class="lift-point post"></i>':''}<span class="lift-readout">${g.n?`${fixed(pre)} before · ${fixed(post)} after`:'No records in this selection'}</span></div><strong class="lift-gain">${g.n?`${post-pre>=0?'+':''}${fixed(post-pre)}`:'—'}</strong></div>`;
      }).join('')}<div class="studio-key"><span><i style="background:var(--pre)"></i>Before</span><span><i style="background:var(--post)"></i>After</span><span>Assessment score / 100</span></div>` : '<div class="studio-empty">No modeled records match these filters. Reset the filters to explore all cohorts.</div>'}<p class="studio-note">These paired means describe synthetic records. They do not establish an observed or causal program effect.</p></div>`;
    } else {
      const bins=COH.map(()=>new Uint32Array(8));
      const totals=new Uint32Array(COH.length);
      for(let j=0;j<NIDX;j++){const i=IDX[j];bins[C.cohort[i]][C.stage[i]]++;totals[C.cohort[i]]++;}
      container.innerHTML=`<div class="studio-panel"><h3>The capability matrix.</h3><p class="studio-sub">Highest stage reached, by cohort. Each cell shows the share of that cohort in view and its record count.</p><div class="matrix-scroll"><div class="matrix" role="table" aria-label="Modeled highest stage by cohort"><div class="matrix-label" role="columnheader">Cohort / stage</div>${STAGE_SHORT.map((s,k)=>`<div class="matrix-label" role="columnheader">S${k}<br>${escape(s)}</div>`).join('')}${COH.map(k=>`<button type="button" class="matrix-cohort" data-matrix-cohort="${k}" aria-label="Filter cohort ${YEARS[k]}">${YEARS[k]}<small>${fmt(totals[k])} records</small></button>${Array.from(bins[k],(n,s)=>`<div class="matrix-cell" role="cell" style="--heat:${totals[k]?(n/totals[k])*95+4:0}%;--delay:${s*35}ms" title="${YEARS[k]} · ${escape(STAGE_SHORT[s])}: ${fmt(n)} modeled records"><strong>${pct1(totals[k]?n/totals[k]:NaN)}</strong><small>${fmt(n)}</small></div>`).join('')}`).join('')}</div></div><div class="studio-key"><span>Lower share</span><i class="matrix-key"></i><span>Higher share</span></div><p class="studio-note">Stages are mutually exclusive here: each record appears once at its highest stage. This differs from the cumulative deployment ladder. All active filters apply.</p></div>`;
      container.querySelectorAll('[data-matrix-cohort]').forEach(b=>b.addEventListener('click',()=>{const k=+b.dataset.matrixCohort;F.cohort=F.cohort===k?-1:k;update();}));
    }
  }
  document.querySelectorAll('[data-studio-view]').forEach(b => b.addEventListener('click', () => { view=b.dataset.studioView;render(); }));
  document.querySelector('#studioReplay').addEventListener('click',render);
  document.querySelectorAll('[data-density-choice]').forEach(b=>b.addEventListener('click',()=>{
    document.body.dataset.density=b.dataset.densityChoice;
    document.querySelectorAll('[data-density-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    requestAnimationFrame(()=>{api.redraw();window.dispatchEvent(new Event('resize'));});
  }));
  return {render};
};
