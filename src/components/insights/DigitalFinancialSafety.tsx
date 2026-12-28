import { useState } from "react";
import { Button } from "@/components/ui/button";

export const SAFETY_CHECKLIST_MARKER = "[[digital-financial-safety-checklist]]";
export const CYBER_HELP_MARKER = "[[financial-cyber-fraud-help]]";

const groups = [
  {
    title: "Secure your identity",
    items: [
      "Use unique passwords for banking and investment accounts.",
      "Enable multi-factor authentication wherever available.",
      "Keep your registered mobile number and email address updated.",
      "Never disclose OTPs, PINs, passwords or CVVs.",
    ],
  },
  {
    title: "Secure your devices",
    items: [
      "Install financial applications only from trusted official sources.",
      "Keep your operating system and applications updated.",
      "Avoid unknown APK files and remote-access applications.",
      "Avoid banking through unsecured public Wi-Fi.",
    ],
  },
  {
    title: "Secure your transactions",
    items: [
      "Enable SMS and email transaction alerts.",
      "Set appropriate transaction and card limits.",
      "Review account statements and registered beneficiaries.",
      "Verify payment requests independently before transferring money.",
    ],
  },
  {
    title: "Prepare for emergencies",
    items: [
      "Save your bank's official fraud-reporting number.",
      "Maintain a reasonable alternative payment arrangement.",
      "Know the national cybercrime helpline: 1930.",
      "Educate family members about financial impersonation scams.",
    ],
  },
];

export function DigitalFinancialSafetyChecklist() {
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const total = groups.reduce((count, group) => count + group.items.length, 0);
  return (
    <section
      aria-label="Digital Financial Safety Checklist"
      className="my-6 space-y-5 rounded-lg border border-border bg-muted/20 p-5"
    >
      <p aria-live="polite" className="font-semibold">
        {checked.size}/{total} habits checked
      </p>
      <progress
        aria-label="Safety checklist completion"
        max={total}
        value={checked.size}
        className="h-3 w-full accent-primary"
      />
      <div className="grid gap-6 sm:grid-cols-2">
        {groups.map((group) => (
          <fieldset key={group.title} className="min-w-0 space-y-3">
            <legend className="mb-3 font-semibold">{group.title}</legend>
            {group.items.map((item) => (
              <label
                key={item}
                className="flex cursor-pointer items-start gap-3 text-sm leading-6"
              >
                <input
                  type="checkbox"
                  checked={checked.has(item)}
                  className="mt-1.5 size-4 shrink-0 accent-primary"
                  onChange={(event) => {
                    const selected = event.target.checked;
                    setChecked((previous) => {
                      const next = new Set(previous);
                      if (selected) next.add(item);
                      else next.delete(item);
                      return next;
                    });
                  }}
                />
                <span>{item}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        This awareness tool is not a cybersecurity certification or guarantee of
        protection. Choices stay in this open page only; no personal or
        financial information is collected.
      </p>
      <Button variant="outline" onClick={() => setChecked(new Set())}>
        Reset checklist
      </Button>
    </section>
  );
}

export function FinancialCyberFraudHelp() {
  return (
    <aside
      aria-label="Report financial cyber fraud"
      className="my-6 space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-5"
    >
      <p className="font-semibold">Financial cyber fraud? Act immediately.</p>
      <a
        href="tel:1930"
        className="inline-block text-4xl font-bold text-primary"
      >
        1930
      </a>
      <p>
        Immediately notify your bank or financial platform through its official
        fraud-reporting channel, then report to the National Cyber Crime
        Helpline and portal.
      </p>
      <a
        href="https://cybercrime.gov.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block font-semibold text-primary underline underline-offset-4"
      >
        Visit National Cyber Crime Reporting Portal
      </a>
      <p className="text-sm text-muted-foreground">
        Prompt reporting may help trace funds. Recovery and compensation are not
        guaranteed.
      </p>
    </aside>
  );
}
