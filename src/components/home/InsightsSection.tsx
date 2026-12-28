import { Link } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { GradientBar } from "@/components/ui/GradientRing";
import { Skeleton } from "@/components/ui/skeleton";
import { InsightArticleCard } from "@/components/insights/InsightCards";
import { homeInsightsQueryOptions } from "@/lib/homeInsights";

const LIBRARY_LINKS = [
  { label: "Courses", kind: "course" },
  { label: "Collections", kind: "collection" },
  { label: "Series", kind: "series" },
  { label: "Articles", kind: "article" },
] as const;

export const InsightsSection = () => {
  const { t } = useTranslation();
  const {
    data: cards = [],
    isLoading,
    isError,
  } = useQuery(homeInsightsQueryOptions());

  return (
    <section
      aria-labelledby="home-insights-heading"
      className="section-padding bg-muted/30"
    >
      <div className="container-sernet">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2
              id="home-insights-heading"
              className="heading-lg min-w-0 text-foreground"
            >
              {t("insights.label")}
            </h2>
            <Link
              to="/insights"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <GradientBar className="mt-2 h-1.5 w-16" />
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Ideas, learning and perspectives for better financial decisions.
          </p>
        </motion.div>

        {isError ? (
          <p role="status" className="text-sm text-muted-foreground">
            Insights could not be loaded. Please try again shortly.
          </p>
        ) : (
          <div
            aria-label="Featured Insights stories"
            className="grid auto-cols-[88%] grid-flow-col snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3 md:auto-cols-auto md:grid-flow-row md:grid-cols-3 md:gap-6 md:overflow-visible [&>article]:min-w-0 [&>article]:snap-start"
          >
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-lg border border-border/50 bg-background"
                  >
                    <Skeleton className="aspect-video w-full" />
                    <div className="space-y-3 p-5">
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </div>
                ))
              : cards.map((card) => (
                  <InsightArticleCard key={card.id} post={card} />
                ))}
          </div>
        )}
        {cards.length > 1 && (
          <p className="mt-1 text-xs text-muted-foreground md:hidden">
            Swipe to explore →
          </p>
        )}

        <nav
          aria-label="Explore Insights library"
          className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-border/50 pt-3"
        >
          {LIBRARY_LINKS.map(({ label, kind }) => (
            <Link
              key={kind}
              to={`/insights?kind=${kind}`}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              {label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
};
