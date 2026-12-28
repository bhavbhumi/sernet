import { useRef, useState } from "react";
import {
  ExternalLink,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { normalizeBody } from "@/components/shared/ArticleBodyRenderer";

/** Move only the featured image out of the displayed body; retain all notes, links and other visuals. */
export function imageWatchBody(body: string, imageUrl: string): string {
  return normalizeBody(body)
    .split("\n")
    .filter((line) => {
      const image = line.trim().match(/^!\[[^\]]*\]\(([^)]+)\)$/);
      return image?.[1] !== imageUrl;
    })
    .join("\n");
}

export function ImageWatchExperience({
  title,
  imageUrl,
}: {
  title: string;
  imageUrl: string;
}) {
  const [wholeImage, setWholeImage] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const scrollArea = useRef<HTMLDivElement>(null);

  function resetZoom() {
    setZoom(1);
    if (scrollArea.current) {
      scrollArea.current.scrollLeft = 0;
      scrollArea.current.scrollTop = 0;
    }
  }

  return (
    <section aria-label={`View ${title}`} className="mb-8 min-w-0">
      <div
        className="mb-3 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Image viewing options"
      >
        <Button
          size="sm"
          variant={wholeImage ? "outline" : "default"}
          aria-pressed={!wholeImage}
          onClick={() => setWholeImage(false)}
        >
          Fit width
        </Button>
        <Button
          size="sm"
          variant={wholeImage ? "default" : "outline"}
          aria-pressed={wholeImage}
          onClick={() => setWholeImage(true)}
        >
          Fit whole image
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            resetZoom();
            setExpanded(true);
          }}
        >
          <Maximize2 className="mr-1.5 h-4 w-4" /> Enlarge & zoom
        </Button>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">
        {wholeImage
          ? "Whole-image overview. Choose Fit width to read while scrolling."
          : "Scroll down to read the infographic. Enlarge and zoom for small labels."}
      </p>
      <div
        className={`rounded-lg border border-border bg-muted/20 shadow-sm ${wholeImage ? "flex h-[calc(100svh-10rem)] min-h-40 max-h-[70rem] justify-center p-2 sm:p-3" : "overflow-hidden"}`}
      >
        <img
          src={imageUrl}
          alt={title}
          fetchPriority="high"
          className={
            wholeImage ? "h-full w-full object-contain" : "block h-auto w-full"
          }
        />
      </div>
      <p className="mt-3 text-right text-xs">
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
        >
          Open full-size image <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </p>
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="flex h-[94svh] w-[96vw] max-w-none flex-col gap-3 p-3 sm:p-5">
          <DialogTitle className="pr-8 text-base">
            Infographic viewer
          </DialogTitle>
          <DialogDescription>
            Zoom in for detail, then scroll vertically or sideways to explore.
            Reset returns to fit width.
          </DialogDescription>
          <div
            role="group"
            aria-label="Zoom controls"
            className="flex flex-wrap items-center gap-2"
          >
            <Button
              size="sm"
              variant="outline"
              aria-label="Zoom out"
              disabled={zoom <= 1}
              onClick={() => setZoom((value) => Math.max(1, value - 0.5))}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span
              role="status"
              className="min-w-12 text-center text-sm tabular-nums"
            >
              {zoom * 100}%
            </span>
            <Button
              size="sm"
              variant="outline"
              aria-label="Zoom in"
              disabled={zoom >= 4}
              onClick={() => setZoom((value) => Math.min(4, value + 0.5))}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={resetZoom}>
              <RotateCcw className="mr-1.5 h-4 w-4" /> Reset zoom
            </Button>
          </div>
          <div
            ref={scrollArea}
            role="region"
            aria-label="Scrollable enlarged infographic"
            tabIndex={0}
            className="min-h-0 flex-1 overflow-auto overscroll-contain rounded border border-border bg-muted/20 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <div style={{ width: `${zoom * 100}%` }}>
              <img
                src={imageUrl}
                alt={title}
                className="block h-auto w-full max-w-none"
              />
            </div>
          </div>
          <a
            href={imageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="self-end text-xs font-medium text-primary hover:underline"
          >
            Open full-size image <ExternalLink className="inline h-3.5 w-3.5" />
          </a>
        </DialogContent>
      </Dialog>
    </section>
  );
}
