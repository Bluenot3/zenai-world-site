# U.S. Youth Access Atlas — draft review

Reviewed 2026-10-31. Production was not published.

## Discovery and presentation

- The homepage hero, main desktop navigation, destination drawer, shared ecosystem directory, and Pioneer story link directly to the atlas.
- The national map is the first content on the atlas route. The introduction and legacy program context follow it.
- State selection works with a native select; tapping a county pins its details. Selected geography is labeled and outlined.
- State/county CSV exports include every geography, both dated ACS periods, available count margins, and the dated school snapshot. A no-JavaScript path exposes the downloads.

## Accuracy

- Current county and state/DC child population, broadband-gap counts, school counts, and enrollment totals reconcile exactly with the national snapshot.
- Historical state totals reconcile with the national comparison. County comparisons preserve missing boundaries and zero denominators.
- 96 counties have zero estimated broadband-gap counts with a valid child-population denominator. These display as zero estimates, not missing children.
- The tooltip follows the selected ACS survey period. Interpolated colors do not imply annual observations.
- Count MOEs are labeled as approximate 90% margins for counts; percentages do not inherit a count MOE.
- Clay renders state/DC aggregates and labels that geographic level. County highlight indices are cleared when switching geometry.
- Census/NCES context is distinguished from unverified legacy program reach and from the separate synthetic student-outcomes explorer.

## Browser verification

- Managed preview: desktop; 390px phone and 768px tablet frames. No horizontal overflow in the responsive atlas; canvases resize with the viewport.
- Texas: current estimated broadband gap 365,473 (4.9%); historical 1,062,348 (14.5%). School count remains labeled NCES 2023–2024 in both views.
- Morris County, Kansas: map click shows 58 (5.3%) in 2020–2024 and 149 (12.4%) in 2015–2019. Pinned county survives period changes.
- District of Columbia selected successfully in the phone view.
- Observatory → Clay → Observatory preserves a usable map and the correct geographic level.
- Pause motion settles data transitions; rapid period changes finish at the latest selection.
- Escape closes the optional 3D dialog, restores scrolling, and returns focus to its opener.
- This QA browser disables WebGL. Hardware 3D rendering cannot be certified here. Its unavailable-device recovery was exercised; the full 2D atlas remains usable.
- 3D modules are versioned, self-hosted Three.js r160 with the upstream MIT license and package provenance retained. The globe uses the existing local D3 bundle.

## Source references

- Census ACS 2020–2024 five-year B28005: https://api.census.gov/data/2024/acs/acs5/groups/B28005.html
- NCES school-location program: https://nces.ed.gov/programs/edge/geographic/schoollocations
- Frozen maps/point payload hashes remain covered by the original integrity fixture.

Automated checks: TypeScript, production build, full Node suite, focused atlas regression tests, and clean diff whitespace check. See saved version source for the exact verified state.
