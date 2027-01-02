import { useState } from "react";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";

export function ToolkitRouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);
  const retry = () => {
    setRetrying(true);
    void router
      .invalidate()
      .then(() => reset())
      .finally(() => setRetrying(false));
  };
  return (
    <Layout>
      <main className="container-sernet section-padding text-center">
        <h1 className="text-2xl font-semibold">
          Toolkits are temporarily unavailable
        </h1>
        <p className="mt-3 text-muted-foreground">
          Please try again in a moment.
        </p>
        <Button
          type="button"
          className="mt-6"
          onClick={retry}
          disabled={retrying}
        >
          {retrying ? "Trying again…" : "Try again"}
        </Button>
      </main>
    </Layout>
  );
}

export function ToolkitNotFound() {
  return (
    <Layout>
      <main className="container-sernet section-padding text-center">
        <h1 className="text-2xl font-semibold">Toolkit not found</h1>
        <p className="mt-3 text-muted-foreground">
          This toolkit may have been moved or archived.
        </p>
        <Link to="/toolkits" className="btn-primary mt-6 inline-flex">
          Back to Financial Toolkits
        </Link>
      </main>
    </Layout>
  );
}
