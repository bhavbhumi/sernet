import React from "react";

import {
  LayoutDashboard,
  FileText,
  BarChart3,
  BookOpen,
  Bell,
  BookOpenCheck,
  Target,
  ClipboardList,
  Star,
  Briefcase,
  Users,
  Mic2,
  Settings,
  Rss,
  Shield,
  Globe,
  Palette,
  ScanSearch,
  Images,
  Download,
  Calculator,
  UserCheck,
  CalendarDays,
  Mail,
  Scale,
  TrendingUp,
  Building2,
  Gavel,
  Megaphone,
  Headphones,
  Ticket,
  BookMarked,
  MessageSquareText,
  Zap,
  Contact,
  CalendarClock,
  Clock,
  Receipt,
  Wallet,
  Database,
  MonitorDot,
  Search,
  GitBranch,
  FileArchive,
  Landmark,
  UserMinus,
  CreditCard,
  Award,
  Layers,
} from "lucide-react";

import { ADMIN_ROUTES } from "@/lib/adminRoutes";

export const R = ADMIN_ROUTES;

export interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: NavItem[];
  badge?: string;
  moduleKey?: string; // maps to staff_permissions.allowed_modules
}

export interface DepartmentGroup {
  department: string;
  departmentKey: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  items: NavItem[];
}

