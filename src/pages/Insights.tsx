import { InlineNewsletter } from '@/components/insights/InlineNewsletter';
import { useSearchParams } from '@/lib/router-compat';
import { getRouteApi } from '@tanstack/react-router';
import { Layout } from '@/components/layout/Layout';
import { PageHero } from '@/components/layout/PageHero';
import { SEOHead } from '@/components/shared/SEOHead';
import { motion } from 'framer-motion';
import { LayoutGrid, TrendingUp, PiggyBank, ShieldCheck, CandlestickChart, Landmark, Wallet, Newspaper, type LucideIcon } from 'lucide-react';
import { PostsContent } from '@/components/insights/PostsContent';
import { BulletinContent } from '@/components/insights/BulletinContent';
import { insightsPageNumber, insightsPagePath } from '@/lib/insightsPosts';
import { POST_TYPES, typeSlug, typeFromSlug } from '@/lib/insightsTaxonomy';
import { insightsCollection } from '@/lib/insightsEditorial';

// Topic icons tinted with the four logo colours (blue, red, green, yellow), cycling.
const TOPIC_ICON: Record<string, { icon: LucideIcon; tone: string }> = {
  'Macro & Markets': { icon: TrendingUp, tone: 'text-primary' },
  Investment: { icon: PiggyBank, tone: 'text-[hsl(var(--sernet-red))]' },
  Insurance: { icon: ShieldCheck, tone: 'text-success' },
  Trading: { icon: CandlestickChart, tone: 'text-[hsl(var(--sernet-yellow))]' },
  Credit: { icon: Landmark, tone: 'text-primary' },
  'Personal Finance': { icon: Wallet, tone: 'text-[hsl(var(--sernet-red))]' },
};
const tabs = [
  { slug: 'all', label: 'All Posts', icon: LayoutGrid, tone: 'text-muted-foreground' },
  ...POST_TYPES.map((t) => ({ slug: typeSlug(t), label: t, ...TOPIC_ICON[t] })),
  { slug: 'bulletin', label: 'Bulletin', icon: Newspaper, tone: 'text-success' },
];

const Insights = () => {
  const [, setParams] = useSearchParams();
  const search = getRouteApi('/insights/').useSearch();
  const params = new URLSearchParams(Object.entries(search).map(([key, value]) => [key, String(value)]));
  const raw = (params.get('tab') ?? 'all').toLowerCase();
  const active = tabs.some((t) => t.slug === raw) ? raw : 'all';
  const activeLabel = tabs.find((t) => t.slug === active)!.label;
  const page = insightsPageNumber(search.page);
  const archive = insightsCollection(search.collection) === 'archive';

  return (
    <Layout>
      <SEOHead
        title={`${archive ? 'News Archive' : active === 'all' ? 'Insights' : `${activeLabel} Insights`}${page > 1 ? ` — Page ${page}` : ''}`}
        description="Guides, explainers and market analysis from SERNET, with historical daily news preserved in a separate archive."
        path={insightsPagePath(search)}
        structuredDataManagedByRoute
      />
      <PageHero
        title="Stay ahead with expert"
        highlight="Insights"
        description="Guides, explainers and considered analysis — organised to help you understand what matters and make informed decisions."
      />

      <div className="border-b border-border sticky top-16 z-20 bg-background/95 backdrop-blur-xs">
        <div className="container-sernet">
          <div className="flex gap-8 overflow-x-auto" style={{ scrollbarWidth: 'none' }} role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.slug}
                role="tab"
                aria-selected={active === tab.slug}
                onClick={() => setParams({ ...(tab.slug === 'all' ? {} : { tab: tab.slug }), ...(archive && tab.slug !== 'bulletin' ? { collection: 'archive' } : {}) })}
                className={`pb-3.5 pt-4 text-[1.0625rem] transition-colors relative whitespace-nowrap inline-flex items-center gap-2 ${
                  active === tab.slug ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <tab.icon className={`h-4 w-4 ${tab.tone}`} aria-hidden="true" />
                {tab.label}
                {active === tab.slug && (
                  <motion.div layoutId="insights-tab-underline" className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {active === 'bulletin' ? <BulletinContent /> : <PostsContent key={active} type={typeFromSlug(active)} />}
      <div className="container-sernet pb-12"><InlineNewsletter /></div>
    </Layout>
  );
};

export default Insights;
