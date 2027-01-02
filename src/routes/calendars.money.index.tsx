import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { CalendarTabs } from "@/components/calendars/CalendarTabs";
import { MoneyCalendarListing } from "@/components/calendars/MoneyCalendarListing";
import { moneyCalendars, moneyCalendarsHead } from "@/lib/moneyCalendars";
import { collectionSocialImage } from "@/lib/resourceSocial";

export const Route = createFileRoute("/calendars/money/")({
  head: () => moneyCalendarsHead(),
  component: MoneyCalendarsRoute,
});

function MoneyCalendarsRoute() {
  return (
    <Layout>
      <SEOHead
        title="Money Calendars"
        description="Free SERNET annual and monthly money calendars with market holidays, economic releases and financial planning dates."
        path="/calendars/money"
        image={
          collectionSocialImage(
            "money-calendars",
            moneyCalendars[0]?.sha256.slice(0, 16) ?? "v1",
          ).url
        }
        type="website"
      />
      <PageHero
        title="Money"
        highlight="Calendars"
        description="Free annual and monthly calendars for market holidays, economic releases and financial planning dates."
        breadcrumbLabel="Money Calendars"
      />
      <CalendarTabs activeTab="money" />
      <main
        className="container-sernet section-padding"
        aria-label="Money Calendars"
      >
        <MoneyCalendarListing />
      </main>
    </Layout>
  );
}