export const departmentGroups: DepartmentGroup[] = [
  {
    department: "System",
    departmentKey: "system",
    icon: Settings,
    color: "text-muted-foreground",
    items: [
      {
        label: "Master Data",
        icon: Database,
        href: R.settings.masterData,
        moduleKey: "system/master-data",
      },
      {
        label: "Users & Access",
        icon: Shield,
        href: R.settings.users,
        moduleKey: "system/admin-users",
      },
      {
        label: "Monitor",
        icon: MonitorDot,
        href: "/admin/settings/monitor",
        moduleKey: "system/monitor",
      },
    ],
  },
  {
    department: "Marketing",
    departmentKey: "marketing",
    icon: Megaphone,
    color: "text-blue-500",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, href: R.marketing.leads },
      {
        label: "Leads",
        icon: UserCheck,
        children: [
          { label: "List & Details", icon: Users, href: R.marketing.leadList },
          {
            label: "Attribution",
            icon: TrendingUp,
            href: R.marketing.campaigns.attribution,
          },
        ],
      },
      {
        label: "Surveys & Reviews",
        icon: ClipboardList,
        moduleKey: "marketing/feedback",
        children: [
          {
            label: "Surveys",
            icon: ClipboardList,
            href: R.marketing.engagement.surveys,
          },
          {
            label: "Reviews",
            icon: Star,
            href: R.marketing.engagement.reviews,
          },
        ],
      },
      {
        label: "Campaigns",
        icon: Target,
        moduleKey: "marketing/campaigns",
        children: [
          {
            label: "Campaign List",
            icon: Target,
            href: R.marketing.campaigns.tracker,
          },
          {
            label: "Content Distribution",
            icon: Megaphone,
            href: R.marketing.campaigns.distribution,
          },
        ],
      },
      {
        label: "Events",
        icon: CalendarDays,
        href: R.marketing.campaigns.events,
      },
      {
        label: "Newsletter",
        icon: Mail,
        children: [
          {
            label: "Composer",
            icon: Mail,
            href: R.marketing.engagement.composer,
          },
          {
            label: "Subscribers",
            icon: Users,
            href: R.marketing.engagement.newsletter,
          },
        ],
      },
    ],
  },
  {
    department: "Website",
    departmentKey: "website",
    icon: Globe,
    color: "text-sky-500",
    items: [
      {
        label: "Site",
        icon: Globe,
        moduleKey: "system/website",
        children: [
          {
            label: "Site Settings",
            icon: Palette,
            href: R.marketing.site.settings,
          },
          {
            label: "Page Directory",
            icon: ScanSearch,
            href: R.marketing.site.pages,
          },
          {
            label: "SEO Health",
            icon: Search,
            href: R.marketing.site.seoAudit,
          },
          {
            label: "Media Library",
            icon: Images,
            href: R.marketing.site.media,
          },
        ],
      },
      {
        label: "Content Studio",
        icon: BookOpen,
        moduleKey: "marketing/content-studio",
        children: [
          { label: "Posts", icon: FileText, href: R.marketing.content.posts },
          {
            label: "Courses, Collections & Series",
            icon: Layers,
            href: R.marketing.content.collections,
          },
          { label: "Feeds", icon: Rss, href: R.marketing.content.feeds },
          { label: "Bulletin", icon: Bell, href: R.marketing.content.bulletin },
          { label: "Press & Media", icon: Mic2, href: R.marketing.press },
        ],
      },
      {
        label: "Resources",
        icon: FileArchive,
        moduleKey: "marketing/calendars",
        children: [
          {
            label: "Market Holidays",
            icon: CalendarDays,
            href: R.marketing.calendars.holidays,
          },
          {
            label: "Economic Events",
            icon: BarChart3,
            href: R.marketing.calendars.economic,
          },
          {
            label: "Calculators",
            icon: Calculator,
            href: R.marketing.resources.calculators,
          },
          {
            label: "Toolkits",
            icon: BookMarked,
            href: R.marketing.resources.toolkits,
          },
          {
            label: "Downloads",
            icon: Download,
            href: R.marketing.resources.downloads,
          },
        ],
      },
    ],
  },
  {
    department: "Sales",
    departmentKey: "sales",
    icon: TrendingUp,
    color: "text-emerald-500",
    items: [
      {
        label: "CRM",
        icon: Briefcase,
        moduleKey: "sales/crm",
        children: [
          { label: "Leads", icon: UserCheck, href: R.sales.leads },
          { label: "Contacts", icon: Users, href: R.sales.contacts },
          { label: "Deals & Pipeline", icon: BarChart3, href: R.sales.deals },
        ],
      },
    ],
  },
  {
    department: "HR",
    departmentKey: "hr",
    icon: Building2,
    color: "text-orange-500",
    items: [
      {
        label: "People",
        icon: Contact,
        moduleKey: "hr/personnel",
        children: [
          { label: "Employees", icon: Contact, href: R.hr.employees },
          { label: "Org Chart", icon: GitBranch, href: R.hr.orgChart },
          { label: "Documents", icon: FileArchive, href: R.hr.documentVault },
          {
            label: "Recruitment",
            icon: Briefcase,
            href: R.hr.careers.openings,
          },
          {
            label: "Applications",
            icon: Users,
            href: R.hr.careers.applications,
          },
          { label: "Exit & FnF", icon: UserMinus, href: R.hr.employeeExit },
        ],
      },
      {
        label: "Attendance & Leave",
        icon: Clock,
        moduleKey: "hr/attendance",
        children: [
          { label: "Daily Log", icon: Clock, href: R.hr.attendance },
          { label: "Report", icon: BarChart3, href: R.hr.attendanceReport },
          {
            label: "Policies & Shifts",
            icon: Settings,
            href: R.hr.attendancePolicies,
          },
          { label: "Leave Management", icon: CalendarClock, href: R.hr.leave },
          {
            label: "Leave Encashment",
            icon: Landmark,
            href: R.hr.leaveEncashment,
          },
        ],
      },
      {
        label: "Payroll & Finance",
        icon: Receipt,
        moduleKey: "hr/payroll",
        children: [
          { label: "Salary Setup", icon: Calculator, href: R.hr.salarySetup },
          { label: "Run Payroll", icon: Receipt, href: R.hr.payrollRun },
          {
            label: "Salary Register",
            icon: BarChart3,
            href: R.hr.salaryRegister,
          },
          { label: "Statutory Dues", icon: Scale, href: R.hr.statutoryDues },
          { label: "Increments", icon: Award, href: R.hr.incrementLetters },
          {
            label: "Expense Claims",
            icon: CreditCard,
            href: R.hr.expenseClaims,
          },
          { label: "Loans & Advances", icon: Wallet, href: R.hr.loans },
        ],
      },
      {
        label: "Import Spine HR",
        icon: Download,
        href: R.hr.importSpine,
        moduleKey: "hr/import",
      },
    ],
  },
  {
    department: "Accounts",
    departmentKey: "accounts",
    icon: Wallet,
    color: "text-amber-500",
    items: [
      {
        label: "Invoices",
        icon: Receipt,
        href: R.accounts.invoices,
        moduleKey: "accounts/invoices",
      },
      {
        label: "Payroll Register",
        icon: Wallet,
        href: R.accounts.payroll,
        moduleKey: "accounts/payroll",
      },
      {
        label: "Partner Payouts",
        icon: Wallet,
        href: R.accounts.partnerPayouts,
        moduleKey: "accounts/partner-payouts",
      },
      {
        label: "Commission Claims",
        icon: Receipt,
        href: R.accounts.commissionClaims,
        moduleKey: "accounts/commission-claims",
      },
    ],
  },
  {
    department: "Support",
    departmentKey: "support",
    icon: Headphones,
    color: "text-cyan-500",
    items: [
      {
        label: "Tickets",
        icon: Ticket,
        href: R.support.tickets,
        moduleKey: "support/tickets",
      },
      {
        label: "Classification",
        icon: Shield,
        moduleKey: "support/classification",
        children: [
          {
            label: "Issue Types",
            icon: ClipboardList,
            href: R.support.issueTypes,
          },
          {
            label: "Escalation & Rules",
            icon: Zap,
            href: R.support.escalation,
          },
        ],
      },
      {
        label: "Service Ratings",
        icon: Star,
        href: R.marketing.engagement.ticketFeedback,
        moduleKey: "support/service-ratings",
      },
      {
        label: "Knowledge Base",
        icon: BookMarked,
        href: R.support.knowledgeBase,
        moduleKey: "support/knowledge-base",
      },
      {
        label: "Documents",
        icon: FileText,
        href: R.support.documents,
        moduleKey: "support/documents",
      },
      {
        label: "Canned Responses",
        icon: MessageSquareText,
        href: R.support.cannedResponses,
        moduleKey: "support/canned-responses",
      },
    ],
  },
  {
    department: "Legal & Compliance",
    departmentKey: "legal",
    icon: Gavel,
    color: "text-violet-500",
    items: [
      {
        label: "Legal Pages",
        icon: Scale,
        href: R.legal.pages,
        moduleKey: "legal/legal-pages",
      },
      {
        label: "Investor Charter",
        icon: BookOpenCheck,
        href: R.legal.investorCharter,
        moduleKey: "legal/investor-charter",
      },
      {
        label: "Agreements",
        icon: Scale,
        href: R.legal.agreements,
        moduleKey: "legal/agreements",
      },
    ],
  },
];

