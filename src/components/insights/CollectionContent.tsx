import { getRouteApi, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Layers,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { InlineNewsletter } from "@/components/insights/InlineNewsletter";
import { InsightArticleCard } from "@/components/insights/InsightCards";
import { insightsCollectionQueryOptions } from "@/lib/insightsPosts";
import {
  publicationLabel,
  isOrderedPublication,
  courseTopics,
  lessonLabel,
} from "@/lib/insightCollections";
import { postPath } from "@/lib/insightsTaxonomy";

export function CollectionContent() {
  const { slug } = getRouteApi("/insights/collections/$slug").useParams();
  const { data } = useSuspenseQuery(insightsCollectionQueryOptions(slug));
  const { collection, lessons, related } = data;
  const label = publicationLabel(collection.kind);
  const ordered =
    isOrderedPublication(collection.kind) &&
    lessons.some((lesson) => lesson.collection_part !== null);
  const isCourse = collection.kind === "course";
  const firstLesson = [...lessons].sort(
    (a, b) => (a.collection_part ?? 0) - (b.collection_part ?? 0),
  )[0];
  const path = `/insights/collections/${collection.slug}`;
  const image = collection.cover_url
    ? new URL(collection.cover_url, "https://sernetindia.com").href
    : undefined;

  return (
    <Layout>
      <SEOHead
        exactTitle={Boolean(collection.meta_title)}
        title={collection.meta_title || collection.title}
        description={collection.meta_description || collection.description}
        path={path}
        image={image}
        structuredDataManagedByRoute
      />
      <PageHero
        title={collection.title}
        description={collection.description}
        breadcrumbLabel={`Insights / ${label}s / ${collection.title}`}
      />
      <section
        className="container-sernet py-6 md:py-8"
        aria-labelledby="collection-lessons-heading"
      >
        <Link
          to="/insights"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Insights
        </Link>
        <div className="mb-6 flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
                {isCourse ? (
                  <GraduationCap className="h-3.5 w-3.5" />
                ) : (
                  <Layers className="h-3.5 w-3.5" />
                )}
                {label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                <Layers className="h-3.5 w-3.5" />
                {collection.parts}{" "}
                {isCourse
                  ? "lessons"
                  : collection.kind === "series"
                    ? "editions"
                    : "chapters / articles"}
              </span>
              {collection.availableFormats.map((format) => (
                <span
                  key={format}
                  className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-muted-foreground"
                >
                  {format}
                </span>
              ))}
            </div>
            <h2
              id="collection-lessons-heading"
              className="text-xl font-semibold text-foreground"
            >
              {isCourse
                ? "Course lessons"
                : collection.kind === "series"
                  ? "Series editions"
                  : "Collection chapters and articles"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isCourse
                ? "Explore any part independently, or begin at the first lesson for the full learning journey."
                : collection.kind === "series"
                  ? "Follow dated editions, newest first. Historical editions describe their original period."
                  : "Explore this focused subject library; numbered chapters offer a recommended reading sequence."}
            </p>
          </div>
          {ordered && firstLesson && (
            <Link
              to={postPath(firstLesson)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Start with{" "}
              {isCourse
                ? (lessonLabel(firstLesson) ?? "Lesson 1")
                : `Part ${String(firstLesson.collection_part ?? 1).padStart(2, "0")}`}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        {isCourse && (
          <dl className="mb-8 grid gap-4 rounded-lg border border-border bg-muted/20 p-5 sm:grid-cols-2">
            {[
              ["Learning path", collection.learning_path],
              ["Estimated learning time", collection.estimated_learning_time],
              ["Prerequisites", collection.prerequisites],
              ["Learning outcomes", collection.learning_outcomes],
            ].map(
              ([name, value]) =>
                value && (
                  <div key={name}>
                    <dt className="text-sm font-semibold">{name}</dt>
                    <dd className="mt-1 text-sm text-muted-foreground">
                      {value}
                    </dd>
                  </div>
                ),
            )}
          </dl>
        )}
        {related.length > 0 && (
          <nav
            aria-label="Related publications"
            className="mb-6 flex flex-wrap gap-3"
          >
            {related.map((item) => (
              <Link
                key={item.id}
                to="/insights/collections/$slug"
                params={{ slug: item.slug }}
                className="text-sm text-primary hover:underline"
              >
                {item.title}
              </Link>
            ))}
          </nav>
        )}
        {lessons.length > 0 ? (
          isCourse ? (
            <div className="space-y-8">
              {courseTopics(lessons).map((topic) => (
                <section key={topic.label} aria-label={topic.label}>
                  {(topic.number || topic.title) && (
                    <h3 className="mb-4 border-b border-border pb-3 text-lg font-semibold text-primary">
                      {topic.label}
                    </h3>
                  )}
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {topic.lessons.map((post) => (
                      <InsightArticleCard key={post.id} post={post} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {lessons.map((post) => (
                <InsightArticleCard key={post.id} post={post} />
              ))}
            </div>
          )
        ) : (
          <p className="py-16 text-center text-muted-foreground">
            This collection is being prepared.
          </p>
        )}
      </section>
      <div className="container-sernet pb-12">
        <InlineNewsletter />
      </div>
    </Layout>
  );
}
