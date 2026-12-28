import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { logAudit } from "@/lib/auditLog";
import { useAdminSession } from "@/components/admin/AdminGuard";
import {
  LayoutDashboard,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Lock,
  ExternalLink,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import sernetLogo from "@/assets/sernet-logo.webp";
import { cn } from "@/lib/utils";

import { toast } from "sonner";
import {
  departmentGroups,
  DepartmentGroup,
  NavItem,
  isModuleAllowed,
} from "./AdminSidebar.shared";
function permissionKey(group: DepartmentGroup, item: NavItem) {
  return (
    item.moduleKey ??
    (group.departmentKey === "marketing" ? "marketing/campaigns" : undefined)
  );
}

const NavItemComponent = React.memo(function NavItemComponent({
  item,
  collapsed,
  depth = 0,
  locked = false,
}: {
  item: NavItem;
  collapsed: boolean;
  depth?: number;
  locked?: boolean;
}) {
  const location = useLocation();
  const isActive = item.href ? location.pathname === item.href : false;
  const hasChildren = item.children && item.children.length > 0;
  const isChildActive = item.children?.some((c) =>
    c.href
      ? location.pathname === c.href
      : c.children?.some((gc) => gc.href && location.pathname === gc.href),
  );
  const [open, setOpen] = useState(isChildActive ?? false);

  const handleLockedClick = (e: React.MouseEvent) => {
    e.preventDefault();
    toast.error("Access restricted", {
      description:
        "You don't have permission to access this module. Contact your admin.",
    });
  };

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={locked ? handleLockedClick : () => setOpen(!open)}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-colors",
            locked
              ? "text-muted-foreground/50 cursor-not-allowed"
              : isChildActive
                ? "text-foreground bg-muted"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          )}
        >
          <item.icon className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {locked ? (
                <Lock className="h-3 w-3 text-muted-foreground/40" />
              ) : open ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </>
          )}
        </button>
        {open && !collapsed && !locked && (
          <div className="ml-3 mt-0.5 space-y-0.5 border-l border-border pl-2.5">
            {item.children?.map((child) => (
              <NavItemComponent
                key={child.href || child.label}
                item={child}
                collapsed={collapsed}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (locked) {
    return (
      <button
        onClick={handleLockedClick}
        className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] text-muted-foreground/50 cursor-not-allowed"
      >
        <item.icon className="h-3.5 w-3.5 shrink-0" />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">{item.label}</span>
            <Lock className="h-3 w-3 text-muted-foreground/40" />
          </>
        )}
      </button>
    );
  }

  return (
    <Link
      to={item.href!}
      className={cn(
        "flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] transition-colors",
        isActive
          ? "bg-primary text-primary-foreground font-medium"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
      )}
      title={collapsed ? item.label : undefined}
    >
      <item.icon className="h-3.5 w-3.5 shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );
});

const DepartmentSection = React.memo(function DepartmentSection({
  group,
  collapsed,
  session,
}: {
  group: DepartmentGroup;
  collapsed: boolean;
  session: {
    role: string;
    department: string | null;
    allowedModules: string[] | null;
  } | null;
}) {
  const location = useLocation();

  const isAnyActive = (items: NavItem[]): boolean => {
    return items.some((item) => {
      if (item.href && location.pathname === item.href) return true;
      if (item.children) return isAnyActive(item.children);
      return false;
    });
  };

  const active = isAnyActive(group.items);
  const [open, setOpen] = useState(active);

  return (
    <div className="mb-1">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors",
          active
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <group.icon className={cn("h-4 w-4 shrink-0", group.color)} />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">{group.department}</span>
            {open ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </>
        )}
      </button>
      {open && !collapsed && (
        <div className="mt-0.5 space-y-0.5 ml-1">
          {group.items.map((item) => (
            <NavItemComponent
              key={item.href || item.label}
              item={item}
              collapsed={collapsed}
              locked={!isModuleAllowed(permissionKey(group, item), session)}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session } = useAdminSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await logAudit({ action: "logout", entity_type: "auth" });
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const isDashboard = location.pathname === "/admin";

  // All departments are visible, but individual modules show lock icons
  const visibleGroups = departmentGroups.filter((group) => {
    if (!session) return false;
    // Super admins see everything
    if (session.role === "super_admin") return true;
    // System section only for super_admin
    if (group.departmentKey === "system") return false;
    // Everyone else sees all departments (with locks on restricted modules)
    return true;
  });

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Header — matches right-side page header height */}
      <div
        className={cn(
          "flex items-center border-b border-border h-[53px] px-4 shrink-0",
          collapsed ? "justify-center" : "gap-3",
        )}
      >
        {!collapsed && (
          <img src={sernetLogo} alt="SERNET" className="h-7 object-contain" />
        )}
        {!collapsed && (
          <span className="text-xs font-medium text-muted-foreground bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            Admin
          </span>
        )}
      </div>

      {/* Master Dashboard Link */}
      <div className="px-3 pt-3 pb-1">
        <Link
          to="/admin"
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
            isDashboard
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          )}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Master Dashboard</span>}
        </Link>
      </div>

      {/* Department Groups */}
      <nav className="flex-1 overflow-y-auto px-3 pt-1 pb-3 space-y-0.5">
        {visibleGroups.map((group) => (
          <DepartmentSection
            key={group.department}
            group={group}
            collapsed={collapsed}
            session={session}
          />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3">
        <TooltipProvider delayDuration={200}>
          <div className="flex items-center gap-1">
            {/* User info */}
            <div className="flex-1 min-w-0 px-2">
              {session && !collapsed && (
                <>
                  <p className="text-xs font-medium text-foreground truncate">
                    {session.name || session.email}
                  </p>
                  <p className="text-[10px] text-muted-foreground capitalize truncate">
                    {session.role.replace("_", " ")}
                    {session.department ? ` · ${session.department}` : ""}
                  </p>
                </>
              )}
            </div>
            {/* Action icons */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/"
                  target="_blank"
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="top">
                <span>View Site</span>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleSignOut}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">
                <span>Sign Out</span>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-background border-b border-border px-4 h-14 flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-muted"
        >
          <Menu className="h-5 w-5" />
        </button>
        <img src={sernetLogo} alt="SERNET" className="h-7 object-contain" />
        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
          Admin
        </span>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-background border-r border-border">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <img
                src={sernetLogo}
                alt="SERNET"
                className="h-7 object-contain"
              />
              <button onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto h-[calc(100%-57px)]">
              <div className="px-3 pt-3 pb-1">
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isDashboard
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                  )}
                >
                  <LayoutDashboard className="h-4 w-4 shrink-0" />
                  <span>Master Dashboard</span>
                </Link>
              </div>
              <nav className="px-3 pt-1 pb-3 space-y-0.5">
                {visibleGroups.map((group) => (
                  <DepartmentSection
                    key={group.department}
                    group={group}
                    collapsed={false}
                    session={session}
                  />
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col h-screen sticky top-0 bg-background border-r border-border transition-all duration-200 relative",
          collapsed ? "w-14" : "w-60",
        )}
      >
        {sidebarContent}
        {/* Collapse toggle — overlapping the sidebar edge */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[15px] z-40 h-6 w-6 rounded-full border border-border bg-background shadow-xs flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-3 w-3" />
          ) : (
            <PanelLeftClose className="h-3 w-3" />
          )}
        </button>
      </aside>
    </>
  );
}
