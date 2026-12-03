# Mobile scrolling stability — November 4, 2026

Reported symptom: scrolling down the homepage on a mobile browser restarts the screen and returns the visitor to the top.

## Investigation

No scroll-triggered reload or unconditional scroll-to-top operation was found in application code. The brand film scrollIntoView call is restricted to the explicit play button. Scroll listeners in HomeEffects only update reading progress, navigation highlighting, and desktop pointer effects.

Two concrete mobile risks were found:

1. MotionSurface allocated the GPU renderer whenever its proximity observer became true, including touch devices. It destroyed and recreated that renderer as a visitor scrolled away and returned. Existing backing-pixel bounds do not eliminate device/shader/texture allocation pressure.
2. At mobile widths, the gallery changed --stage-aspect for the certificate and fleet scenes to 1.05, while other scenes used 1.3 (tablet) or 1.08 (phone). Automatic scene changes therefore changed the height of content above the visitor's scroll position.

Production logs also showed speculative /work.rsc requests for multiple category links failing with 404. The framework handles those prefetch failures without intentionally navigating, so these errors are not asserted as the restart cause. Prefetch is disabled on the homepage's Link-based directory and evidence links to avoid unnecessary background page downloads.

## Changes

GPU allocation starts disabled and becomes eligible only for a wide, fine-pointer, hover-capable viewport with no reduced-motion preference. Touch devices, small viewports, and reduced-motion visitors retain the existing approved artwork and SVG scenes without downloading/allocating the GPU renderer. Mobile gallery rotation is manual, so scrolling does not trigger automatic scene substitutions. Standard desktop animation remains available. Media-query subscriptions clean up, and a capability change tears down an existing GPU view through the existing effect cleanup.

Removed the scene-dependent mobile stage aspect override. Each breakpoint now reserves the same stage size for every scene. No scroll locks, reload timers, history mutation, or forced position-restoration workaround was introduced.

## Validation and limits

A new regression test failed on the original code (one GPU mount on a touch browser), then passed after the change across 15 repeated enter/leave cycles. Existing lifecycle checks cover offscreen destruction, hidden-page cleanup, pending download cancellation, vector scenes, reduced-motion control behavior, listener cleanup, and backing-store budgets.

Managed preview reported healthy, but full-page browser inspection hit protocol timeouts and showed the page recovery UI. A subsequent browser action was rejected by URL policy on an internal browser error page. No alternate browser surface or workaround was attempted. A temporary CSS comparison fixture was removed. Physical iPhone/Safari memory termination and end-to-end scrolling to the homepage footer remain unverified. These changes remove confirmed allocation and layout hazards; the exact reported restart cannot be claimed reproduced or eliminated on the user's device from this environment.

Draft only, preserving the session's no-publication restriction.
