import type { TemplateEntry } from "./registry";
import { TicketClosedEmail } from "./ticket-closedView";
export interface TicketClosedProps {
  clientName?: string;
  ticketNumber?: string;
  ticketSubject?: string;
  ratingUrl?: string | null;
}

export const template = {
  component: TicketClosedEmail,
  subject: (data: TicketClosedProps) =>
    `${data.ticketNumber || "Your support ticket"} — closed`,
  displayName: "Support ticket closed",
  previewData: {
    clientName: "Asha Shah",
    ticketNumber: "TKT-00001",
    ticketSubject: "Account statement request",
    ratingUrl:
      "https://sernetindia.com/portal?tab=tickets&ticket=2be2b2f2-e7c4-5c98-ae07-0e61b509f3b9",
  },
} satisfies TemplateEntry;

export const text = {
  color: "#334155",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 16px",
};

export const subject = {
  ...text,
  backgroundColor: "#f8fafc",
  borderRadius: "6px",
  padding: "12px 14px",
};
