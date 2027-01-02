import { errorMessage } from "@/lib/dataTypes";
import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { MapPin, Phone, Mail, ChevronDown, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { FooterExperience } from "./FooterExperience";

import sernetLogo from "@/assets/sernet-logo.webp";
import {
  useSiteSettings,
  type IdentitySettings,
} from "@/hooks/useSiteSettings";
import { distributorRegistrations, distributorScope } from "@/lib/legalConfig";

const footerLinks = {
  company: [
    { nameKey: "about.tabs.company", href: "/about?tab=Company" },
    { nameKey: "footer.careers", href: "/about?tab=Careers" },
    { nameKey: "footer.press", href: "/about?tab=Press" },
    { nameKey: "footer.recognition", href: "/about?tab=Recognition" },
    { nameKey: "footer.reviews", href: "/about?tab=Reviews" },
  ],
  explore: [
    { nameKey: "common.knowMore", label: "Tick Funds", href: "/tickfunds" },
    { nameKey: "common.knowMore", label: "Tushil", href: "/tushil" },
    { nameKey: "common.knowMore", label: "Choice FinX", href: "/choicefinx" },
  ],
  support: [
    { nameKey: "footer.contactUs", href: "/contact" },
    { nameKey: "footer.helpDesk", href: "/support" },
    { nameKey: "footer.opinions", href: "/opinions" },
    { nameKey: "footer.quickLinks", href: "/quick-links" },
    { nameKey: "footer.investorCharter", href: "/investor-charter" },
  ],
};

const socialIcons: Record<string, React.ReactNode> = {
  Facebook: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
  Instagram: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
        clipRule="evenodd"
      />
    </svg>
  ),
  LinkedIn: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  YouTube: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z"
        clipRule="evenodd"
      />
    </svg>
  ),
  WhatsApp: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  ),
  Telegram: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  ),
};

// Maps DB identity keys to platform display names
const SOCIAL_PLATFORM_MAP: { key: string; name: string }[] = [
  { key: "social_facebook", name: "Facebook" },
  { key: "social_instagram", name: "Instagram" },
  { key: "social_linkedin", name: "LinkedIn" },
  { key: "social_youtube", name: "YouTube" },
  { key: "social_whatsapp", name: "WhatsApp" },
  { key: "social_telegram", name: "Telegram" },
];

function buildSocialLinks(identity?: IdentitySettings) {
  if (!identity) {
    // Fallback defaults
    return [
      { name: "Facebook", href: "https://www.facebook.com/sernetfspl/" },
      { name: "Instagram", href: "https://www.instagram.com/sernetfspl" },
      {
        name: "LinkedIn",
        href: "https://www.linkedin.com/company/sernetfspl/",
      },
      { name: "YouTube", href: "https://www.youtube.com/@sernetfspl" },
      { name: "WhatsApp", href: "https://wa.me/919206767670" },
      { name: "Telegram", href: "https://t.me/sernetindia" },
    ];
  }
  return SOCIAL_PLATFORM_MAP.map(({ key, name }) => ({
    name,
    href:
      typeof identity[key as keyof IdentitySettings] === "string"
        ? identity[key as keyof IdentitySettings]
        : "",
  })).filter((s) => s.href && s.href.length > 0);
}

const legalLinks: { nameKey?: string; label?: string; href: string }[] = [
  { nameKey: "footer.terms", href: "/legal?tab=terms" },
  { nameKey: "footer.privacy", href: "/legal?tab=privacy" },
  { nameKey: "footer.policies", href: "/legal?tab=policies" },
  { label: "Disclosures", href: "/legal?tab=disclosures" },
  { label: "Grievances", href: "/legal?tab=grievances" },
  { label: "Sitemap", href: "/sitemap" },
];

