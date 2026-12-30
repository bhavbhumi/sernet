import {
  ArrowDown,
  ArrowRight,
  ArrowDownToLine,
  ArrowLeftRight,
  Repeat2,
} from "lucide-react";

const plans = [
  {
    id: "sip-flow",
    label: "SIP · Invest regularly",
    fullName: "Systematic Investment Plan",
    icon: Repeat2,
    steps: ["Bank account", "Regular investment", "Mutual fund units"],
    description:
      "Periodic contributions buy units at the applicable NAV. SIP is an investing method, not a separate fund category or a guaranteed return.",
    status:
      "Verified monthly data below: contributions, AUM and account activity. Reporting periods appear with each chart and source table.",
    source: "https://www.amfiindia.com/mutual-fund",
    sourceLabel: "AMFI · SIP data",
  },
  {
    id: "swp",
    label: "SWP · Withdraw regularly",
    fullName: "Systematic Withdrawal Plan",
    icon: ArrowDownToLine,
    steps: ["Mutual fund units", "Periodic redemption", "Bank account"],
    description:
      "Units are redeemed to fund the chosen withdrawal. Payouts can include invested capital; they are not assured income or guaranteed returns.",
    status:
      "Data pending · Separate industry withdrawal amounts, active SWP accounts and monthly history were not found in the AMFI reports checked. Total redemptions are not SWP totals.",
    source:
      "https://www.mutualfundssahihai.com/en/what-systematic-withdrawal-plan-swp",
    sourceLabel: "AMFI education · SWP explained",
  },
  {
    id: "stp",
    label: "STP · Transfer regularly",
    fullName: "Systematic Transfer Plan",
    icon: ArrowLeftRight,
    steps: ["Source scheme", "Periodic transfer", "Destination scheme"],
    description:
      "Transfer between schemes of the same fund house: redeem in the source and buy in the destination. Exit loads and capital-gains tax may apply to the redemption.",
    status:
      "Data pending · Separate industry transfer amounts, active STP accounts and monthly history were not found in the AMFI reports checked. Overall switches are not STP totals.",
    source: "https://www.mutualfundssahihai.com/en/glossary/s",
    sourceLabel: "AMFI education · STP explained",
  },
];

/** Explain transaction direction without fabricating missing industry histories. */
export function SystematicPlanFlows({ selected }: { selected?: string }) {
  return (
    <div className="grid gap-4 mt-4">
      {plans
        .filter(
          (plan) =>
            !selected ||
            (selected === "SIP"
              ? plan.id === "sip-flow"
              : plan.id === selected.toLowerCase()),
        )
        .map((plan) => (
          <section
            key={plan.id}
            id={plan.id}
            aria-label={plan.fullName}
            className="scroll-mt-36 rounded-lg border border-border bg-background/50 p-4 sm:p-5 min-w-0"
          >
            <div className="flex items-center gap-2">
              <plan.icon className="h-5 w-5 shrink-0 text-primary" />
              <h5 className="text-sm font-semibold">{plan.label}</h5>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {plan.fullName}
            </p>
            <div
              role="img"
              aria-label={`${plan.fullName} flow: ${plan.steps.join(" → ")}`}
              className="flex flex-col sm:flex-row items-center gap-2 mt-4"
            >
              {plan.steps.map((step, index) => (
                <div key={step} className="contents">
                  {index > 0 && (
                    <>
                      <ArrowRight
                        aria-hidden="true"
                        className="hidden sm:block w-5 h-5 shrink-0 text-primary"
                      />
                      <ArrowDown
                        aria-hidden="true"
                        className="sm:hidden w-5 h-5 shrink-0 text-primary"
                      />
                    </>
                  )}
                  <div className="w-full sm:flex-1 min-w-0 rounded-md border border-primary/20 bg-primary/5 p-3 text-center text-xs font-medium">
                    {step}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground mt-4">
              {plan.description}
            </p>
            <div
              className={`mt-3 rounded-md border p-3 text-xs leading-relaxed ${plan.id === "sip-flow" ? "border-primary/20 bg-primary/5" : "border-dashed border-border bg-muted/30"}`}
            >
              {plan.status}
            </div>
            <a
              href={plan.source}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-primary mt-3 underline underline-offset-4"
            >
              {plan.sourceLabel}
              <ArrowRight aria-hidden="true" className="h-3 w-3" />
            </a>
          </section>
        ))}
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        These diagrams explain cash-flow direction, not investment performance.
        SWP/STP source links explain the facilities; they do not provide the
        missing industry statistics. Scheme terms, market risk, taxes and exit
        loads must be considered.
      </p>
    </div>
  );
}
