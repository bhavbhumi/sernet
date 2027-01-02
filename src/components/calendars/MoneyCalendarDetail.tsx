import { Copy, Download, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import {
  MONEY_CALENDAR_DISCLAIMER,
  moneyCalendarUrl,
  type MoneyCalendar,
} from "@/lib/moneyCalendars";
import { moneyCalendarSocialImage } from "@/lib/resourceSocial";
import { MoneyCalendarPreview } from "./MoneyCalendarPreview";

export function MoneyCalendarDetail({ calendar }: { calendar: MoneyCalendar }) {
  const shareUrl = moneyCalendarUrl(calendar);
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${calendar.title} — ${shareUrl}`)}`;
  const heroTitle =
    calendar.kind === "annual"
      ? `${calendar.year} Annual`
      : `${calendar.month} ${calendar.year}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      window.__lovableEvents?.track?.("project.money_calendar_link_copied", {
        calendar_slug: calendar.slug,
        year: calendar.year,
        calendar_type: calendar.kind,
      });
      toast.success("Calendar link copied");
    } catch {
      toast.error("Copy the link from your browser address bar instead.");
    }
  };

  return (
    <Layout>
      <SEOHead
        title={calendar.title}
        description={calendar.description}
        path={calendar.path}
        image={moneyCalendarSocialImage(calendar).url}
        type="website"
      />
      <PageHero
        title={heroTitle}
        highlight="Money Calendar"
        description={calendar.description}
        breadcrumbLabel="Money Calendars"
      />
      <main className="container-sernet section-padding">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 text-sm text-muted-foreground"
        >
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/calendars" className="hover:text-primary">
                Calendars
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/calendars/money" className="hover:text-primary">
                Money Calendars
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-foreground" aria-current="page">
              {calendar.title}
            </li>
          </ol>
        </nav>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <MoneyCalendarPreview calendar={calendar} />
          <aside className="min-w-0 lg:sticky lg:top-36 lg:self-start">
            <div className="rounded-lg border bg-card p-5">
              <h2 className="text-xl font-semibold text-foreground">
                Download &amp; share
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Original PNG · {calendar.width} × {calendar.height} pixels
              </p>
              <div className="mt-5 grid gap-2">
                <a
                  href={calendar.imageUrl}
                  download={calendar.downloadFilename}
                  className="btn-primary inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium"
                  onClick={() =>
                    window.__lovableEvents?.track?.(
                      "project.money_calendar_download_clicked",
                      {
                        calendar_slug: calendar.slug,
                        year: calendar.year,
                        calendar_type: calendar.kind,
                      },
                    )
                  }
                >
                  <Download className="h-4 w-4" /> Download original PNG
                </a>
                <Button type="button" variant="outline" onClick={copyLink}>
                  <Copy className="h-4 w-4" /> Copy link
                </Button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                  onClick={() =>
                    window.__lovableEvents?.track?.(
                      "project.money_calendar_whatsapp_share_clicked",
                      {
                        calendar_slug: calendar.slug,
                        year: calendar.year,
                        calendar_type: calendar.kind,
                      },
                    )
                  }
                >
                  <MessageCircle className="h-4 w-4" /> Share on WhatsApp
                </a>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Free download. The file is the original approved artwork with no
                changes.
              </p>
            </div>
            <div className="mt-5 rounded-lg border bg-muted/20 p-5">
              <h2 className="text-sm font-semibold text-foreground">
                Check before acting
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {MONEY_CALENDAR_DISCLAIMER}
              </p>
            </div>
          </aside>
        </div>
      </main>
    </Layout>
  );
}
