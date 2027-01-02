import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/shared/SEOHead";
import { ToolkitDetailContent } from "@/components/toolkits/ToolkitDetailContent";
import {
  ToolkitNotFound,
  ToolkitRouteError,
} from "@/components/toolkits/ToolkitRouteStates";
import { Link } from "@/lib/router-compat";
import { pageHead } from "@/lib/routeHead";
import { toolkitDetailQueryOptions, toolkitPath } from "@/lib/toolkits";

export const Route = createFileRoute("/toolkits/$slug")({
  loader: async ({ params, context }) => {
    const toolkit = await context.queryClient.ensureQueryData(
      toolkitDetailQueryOptions(params.slug),
    );
    if (!toolkit) throw notFound();
    return toolkit;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      const fallback = pageHead({
        title: "Financial Toolkits",
        description: "Practical tools for everyday financial decisions.",
        path: "/toolkits",
      });
      return {
        ...fallback,
        meta: [
          ...fallback.meta,
          { name: "robots", content: "noindex, follow" },
        ],
      };
    }
    const base = pageHead({
      title: loaderData.title,
      description: loaderData.short_description,
      path: toolkitPath(loaderData.slug),
    });
    return {
      ...base,
      meta: [
        ...base.meta,
        ...(loaderData.cover_url?.startsWith("https://")
          ? [
              { property: "og:image", content: loaderData.cover_url },
              { name: "twitter:image", content: loaderData.cover_url },
            ]
          : []),
        { property: "og:type", content: "article" },
      ],
    };
  },
  component: ToolkitDetailRoute,
  errorComponent: ToolkitRouteError,
  notFoundComponent: ToolkitNotFound,
});

function ToolkitDetailRoute() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(toolkitDetailQueryOptions(slug));
  if (!data) throw notFound();
  return (
    <Layout>
      <SEOHead
        title={data.title}
        description={data.short_description}
        path={toolkitPath(data.slug)}
        type="article"
        image={
          data.cover_url?.startsWith("https://") ? data.cover_url : undefined
        }
      />
      <main className="container-sernet section-padding">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 text-sm text-muted-foreground"
        >
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link to="/toolkits" className="hover:text-primary">
                Financial Toolkits
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li className="text-foreground" aria-current="page">
              {data.title}
            </li>
          </ol>
        </nav>
        <h1 className="mb-6 max-w-4xl text-3xl font-bold leading-tight sm:text-4xl">
          {data.title}
        </h1>
        <ToolkitDetailContent toolkit={data} />
      </main>
    </Layout>
  );
}
