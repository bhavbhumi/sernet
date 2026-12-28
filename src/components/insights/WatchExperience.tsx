import { useMemo, useRef, useState } from "react";
import { Captions, Download, Play } from "lucide-react";
import { parseWatchChapters, watchCaptionUrl } from "@/lib/watchChapters";

type WatchExperienceProps = {
  title: string;
  videoUrl: string;
  posterUrl: string | null;
  body: string;
};

export function WatchExperience({
  title,
  videoUrl,
  posterUrl,
  body,
}: WatchExperienceProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chapters = useMemo(() => parseWatchChapters(body), [body]);
  const captionUrl = watchCaptionUrl(videoUrl);
  // Embedded subtitles already appear in the picture; do not overlay a second track.
  const embeddedCaptions = /^English captions: embedded\.$/im.test(body);
  const [activeChapter, setActiveChapter] = useState(0);
  const [aspectRatio, setAspectRatio] = useState(
    /vertical \(9:16\)/i.test(body) ? 9 / 16 : 16 / 9,
  );

  const playChapter = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    void video.play();
  };

  const syncActiveChapter = () => {
    const currentTime = videoRef.current?.currentTime ?? 0;
    let next = 0;
    chapters.forEach((chapter, index) => {
      if (chapter.seconds <= currentTime) next = index;
    });
    setActiveChapter(next);
  };

  return (
    <section className="mb-8" aria-label={`Watch ${title}`}>
      <div
        className="mx-auto overflow-hidden rounded-lg border border-border bg-black shadow-sm"
        style={{
          maxWidth: `min(100%, calc((100svh - 10rem) * ${aspectRatio}))`,
        }}
      >
        <video
          ref={videoRef}
          crossOrigin="anonymous"
          controls
          playsInline
          preload="none"
          poster={posterUrl ?? undefined}
          className="block max-h-[calc(100svh-10rem)] w-full object-contain"
          style={{ aspectRatio }}
          src={videoUrl}
          onTimeUpdate={syncActiveChapter}
          onLoadedMetadata={() => {
            const video = videoRef.current;
            if (video?.videoWidth && video.videoHeight)
              setAspectRatio(video.videoWidth / video.videoHeight);
          }}
        >
          {captionUrl && !embeddedCaptions && (
            <track
              kind="captions"
              src={captionUrl}
              srcLang="en"
              label="English"
              default
            />
          )}
          Your browser does not support embedded video.{" "}
          <a href={videoUrl}>Open the video</a>.
        </video>
      </div>
      {captionUrl && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Captions className="h-4 w-4 text-primary" />
            {embeddedCaptions
              ? "English captions included in video"
              : "English captions available"}
          </span>
          <a
            href={captionUrl}
            download
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            <Download className="h-3.5 w-3.5" />
            Download captions
          </a>
        </div>
      )}
      {chapters.length > 0 && (
        <nav
          aria-label="Video chapters"
          className="mt-5 rounded-lg border border-border/70 bg-muted/20 p-3 sm:p-4"
        >
          <p className="mb-3 text-sm font-semibold text-foreground">
            Jump to a chapter
          </p>
          <ol className="grid gap-1 sm:grid-cols-2">
            {chapters.map((chapter, index) => (
              <li key={`${chapter.timestamp}-${chapter.title}`}>
                <button
                  type="button"
                  onClick={() => playChapter(chapter.seconds)}
                  aria-current={
                    activeChapter === index ? "location" : undefined
                  }
                  className={`flex w-full items-start gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary ${activeChapter === index ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                >
                  <Play className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="shrink-0 font-mono text-xs leading-5">
                    {chapter.timestamp}
                  </span>
                  <span className="min-w-0 leading-5">{chapter.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </section>
  );
}
