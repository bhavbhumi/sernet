import { createFileRoute } from "@tanstack/react-router";
import { CollectionContent } from "@/components/insights/CollectionContent";
import {
  CollectionNotFound,
  ContentRouteError,
} from "@/components/shared/ContentRouteStates";
import { insightsCollectionQueryOptions } from "@/lib/insightsPosts";
import { pageHead } from "@/lib/routeHead";
import { articlePath } from "@/lib/articleMetadata";

export const Route = createFileRoute("/insights/collections/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(
      insightsCollectionQueryOptions(params.slug),
    ),
  head: ({ loaderData }) => {
    const collection = loaderData?.collection;
    if (!collection)
      return {
        meta: [
          { title: "Collection unavailable | SERNET" },
          { name: "robots", content: "noindex, follow" },
        ],
      };
    const path = `/insights/collections/${collection.slug}`;
    const head = pageHead({
      title: collection.meta_title || collection.title,
      description: collection.meta_description || collection.description,
      exactTitle: Boolean(collection.meta_title),
      path,
    });
    const image = collection.cover_url
      ? new URL(collection.cover_url, "https://sernetindia.com").href
      : null;
    const itemList = {
      "@context": "https://schema.org",
      "@type": collection.kind === "course" ? "Course" : "CollectionPage",
      name: collection.title,
      description: collection.description,
      ...(collection.kind === "course" && collection.learning_outcomes
        ? { teaches: collection.learning_outcomes }
        : {}),
      url: `https://sernetindia.com${path}`,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: loaderData.lessons.length,
        itemListElement: loaderData.lessons.map((lesson, index) => ({
          "@type": "ListItem",
          position: lesson.collection_part ?? index + 1,
          name: lesson.title,
          url: `https://sernetindia.com${articlePath(lesson.id, lesson.content_type)}`,
        })),
      },
    };
    return {
      ...head,
      meta: [
        ...head.meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { property: "og:image:width", content: "1792" },
              { property: "og:image:height", content: "1008" },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(itemList).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: CollectionContent,
  notFoundComponent: CollectionNotFound,
  errorComponent: ContentRouteError,
});