const FooterDisclosure = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-8 pt-6 border-t border-border">
      {/* First paragraph always visible */}
      <p className="text-[12px] text-muted-foreground leading-relaxed">
        <span className="font-semibold text-foreground">
          Distribution capacity:
        </span>{" "}
        {distributorScope}
      </p>
      <div className="mt-3 grid gap-3 lg:grid-cols-2 text-xs text-muted-foreground">
        {distributorRegistrations.map((item) => (
          <p key={item.authority}>
            <span className="font-semibold text-foreground">
              {item.authority}: {item.registration}
            </span>{" "}
            · EUIN {item.euin}
            <br />
            {item.role} · Valid until {item.validUntil}
          </p>
        ))}
      </div>

      {/* Collapsible rest */}
      <div
        className={`space-y-3 mt-3 overflow-hidden transition-all duration-300 ${expanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0 md:max-h-[1000px] md:opacity-100"}`}
      >
        <p className="text-[12px] text-muted-foreground leading-relaxed">
          Mutual fund schemes and PMS portfolios are provided by their
          respective AMCs and portfolio managers. Trading, insurance and other
          partner services operate under the respective provider’s own
          registrations and terms. Partner registrations are not SERNET’s
          registrations. See{" "}
          <Link
            to="/legal?tab=disclosures"
            className="text-primary hover:underline"
          >
            Disclosures
          </Link>{" "}
          for registrations, product empanelments and commission schedules.
        </p>
        <p className="text-[12px] text-muted-foreground leading-relaxed">
          We do not guarantee returns on any financial products or services what
          so ever. The tax treatment of these financial products is subject to
          individual circumstances and may change in the future.
        </p>
        <p className="text-[12px] text-muted-foreground leading-relaxed">
          <span className="font-semibold text-foreground">
            Investor protection:
          </span>{" "}
          Read all scheme and PMS documents before investing. Use authorised
          payment channels, keep KYC and contact details current, and never
          share passwords or OTPs. We do not offer assured returns or authorise
          anyone to trade on behalf of others. Report suspicious requests
          through{" "}
          <Link to="/support" className="text-primary hover:underline">
            Support
          </Link>
          .
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="font-semibold text-foreground">
            Compliance queries:
          </span>{" "}
          <a
            href="mailto:compliance@sernetindia.com"
            className="text-primary hover:underline"
          >
            compliance@sernetindia.com
          </a>{" "}
          · <span className="font-semibold text-foreground">Complaints:</span>{" "}
          <a
            href="mailto:complaint@sernetindia.com"
            className="text-primary hover:underline"
          >
            complaint@sernetindia.com
          </a>
          . See our{" "}
          <Link
            to="/legal?tab=grievances"
            className="text-primary hover:underline"
          >
            Grievance Redressal
          </Link>{" "}
          process for product-specific escalation.
        </p>
      </div>

      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="sm"
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="md:hidden flex items-center gap-1 mt-2 text-xs text-primary hover:underline"
      >
        {expanded ? "Show less" : "Read full disclaimer"}
        <ChevronDown
          className={`w-3 h-3 transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </Button>
    </div>
  );
};

const PREFERENCE_OPTIONS = [
  { key: "resources", label: "Resources" },
  { key: "articles", label: "Articles" },
  { key: "promotions", label: "Promotions" },
];

export const FooterNewsletterForm = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [preferences, setPreferences] = useState<string[]>([
    "resources",
    "articles",
    "promotions",
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const { t } = useTranslation();

  const isValidEmail = (e: string) =>
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/.test(
      e,
    );

  const togglePref = (key: string) => {
    setPreferences((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !firstName) return;
    if (!preferences.length) {
      setError("Please choose at least one subscription preference");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const { error: dbError } = await supabase.rpc("subscribe_newsletter", {
        _first_name: firstName,
        _last_name: lastName || "",
        _email: email.trim().toLowerCase(),
        _preferences: preferences,
      });
      if (dbError) throw dbError;
      setSubmitted(true);
      setFirstName("");
      setLastName("");
      setEmail("");
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      setError(errorMessage(err) || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 w-full space-y-3">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-center gap-3"
        aria-label="Newsletter subscription"
      >
        <Input
          type="text"
          placeholder={t("insights.firstName")}
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
          className="h-9 text-sm"
          aria-label="First name"
        />
        <Input
          type="text"
          placeholder={t("insights.lastName")}
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="h-9 text-sm"
          aria-label="Last name"
        />
        <Input
          type="email"
          placeholder={t("insights.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-9 text-sm min-w-[200px] flex-[3]"
          aria-label="Email address"
        />
        <Button
          type="submit"
          size="sm"
          disabled={submitting}
          className="w-full sm:w-auto gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          {submitting
            ? "..."
            : submitted
              ? "✓ Request received"
              : t("insights.subscribe")}
        </Button>
      </form>
      <div className="flex items-center gap-5">
        {PREFERENCE_OPTIONS.map((opt) => (
          <label
            key={opt.key}
            className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer"
          >
            <Checkbox
              checked={preferences.includes(opt.key)}
              onCheckedChange={() => togglePref(opt.key)}
              className="h-3.5 w-3.5"
            />
            {opt.label}
          </label>
        ))}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {submitted && (
        <p role="status" className="text-xs text-muted-foreground">
          Request received. Existing subscription preferences are unchanged.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        For preference changes, reactivation or unsubscribe, email{" "}
        <a
          className="text-primary underline"
          href="mailto:support@sernetindia.com?subject=Newsletter%20subscription"
        >
          support@sernetindia.com
        </a>{" "}
        from your subscribed address.
      </p>
    </div>
  );
};

export const Footer = () => {
  const { t } = useTranslation();
  const { data: settings } = useSiteSettings();
  const footerCfg = settings?.footer;

  return (
    <footer
      className="bg-muted/30 border-t border-border"
      role="contentinfo"
      aria-label="Site footer"
    >
      <div className="container-sernet py-8 md:py-10">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,4fr)] gap-8">
          {/* Brand & Contact Column */}
          <div className="min-w-0">
            <Link to="/" className="inline-block mb-4">
              <img
                src={sernetLogo}
                alt="SERNET Financial Services logo"
                className="h-[25px] w-auto dark:brightness-0 dark:invert"
              />
            </Link>

            {/* Registration Info */}
            <div className="text-[13px] text-muted-foreground mb-4">
              <p>CIN: U67190MH2004PTC144955</p>
              <p>DUNS: 87-698-3973</p>
            </div>

            {/* Google Map Embed */}
            <div className="mb-4">
              <div className="relative overflow-hidden rounded-md border border-border hover:border-primary transition-colors">
                <iframe
                  src="https://maps.google.com/maps?q=SERNET+Financial+Services+Pvt+Ltd,+B201+Hemu+Classic,+SV+Road,+Malad+West,+Mumbai+400064&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="120"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="SERNET Office Location"
                  className="pointer-events-none"
                />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=SERNET+Financial+Services+Pvt+Ltd+B201+Hemu+Classic+SV+Road+Malad+West+Mumbai+400064"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 z-10"
                  aria-label="Open SERNET office location in Google Maps"
                />
              </div>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-6">
            {/* Company Column */}
            <div className="min-w-0">
              <h3 className="text-[15px] font-medium text-foreground mb-2">
                {t("footer.company")}
              </h3>
              <ul className="space-y-0">
                {footerLinks.company.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="block min-w-0 min-h-11 content-center py-2 text-[14px] leading-snug [overflow-wrap:anywhere] text-muted-foreground hover:text-primary active:text-primary visited:text-muted-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {t(link.nameKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Explore Column */}
            <div className="min-w-0">
              <h3 className="text-[15px] font-medium text-foreground mb-2">
                {t("footer.explore")}
              </h3>
              <ul className="space-y-0">
                {footerLinks.explore.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="block min-w-0 min-h-11 content-center py-2 text-[14px] leading-snug [overflow-wrap:anywhere] text-muted-foreground hover:text-primary active:text-primary visited:text-muted-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {link.label || t(link.nameKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <FooterExperience />

            {/* Support Column */}
            <div className="min-w-0">
              <h3 className="text-[15px] font-medium text-foreground mb-2">
                {t("footer.support")}
              </h3>
              <ul className="space-y-0">
                {footerLinks.support.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="block min-w-0 min-h-11 content-center py-2 text-[14px] leading-snug [overflow-wrap:anywhere] text-muted-foreground hover:text-primary active:text-primary visited:text-muted-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {t(link.nameKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Contact + Social — full-width row */}
        <div className="mt-6 flex items-center justify-between gap-4 flex-wrap text-[13px]">
          <div className="flex items-center gap-4 flex-wrap">
            <a
              href="tel:+919206767670"
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>+91 920 6767 670</span>
            </a>
            <span className="text-muted-foreground/30">|</span>
            <a
              href="mailto:contact@sernetindia.com"
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>contact@sernetindia.com</span>
            </a>
          </div>
          <div className="inline-flex items-center gap-2.5">
            {buildSocialLinks(settings?.identity).map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label={`Follow SERNET on ${social.name}`}
              >
                {socialIcons[social.name]}
              </a>
            ))}
          </div>
        </div>

        {/* Newsletter Signup Strip */}
        {footerCfg?.show_newsletter !== false && (
          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="flex items-center gap-2 shrink-0">
                <Mail className="w-5 h-5 text-primary" />
                <h3 className="text-[15px] font-medium text-foreground">
                  {t("insights.newsletter")}
                </h3>
              </div>
              <FooterNewsletterForm />
            </div>
          </div>
        )}

        {/* Disclosure Section - collapsible on mobile */}
        <FooterDisclosure />
      </div>

      {/* Marquee Ribbon */}
      <div className="bg-primary/10 border-y border-primary/20 py-2 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap">
          <span className="text-[13px] text-primary mx-8">
            Investments in Securities Market, Mutual Fund, PMS, AIF are subject
            to market and other risks, read all related documents carefully
            before investing. &nbsp;|&nbsp; There is no assurance of returns,
            and past performance is not indicative of future performance.
            &nbsp;|&nbsp; Investments in Company Fixed Deposits are subject to
            Credit Risk, Interest Rate Risk, and Liquidity Risk. &nbsp;|&nbsp;
            Digital Gold and Silver Investments are subject to Price Volatility
            and Market Risk. &nbsp;|&nbsp; Insurance is a subject matter of
            solicitation. Please read details on risk factors, terms,
            conditions, exclusions and sales brochure carefully before
            concluding a sale. &nbsp;&nbsp;&nbsp;
          </span>
          <span className="text-[13px] text-primary mx-8">
            Investments in Securities Market, Mutual Fund, PMS, AIF are subject
            to market and other risks, read all related documents carefully
            before investing. &nbsp;|&nbsp; There is no assurance of returns,
            and past performance is not indicative of future performance.
            &nbsp;|&nbsp; Investments in Company Fixed Deposits are subject to
            Credit Risk, Interest Rate Risk, and Liquidity Risk. &nbsp;|&nbsp;
            Digital Gold and Silver Investments are subject to Price Volatility
            and Market Risk. &nbsp;|&nbsp; Insurance is a subject matter of
            solicitation. Please read details on risk factors, terms,
            conditions, exclusions and sales brochure carefully before
            concluding a sale. &nbsp;&nbsp;&nbsp;
          </span>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-muted/50 border-t border-border">
        <div className="container-sernet py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[13px]">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-muted-foreground">
              <span>
                {footerCfg?.copyright_text || `© ${t("footer.madeWith")}, 2025`}
              </span>
            </div>
            <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2">
              {legalLinks.map((link, index) => (
                <span key={link.href} className="flex items-center gap-4">
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label ?? t(link.nameKey || "")}
                  </Link>
                  {index < legalLinks.length - 1 && (
                    <span className="text-muted-foreground/50">|</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