export function getDepartmentModuleKeys(departmentKey: string): string[] {
  const group = departmentGroups.find((g) => g.departmentKey === departmentKey);
  if (!group) return [];
  const keys: string[] = [];
  const visit = (items: NavItem[]) =>
    items.forEach((item) => {
      if (item.moduleKey) keys.push(item.moduleKey);
      if (item.children) visit(item.children);
    });
  visit(group.items);
  return keys;
}

export function isModuleAllowed(
  moduleKey: string | undefined,
  session: {
    role: string;
    department: string | null;
    allowedModules: string[] | null;
  } | null,
): boolean {
  if (!session || !moduleKey) return true;
  if (session.role === "super_admin") return true;
  // If no explicit permissions set, fall back to department-based access
  if (!session.allowedModules) return true;
  return session.allowedModules.includes(moduleKey);
}

export function getModuleKeyForPath(pathname: string): string | undefined {
  let best: { key: string; len: number } | undefined;
  const visit = (items: NavItem[], inherited?: string) => {
    for (const item of items) {
      const key = item.moduleKey ?? inherited;
      if (
        item.href &&
        key &&
        (pathname === item.href || pathname.startsWith(item.href + "/"))
      ) {
        if (!best || item.href.length > best.len)
          best = { key, len: item.href.length };
      }
      if (item.children) visit(item.children, key);
    }
  };
  for (const g of departmentGroups)
    visit(
      g.items,
      g.departmentKey === "marketing" ? "marketing/campaigns" : undefined,
    );
  return best?.key;
}
