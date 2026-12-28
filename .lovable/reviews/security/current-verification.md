# Current security and media verification — 28 December 2026

## Access corrections
- Five new deep-scan findings were confirmed against live policies and fixed, not ignored.
- Staff module grants are Super Admin-only; both permission screens handle denied resets without reporting success.
- Employee loans and payroll entry writes require HR payroll access. Own employee reads remain available.
- A database trigger rejects creating, changing, reassigning or deleting one's own payroll entry, including Super Admin callers. The payroll screen checks for own salary before changing a run, and reports deletion errors.
- Ticket feedback client read and insert policies require an active profile. Staff management remains separate.
- Direct share-table reads are revoked for app users. The admin-only aggregate view returns article identifiers and totals, never browser fingerprints.
- Retained rollback-only SQL fixtures exercise rejected permission upserts, loan visibility, share fingerprint denial, authorised aggregate reads, independent payroll writes and copied live feedback read policies with active/suspended profiles. All fixtures rolled back.
- Basic scan: no issues. Independent review: no critical or high findings. This is not a new full deep scan or hacker-proof certification.

## Media inventory
- CMS media: 894 files, 1,259,656,489 bytes (~1.26 GB decimal / 1,201.3 MiB).
- 467 PNGs: 1,098,659,051 bytes. 459 exceed the 1 MiB delivery budget; 375 of those occur in stored Post rows, including any non-public rows. This does not establish that the remaining files are unused elsewhere.
- 419 WebP images: 43,319,486 bytes; none exceeds 1 MiB.
- Three MP4 videos: 117,396,730 bytes; largest 56,272,724 bytes. File sizes alone do not establish codec, bitrate or universal playback quality. No videos were recompressed.
- Bundled app/public media: 42 WebPs (1,565,623 bytes), one PNG (797 bytes), one JPEG (75,722 bytes), one SVG (3,253 bytes). Asset pointers are excluded from raw-media totals.
- No legacy original was deleted or replaced. No unsupported claim that all assets are already optimised.

## Future uploads and browser proof
- Shared CMS upload preparation converts ordinary PNG/JPEG to WebP at 80% quality only when smaller, with unchanged dimensions and transparency. GIF, APNG, SVG and WebP are preserved rather than flattened.
- Sources above 20 MiB and decoded images above 24 megapixels are rejected. Final delivery budgets: image 1 MiB, video 60 MiB, audio 20 MiB, document 5 MiB. Video/audio are checked, not automatically transcoded.
- Oversized outputs require a manual review/export rather than progressively sacrificing infographic text.
- All five CMS storage upload paths use the preparation helper. External URL entry and uploads outside these CMS controls do not pass through it.
- Media Library recursively counts nested directories and flags oversized files. Metadata counts are not a quality or encoding audit.
- Real authorised browser checks passed at 1280×1800, 905×575 and 390×844. A real 1440×3600 PNG upload became a 12,124-byte WebP with exact dimensions and transparent pixels preserved; the exact uploaded fixture was removed through the native Storage API.
- Users & Access Permissions tab opened successfully. No real staff permission or salary was changed in the browser.
- Existing videos already use preload=none. Shared-link metadata uses a saved article cover with a media-image fallback; this change does not create platform-specific social graphics or device-specific image variants.

## Final checks
- Whole-project lint passed without code errors/warnings; 313 tests passed in 53 files.
- Latest platform build: build OK.

## Remaining scope
- Existing referenced legacy PNGs need a separately reviewed batch conversion/reference switch before old originals can safely be retired.
- No direct image-quality inspection of every file, universal video/audio codec check, every staff business flow, or final published-revision deep scan is claimed.
- Cloud policy corrections are applied to the shared instance. New upload UI still needs app publication.
