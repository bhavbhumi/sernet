import { companyHistory } from "@/lib/companyHistory";
import { useState, useEffect } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { SEOHead } from "@/components/shared/SEOHead";
import { motion, AnimatePresence } from "framer-motion";
import { CompanyContent } from "@/components/about/CompanyContent";
import { TeamContent } from "@/components/about/TeamContent";
import { CareersContent } from "@/components/about/CareersContent";
import { PressContent } from "@/components/about/PressContent";
import { RecognitionContent } from "@/components/about/RecognitionContent";
import { ReviewsContent } from "@/components/about/ReviewsContent";

const aboutTabs = [
  "Company",
  "Team",
  "Careers",
  "Press",
  "Recognition",
  "Reviews",
] as const;
type AboutTab = (typeof aboutTabs)[number];

const tabI18nKeys: Record<AboutTab, string> = {
  Company: "about.tabs.company",
  Team: "about.tabs.team",
  Careers: "about.tabs.careers",
  Press: "about.tabs.press",
  Recognition: "about.tabs.recognition",
  Reviews: "about.tabs.reviews",
};

const tabContent: Record<AboutTab, React.ReactNode> = {
  Company: <CompanyContent />,
  Team: <TeamContent />,
  Careers: <CareersContent />,
  Press: <PressContent />,
  Recognition: <RecognitionContent />,
  Reviews: <ReviewsContent />,
};

const About = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as AboutTab | null;
  const [activeTab, setActiveTab] = useState<AboutTab>(
    tabParam && aboutTabs.includes(tabParam) ? tabParam : "Company",
  );

  useEffect(() => {
    if (tabParam && aboutTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tab: AboutTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  return (
    <Layout>
      <SEOHead
        title="About SERNET"
        description={`SERNET Financial Services Pvt Ltd — a family financial-services legacy ${companyHistory.familyLegacyLabel.toLowerCase()}, incorporated ${companyHistory.incorporationLabel}. Across 54 cities and 18 countries.`}
        path="/about"
      />
      <PageHero
        title={t("about.title")}
        highlight={t("about.highlight")}
        description={t("about.description")}
        breadcrumbLabel={t("nav.about")}
      />
      <div className="border-b border-border sticky top-16 z-20 bg-background/95 backdrop-blur-xs">
        <div className="container-sernet">
          <div
            className="flex gap-8 overflow-x-auto"
            style={{ scrollbarWidth: "none" }}
          >
            {aboutTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`pb-3.5 pt-4 text-[1.0625rem] transition-colors relative whitespace-nowrap ${
                  activeTab === tab
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t(tabI18nKeys[tab])}
                {activeTab === tab && (
                  <motion.div
                    layoutId="about-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          {tabContent[activeTab]}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
};

export default About;
