"use client";

import {
  BadgePercent,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ApiUser } from "@/lib/api";
import { useTheme } from "@/lib/theme";
import { clearSession, getStoredUser } from "@/lib/auth";
import { useLogoutMutation } from "@/lib/api";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Manage",
    items: [
      { href: "/users", label: "Users", icon: Users },
      { href: "/plans", label: "Plans", icon: Package },
      { href: "/payments", label: "Payments", icon: CreditCard },
      { href: "/coupons", label: "Coupons", icon: BadgePercent },
    ],
  },
  {
    label: "System",
    items: [{ href: "/settings", label: "Settings", icon: Settings }],
  },
];

function Brand({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", collapsed && "justify-center gap-0")}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-[#6d28d9] text-primary-foreground shadow-[0_8px_20px_-6px_var(--primary)]">
        <ShieldCheck className="size-5" aria-hidden />
      </span>
      {!collapsed && (
        <div className="leading-tight">
          <p className="text-sm font-bold tracking-tight">Option Admin</p>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Console</p>
        </div>
      )}
    </div>
  );
}

function NavLinks({ onNavigate, collapsed }: { onNavigate?: () => void; collapsed?: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className={cn("space-y-6", collapsed && "space-y-4")}>
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted/70">{group.label}</p>
          )}
          {collapsed && <div className="mx-auto mb-2 h-px w-8 bg-border" aria-hidden />}
          <ul className="space-y-1">
            {group.items.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    aria-label={collapsed ? label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-primary/12 text-primary"
                        : "text-muted hover:bg-surface-2 hover:text-foreground",
                    )}
                  >
                    {active && !collapsed && (
                      <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary" aria-hidden />
                    )}
                    {active && collapsed && (
                      <span className="absolute left-1 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary" aria-hidden />
                    )}
                    <Icon className={cn("size-[18px] shrink-0 transition-transform duration-200", active && "scale-110")} aria-hidden />
                    {!collapsed && label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className="grid size-9 place-items-center rounded-lg border border-border bg-surface text-muted transition-all duration-200 hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
    >
      {theme === "dark" ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
    </button>
  );
}

function SidebarFooter({ onLogout, collapsed }: { onLogout: () => void; collapsed?: boolean }) {
  const [user, setUser] = useState<ApiUser | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const initials = (user?.name ?? "AD")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="border-t border-border p-3">
      <div className={cn("flex items-center gap-3 rounded-xl bg-surface-2/60 p-2.5", collapsed && "flex-col gap-2 p-2")}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-[#6d28d9] text-xs font-bold text-primary-foreground">
          {initials}
        </span>
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{user?.name ?? "Admin"}</p>
            <p className="truncate text-[11px] text-muted">{user?.email ?? ""}</p>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          aria-label="Logout"
          title="Logout"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-danger/12 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate, onLogout, collapsed }: { onNavigate?: () => void; onLogout: () => void; collapsed?: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center", collapsed ? "justify-center px-2" : "px-5")}>
        <Link href="/dashboard" onClick={onNavigate} className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
          <Brand collapsed={collapsed} />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks onNavigate={onNavigate} collapsed={collapsed} />
      </div>
      <SidebarFooter onLogout={onLogout} collapsed={collapsed} />
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const [logoutApi] = useLogoutMutation();

  useEffect(() => {
    setCollapsed(localStorage.getItem("option-admin-sidebar") === "collapsed");
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("option-admin-sidebar", next ? "collapsed" : "expanded");
      return next;
    });
  }

  const logout = () => {
    logoutApi().catch(() => {});
    clearSession();
    router.push("/login");
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const pageTitle = NAV_GROUPS.flatMap((g) => g.items).find(
    (i) => pathname === i.href || pathname.startsWith(`${i.href}/`),
  )?.label;

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-border bg-surface/80 backdrop-blur transition-[width] duration-300 ease-in-out lg:block",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <SidebarContent onLogout={logout} collapsed={collapsed} />
      </aside>

      {/* Mobile topbar */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          aria-expanded={drawerOpen}
          className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <Link href="/dashboard" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
          <Brand />
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-40 lg:hidden", drawerOpen ? "" : "pointer-events-none")} inert={!drawerOpen}>
        <div
          className={cn("absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity motion-reduce:transition-none", drawerOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setDrawerOpen(false)}
          aria-hidden
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          className={cn(
            "absolute inset-y-0 left-0 w-72 max-w-[95vw] border-r border-border bg-surface shadow-2xl transition-transform duration-300 motion-reduce:transition-none",
            drawerOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            className="absolute right-3 top-4 z-10 grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-foreground"
          >
            <X className="size-5" aria-hidden />
          </button>
          <SidebarContent onNavigate={() => setDrawerOpen(false)} onLogout={logout} />
        </aside>
      </div>

      {/* Main */}
      <div className={cn("transition-[padding] duration-300 ease-in-out", collapsed ? "lg:pl-20" : "lg:pl-64")}>
        {/* Desktop topbar */}
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b border-border bg-background/80 px-8 backdrop-blur lg:flex">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="grid size-9 place-items-center rounded-lg border border-border text-muted transition-all duration-200 hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              {collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted">Admin</span>
              <span className="text-muted/50">/</span>
              <span className="font-medium">{pageTitle ?? "Console"}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-[11px] font-semibold text-success xl:inline-flex">
              <span className="size-1.5 animate-pulse rounded-full bg-success" aria-hidden />
              All systems live
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-4 sm:py-6 md:px-6 lg:px-8 lg:py-8">
          <div key={pathname} className="animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
