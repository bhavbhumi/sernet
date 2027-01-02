import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { Link } from "@/lib/router-compat";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { menuSections } from "./headerNavigation";

const linkClass =
  "block min-w-0 min-h-11 content-center py-2 text-[14px] leading-snug [overflow-wrap:anywhere] text-muted-foreground hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

export function FooterExperience() {
  const { t } = useTranslation();
  return (
    <div className="min-w-0">
      <h3 className="mb-2 text-[15px] font-medium text-foreground">
        {t("footer.experience")}
      </h3>
      <Link to="/insights" className={`${linkClass} flex flex-col items-start`}>
        <span className="font-medium text-foreground">{t("nav.insights")}</span>
        <span className="mt-1 text-[13px] text-muted-foreground">
          {t("footer.understand")}
        </span>
      </Link>
      {menuSections
        .filter((section) => section.titleKey !== "menu.signupLogin")
        .map((section) => (
          <Collapsible key={section.titleKey} className="min-w-0">
            <CollapsibleTrigger className="group flex min-h-11 w-full items-start justify-between gap-2 px-1 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="block text-[14px] font-medium text-foreground">
                  {t(section.titleKey)}
                </span>
                <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">
                  {t(
                    section.titleKey === "menu.resources"
                      ? "footer.do"
                      : "footer.informed",
                  )}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="mt-1 h-4 w-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
              />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="border-l border-border pl-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link to={link.href} className={linkClass}>
                      {link.name || t(link.nameKey || "")}
                    </Link>
                  </li>
                ))}
                {section.titleKey === "menu.updates" && (
                  <li>
                    <Link to="/awareness" className={linkClass}>
                      {t("footer.awarenessHub")}
                    </Link>
                  </li>
                )}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        ))}
    </div>
  );
}
