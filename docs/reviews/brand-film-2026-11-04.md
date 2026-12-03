# Homepage brand film — 4 November 2026

The supplied 72-second portrait brand film is featured immediately after the homepage hero, before the business value bento. The editorial stage uses navy/emerald, brass keylines, a native-frame cover from the supplied film, and a readable three-part introduction. It links to the existing /zen-ecosystem page.

## Media provenance

Source: user attachment ce888f0f241f472aa9a5bede30c53072.mp4. SHA256 fb162bc3f2216ea20fec745816ad3168d305374f76594229338b86553163e2dc. Original untouched.

Delivery: public/films/zen-brand-film.mp4. SHA256 8c52625f7c4be3124bb79bab59fc1372196ee3e519709eb92127036251265688. 16,501,285 bytes (62.6% smaller than 44,065,297-byte original). H.264, 512 × 910, 30fps, 72.033333 seconds, AAC 128kbps. CRF18 slow encode; no cropping, upscaling, frame-rate change, or soundtrack removal. MP4 metadata precedes media data for progressive playback; below 25MiB per-asset limit.

Cover: native frame at 4 seconds, public/films/zen-brand-film-poster.webp. SHA256 29b4f2cfe67793447917e3cd8d577e974c1a4f1aa79afc4aaaa9c3d82313c5b4.

## Playback behavior

User-initiated playback, native controls, playsInline, preload none. Full portrait composition uses object-fit contain. The main watch button brings the player into view. Playback state follows real play/pause/ended events, with a readable failure state and independent direct MP4 link. Playback pauses when document is hidden or the player leaves the viewport; fullscreen is exempt from viewport pausing. No automatic resume, autoplay, JavaScript animation loop, or continuous timer. All observers/listeners cleaned up. Native fullscreen and audio controls remain available.

## Verification

Media inspected with ffprobe and contact sheet; dimensions, duration, audio and fast-start packaging verified. Automated tests cover play rejection, native-event state, viewport/document pausing, fullscreen exemption, cleanup, source limits, poster budget, page placement, and no video preload. Existing CSS/image budget tests pass unchanged.

Browser QA could not complete: managed preview failed its health check after a restart, reporting EAI_AGAIN for workers.cloudflare.com while fetching Request.cf. Browser navigation timed out. No desktop/mobile playback, screenshots, or cross-browser claims are made. No infrastructure or application configuration was weakened to bypass this environment issue.

Saved as a draft; no production publication requested in this workflow.
