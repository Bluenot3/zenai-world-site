/** Inspect actual renderer evidence without mutating the page. */
export function auditFoil(root = document) {
  const win = root.defaultView || root.ownerDocument?.defaultView || window;
  const diagnostics = win.ZenFoil?.engine?.()?.diagnostics;
  const elements = Array.from(root.querySelectorAll('zen-foil'));
  const plates = elements.map(element => {
    const box = element.getBoundingClientRect();
    const canvas = element.shadowRoot?.querySelector('canvas');
    const plate = element.shadowRoot?.querySelector('.plate');
    const visible = box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < win.innerHeight && box.right > 0 && box.left < win.innerWidth && win.getComputedStyle(element).display !== 'none';
    let filter = '';
    for (let parent = element; parent; parent = parent.parentElement) {
      const value = win.getComputedStyle(parent).filter;
      if (value && value !== 'none') filter += `${parent.tagName}:${value} `;
    }
    return { scene:element.getAttribute('scene'), visible,
      live:element.hasAttribute('data-live') && !!plate?.hasAttribute('data-live') && !element.hasAttribute('data-static'),
      static:element.hasAttribute('data-static'), suppliedFallback:!!element.querySelector('[data-zf-fallback]'),
      cssWidth:Math.round(box.width), cssHeight:Math.round(box.height), pixelWidth:canvas?.width || 0, pixelHeight:canvas?.height || 0,
      pixelsPerCssPixel:canvas && box.width ? +(canvas.width / box.width).toFixed(3) : 0,
      filter:filter.trim(), moduleRegistered:!!win.customElements?.get('zen-foil') };
  });
  const visiblePlates = plates.filter(plate => plate.visible);
  const errors = diagnostics?.errors?.map(error => ({ ...error })) || [];
  const warnings = [];
  if (!elements.length) warnings.push('No zen-foil elements exist on this surface.');
  if (!win.customElements?.get('zen-foil')) warnings.push('The local renderer module is not registered.');
  if (['none','off'].includes(diagnostics?.backend)) warnings.push('No live GPU renderer; inspect the supplied fallback.');
  for (const plate of visiblePlates) {
    if (!plate.live) warnings.push(`${plate.scene}: no first live frame observed.`);
    if (!plate.live && !plate.suppliedFallback) warnings.push(`${plate.scene}: only a patterned background is available.`);
    if (plate.filter.includes('blur(')) warnings.push(`${plate.scene}: foreground ancestor applies blur.`);
    if (plate.live && plate.pixelsPerCssPixel < 1) warnings.push(`${plate.scene}: backing pixels below CSS pixels; inspect engraving.`);
  }
  return { version:win.ZenFoil?.VERSION || null, backend:diagnostics?.backend || 'unregistered', frames:diagnostics?.frames || 0,
    quality:diagnostics?.quality ?? null, devicePixelRatio:win.devicePixelRatio || 1,
    viewport:{width:win.innerWidth,height:win.innerHeight},
    motion:win.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'normal',
    visibleCount:visiblePlates.length,
    renderEvidence:['webgpu','webgl2'].includes(diagnostics?.backend) && (diagnostics?.frames || 0) > 0 && visiblePlates.length > 0 && visiblePlates.every(plate => plate.live) && errors.length === 0,
    plates,errors,warnings,visualGrade:'Requires comparison at the target size.' };
}
export async function measureFoil({ durationMs = 3000 } = {}) {
  const duration = Number(durationMs);
  if (!Number.isFinite(duration) || duration < 100 || duration > 30000) throw new Error('durationMs must be 100–30000.');
  const before = auditFoil();
  if (document.hidden) return {...before,measurement:'Tab hidden; no timing claim.'};
  const gaps = [];
  let previous = 0,handle;
  const start = performance.now();
  const tick = now => { if (previous) gaps.push(now-previous); previous=now; handle=requestAnimationFrame(tick); };
  handle=requestAnimationFrame(tick);
  await new Promise(resolve=>setTimeout(resolve,duration));
  cancelAnimationFrame(handle);
  const sorted=[...gaps].sort((a,b)=>a-b),after=auditFoil();
  return {...after,elapsedMs:Math.round(performance.now()-start),compositorSamples:gaps.length,
    compositorMedianMs:sorted.length ? +sorted[Math.floor(sorted.length/2)].toFixed(2) : null,
    compositorP95Ms:sorted.length ? +sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.95))].toFixed(2) : null,
    rendererFramesObserved:Math.max(0,after.frames-before.frames),
    measurement:document.hidden ? 'Tab became hidden; invalid visible timing sample.' : 'Compositor cadence and engine frames; not a GPU benchmark.'};
}
