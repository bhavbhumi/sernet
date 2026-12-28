import type { ComponentType } from "react";
import {
  template as ticketClosedTemplate,
  type TicketClosedProps,
} from "./ticket-closed";

export interface TemplateEntry {
  component: ComponentType<TicketClosedProps>;
  subject: string | ((data: TicketClosedProps) => string);
  displayName?: string;
  previewData?: TicketClosedProps;
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string;
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  "ticket-closed": ticketClosedTemplate,
};
