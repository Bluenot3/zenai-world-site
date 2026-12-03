# ZEN Weekly visual collection

The collection is derived from the same public publication records as the reader; it is not a separately maintained gallery or a browser-driven scraper. A request reads eligible published/archived Weekly issues and published sections. It extracts covers, dedicated images, gallery items, Markdown images (including references), HTML image figures, and stored link-preview images. It never executes article HTML or follows arbitrary external article links.

Explicit image roles take priority. Otherwise, local image alt text, caption, heading, and filename provide narrow infographic/diagram cues. Unclassified images stay artwork. A duplicate retains additional collection roles; an issue cover can also belong to Infographics. Every image retains its issue link and available credit/provenance.

The public GET `/zen-weekly/media?filter=infographic&pages=1` returns a filtered cumulative collection, global counts, the index timestamp, and availability/completeness. Filtering happens before the image page limit. The index memoizes for 30 seconds; open pages check each minute and on visibility/focus, and offer a refresh button. Failed refreshes leave the last visible collection in place. New visitors derive the latest collection directly from the publication source, including when no reader was previously open. No separate scheduled job, ingestion credentials, or paid image service is needed.

Reads are bounded to 500 eligible issues per index and 10,000 published sections per ten-issue batch, with section pagination. If the publication exceeds these bounds or a source read fails, completeness is false rather than claiming a full collection. Only image URLs/metadata are indexed; image binaries remain lazy loaded from their existing source. Extend this to a durable incremental index if the publication grows beyond these limits.

Source: `app/zen-weekly/publication.ts`, `publication.server.ts`, `media/route.ts`, and `visual-archive.tsx`. Regression coverage includes body-image extraction, unsafe URL/code rejection, role preservation, aliases, publication visibility, global filters, and unavailable-source behavior.
