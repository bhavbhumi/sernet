import { useQueryClient } from "@tanstack/react-query";
import {
  Link,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Layout } from "@/components/layout/Layout";

export function ArticleNotFound() {
  return (
    <Layout>
      <div className="container-sernet py-24 text-center">
        <h1 className="text-2xl font-semibold mb-4">Article not found</h1>
        <p className="text-muted-foreground mb-6">
          This article is unavailable or has not been published.
        </p>
        <Link to="/insights" className="text-primary underline">
          Back to Insights
        </Link>
      </div>
    </Layout>
  );
}

export function CollectionNotFound() {
  return (
    <Layout>
      <div className="container-sernet py-24 text-center">
        <h1 className="text-2xl font-semibold mb-4">Collection not found</h1>
        <p className="text-muted-foreground mb-6">
          This collection is unavailable or has not been published.
        </p>
        <Link to="/insights" className="text-primary underline">
          Back to Insights
        </Link>
      </div>
    </Layout>
  );
}

export function ContentRouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  return (
    <Layout>
      <div className="container-sernet py-24 text-center">
        <h1 className="text-2xl font-semibold mb-4">
          Content temporarily unavailable
        </h1>
        <p className="text-muted-foreground mb-6">
          Please try again. This content has not been removed.
        </p>
        <button
          className="btn-primary"
          onClick={async () => {
            await queryClient.invalidateQueries({
              predicate: (query) =>
                ["article", "insights-page", "insight-collection"].includes(
                  String(query.queryKey[0]),
                ),
            });
            await router.invalidate();
            reset();
          }}
        >
          Try again
        </button>
      </div>
    </Layout>
  );
}
