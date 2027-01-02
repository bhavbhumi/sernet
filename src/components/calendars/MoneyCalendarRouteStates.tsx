import { useState } from "react";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";

export function MoneyCalendarRouteError({ reset }: ErrorComponentProps) {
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
          Money Calendars are temporarily unavailable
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

export function MoneyCalendarNotFound() {
  return (
    <Layout>
      <main className="container-sernet section-padding text-center">
        <h1 className="text-2xl font-semibold">Money Calendar not found</h1>
        <p className="mt-3 text-muted-foreground">
          This calendar may have been moved or archived.
        </p>
        <Link to="/calendars/money" className="btn-primary mt-6 inline-flex">
          Back to Money Calendars
        </Link>
      </main>
    </Layout>
  );
}
