import { InlineNewsletter } from "@/components/insights/InlineNewsletter";
import { getRouteApi } from "@tanstack/react-router";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { PostsContent } from "@/components/insights/PostsContent";
import { BulletinContent } from "@/components/insights/BulletinContent";
import { insightsPageNumber, insightsPagePath } from "@/lib/insightsPosts";
import { typeFromSlug } from "@/lib/insightsTaxonomy";

const Insights = () => {
  const search = getRouteApi("/insights/").useSearch();
  const type = typeFromSlug(search.tab ?? null);
  const page = insightsPageNumber(search.page);
  const isBulletin = search.tab === "bulletin";

  return (
    <Layout>
      <SEOHead
        title={`${type === "All" ? "Insights" : `${type} Insights`}${page > 1 ? ` — Page ${page}` : ""}`}
        description="Guides, explainers and considered market analysis from SERNET, organised by format, category and subcategory."
        path={insightsPagePath(search)}
        structuredDataManagedByRoute
      />
      <PageHero
        title="Stay ahead with expert"
        highlight="Insights"
        description="Guides, explainers and considered analysis — organised to help you understand what matters and make informed decisions."
      />

      {isBulletin ? <BulletinContent /> : <PostsContent />}
      <div className="container-sernet pb-12">
        <InlineNewsletter />
      </div>
    </Layout>
  );
};

export default Insights;
