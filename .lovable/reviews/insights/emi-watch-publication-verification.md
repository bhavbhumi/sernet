# EMI Watch publication verification — 22 December 2026

## Approval and scope
Management reviewed the finished EMI pilot and explicitly approved publication. Future Watch improvements will be discussed separately; no unspoken changes were applied to the approved video.

## Published content
- Standalone published article: `e11e2026-1222-4a10-a101-000000000001`
- Title: Why Your Early Home-Loan EMIs Repay So Little Principal
- Classification: Credit → Credit Counselling; Video; Watch
- Media: approved 5:09 1080p MP4, poster, English WebVTT captions and 864-row chart CSV in the public CMS media library
- Body: ten chapters, exact worked examples, five lender questions, checked RBI references, scope/disclaimer, related borrowing guide and full narration transcript
- Named editorial and specialist review remains outstanding; publication approval does not complete that separate review.

## Verification completed
- Official RBI EMI reset and pre-payment charge source pages returned HTTP 200 and were re-read for applicability and cautious wording.
- Video, poster, VTT and CSV returned HTTP 200 with `video/mp4`, `image/png`, `text/vtt` and `text/csv`; video supports byte ranges.
- Desktop browser at 1280×1800: one main player, no duplicate sidebar video, ten chapter buttons, captions track, playback advanced, 03:58 chapter jumped to 238 seconds, VideoObject present, no page errors.
- Mobile browser at 390×844: player and chapters visible, 356px player, no document-level horizontal overflow; settled screenshots visually inspected.
- Insights discovery: poster card visible; title link opened the correct Watch article.
- Server sitemap included the new public article URL.
- Full suite: 31 test files, 232 tests passed, including chapter parsing, caption URL and VideoObject coverage.
- Latest platform build entry before publishing: build OK.

## Not claimed
No complete agent listening review or precise within-beat caption-synchronisation audit was performed. Small in-video chart notes may still be difficult to read on phones; management approved the video despite these known review limits.

## Deployment
Publishing was requested for https://sernetindia.com after the checks above. Final published-site playback and sitemap verification are recorded separately after deployment.
