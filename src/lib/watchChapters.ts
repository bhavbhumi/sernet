export type WatchChapter = {
  seconds: number;
  timestamp: string;
  title: string;
};

/** Read the compact chapter list from a Watch post without duplicating timings in code. */
export function parseWatchChapters(body: string): WatchChapter[] {
  const heading = /^## Chapters\s*$/m.exec(body);
  if (!heading) return [];
  const remainder = body.slice(heading.index + heading[0].length);
  const nextHeading = remainder.search(/^##\s/m);
  const section =
    nextHeading >= 0 ? remainder.slice(0, nextHeading) : remainder;
  const chapters: WatchChapter[] = [];
  for (const line of section.split("\n")) {
    const match = line.match(/^-\s+(\d{2}):(\d{2})(?::(\d{2}))?\s+(.+?)\s*$/);
    if (!match) continue;
    const first = Number(match[1]);
    const second = Number(match[2]);
    const third = match[3] === undefined ? undefined : Number(match[3]);
    const seconds =
      third === undefined
        ? first * 60 + second
        : first * 3600 + second * 60 + third;
    if (!Number.isFinite(seconds) || second > 59 || (third ?? 0) > 59) continue;
    chapters.push({
      seconds,
      timestamp:
        third === undefined
          ? `${match[1]}:${match[2]}`
          : `${match[1]}:${match[2]}:${match[3]}`,
      title: match[4] ?? "",
    });
  }
  return chapters;
}

/** Watch videos use a sibling .en.vtt file so the same public media folder serves video and captions. */
export function watchCaptionUrl(videoUrl: string): string | null {
  return /\.mp4$/i.test(videoUrl)
    ? videoUrl.replace(/\.mp4$/i, ".en.vtt")
    : null;
}
