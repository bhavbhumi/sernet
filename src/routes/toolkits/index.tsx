import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarDays } from "lucide-react";
import { ToolkitCard } from "@/components/toolkits/ToolkitCard";
import {
  ToolkitNotFound,
  ToolkitRouteError,
} from "@/components/toolkits/ToolkitRouteStates";
import { filterToolkits, toolkitsQueryOptions } from "@/lib/toolkits";
import { pageHead } from "@/lib/routeHead";
import {
  collectionSocialImage,
  withResourceSocialImage,
} from "@/lib/resourceSocial";

type ToolkitSearch = { q?: string; category?: string };

const toolkitsSocialImage = collectionSocialImage("toolkits");

export const Route = createFileRoute("/toolkits/")({
  validateSearch: (search: Record<string, unknown>): ToolkitSearch => ({
    q: typeof search["q"] === "string" ? search["q"] : undefined,
    category:
      typeof search["category"] === "string" ? search["category"] : undefined,
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(toolkitsQueryOptions()),
  head: () =>
    withResourceSocialImage(
      pageHead({
        title: "Financial Toolkits",
        description: "Practical tools for everyday financial decisions.",
        path: "/toolkits",
      }),
      toolkitsSocialImage,
    ),
  component: ToolkitsRoute,
  errorComponent: ToolkitRouteError,
  notFoundComponent: ToolkitNotFound,
});

function ToolkitsRoute() {
  const { data: toolkits } = useSuspenseQuery(toolkitsQueryOptions());
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/toolkits/" });
  const query = search.q ?? "";
  const category = search.category ?? "";
  const categories = Array.from(
    new Map(
      toolkits.map((toolkit) => [toolkit.category.slug, toolkit.category]),
    ).values(),
  );
  const visibleToolkits = filterToolkits(toolkits, query, category);
  const showSearch = toolkits.length >= 7;
  const showCategories = categories.length >= 2;

  const setQuery = (value: string) => {
    void navigate({
      search: (previous) => {
        const next: ToolkitSearch = { ...previous };
        if (value) next.q = value;
        else delete next.q;
        return next;
      },
    });
  };
  const setCategory = (value: string) => {
    void navigate({
      search: (previous) => {
        const next: ToolkitSearch = { ...previous };
        if (value && value !== "all") next.category = value;
        else delete next.category;
        return next;
      },
    });
  };

  return (
    <Layout>
      <SEOHead
        title="Financial Toolkits"
        description="Practical tools for everyday financial decisions."
        path="/toolkits"
        image={toolkitsSocialImage.url}
        type="website"
      />
      <PageHero
        title="Financial"
        highlight="Toolkits"
        description="Practical tools for everyday financial decisions."
        breadcrumbLabel="Financial Toolkits"
      />
      <main
        className="container-sernet section-padding"
        aria-label="Financial Toolkits"
      >
        <div className="mb-8 flex flex-col gap-4 rounded-lg border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <CalendarDays className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-foreground">
                Money Calendars
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Free annual and monthly calendars for market holidays, economic
                releases and money dates.
              </p>
            </div>
          </div>
          <Link
            to="/calendars/money"
            className="btn-primary inline-flex shrink-0 items-center justify-center"
          >
            Explore Money Calendars
          </Link>
        </div>
        {(showSearch || showCategories) && (
          <div className="mb-8 grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2">
            {showSearch && (
              <div>
                <label
                  htmlFor="toolkit-search"
                  className="mb-2 block text-sm font-medium"
                >
                  Search toolkits
                </label>
                <Input
                  id="toolkit-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by title, topic or audience"
                />
              </div>
            )}
            {showCategories && (
              <div>
                <label
                  htmlFor="toolkit-category"
                  className="mb-2 block text-sm font-medium"
                >
                  Category
                </label>
                <Select value={category || "all"} onValueChange={setCategory}>
                  <SelectTrigger id="toolkit-category">
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categories.map((item) => (
                      <SelectItem key={item.slug} value={item.slug}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        )}
        {toolkits.length === 0 ? (
          <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
            No toolkits are available yet. Please check back soon.
          </div>
        ) : visibleToolkits.length === 0 ? (
          <div className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
            No toolkits match these filters.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleToolkits.map((toolkit) => (
              <ToolkitCard key={toolkit.id} toolkit={toolkit} />
            ))}
          </div>
        )}
      </main>
    </Layout>
  );
}
