"use client";

import { BadgePercent, Loader2, Package, TrendingUp, UserCheck, UserX, Users } from "lucide-react";
import Link from "next/link";
import { SignupsChart } from "@/components/charts/signups-chart";
import { Badge, Card, CardHeader, PageHeader, StatCard, Table, Td } from "@/components/ui/primitives";
import { useGetDashboardQuery, useGetPlansQuery } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/utils";

const STATUS_TONE = { active: "success", suspended: "warning", inactive: "muted" } as const;

export default function DashboardPage() {
  const { data, isLoading, isError } = useGetDashboardQuery(undefined, { refetchOnMountOrArgChange: true });
  const { data: plansData } = useGetPlansQuery(undefined, { refetchOnMountOrArgChange: true });

  const d = data?.dashboard;
  const activePlans = (plansData?.plans ?? []).filter((p) => p.status === "active").slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Platform overview and key metrics"
        action={
          <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted">
            Last updated {formatDate(new Date().toISOString())}
          </span>
        }
      />

      {isLoading ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="size-6 animate-spin text-muted" aria-label="Loading dashboard" />
        </div>
      ) : isError || !d ? (
        <Card>
          <p className="px-6 py-14 text-center text-sm text-muted">Could not load dashboard data. Try refreshing.</p>
        </Card>
      ) : (
        <>
          {/* Stat cards */}
          <div className="stagger grid grid-cols-2 gap-2 sm:gap-3 md:gap-4 xl:grid-cols-4">
            <StatCard icon={Users} label="Total users" value={String(d.users.total)} hint={`${d.users.newThisWeek} new this week`} tone="primary" />
            <StatCard icon={UserCheck} label="Active users" value={String(d.users.active)} hint={`${d.users.inactive} inactive`} tone="success" />
            <StatCard icon={Package} label="Active plans" value={String(d.plans.active)} hint={`${d.plans.total} total plans`} tone="info" />
            <StatCard icon={UserX} label="Suspended" value={String(d.users.suspended)} hint="accounts under review" tone="warning" />
          </div>

          {/* Signups chart + plans */}
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader title="New signups" subtitle="User registrations over the last 14 days" />
              <div className="p-5">
                <SignupsChart data={d.signups} />
              </div>
            </Card>

            <Card>
              <CardHeader title="Plans" subtitle="Active subscription plans" />
              <ul className="divide-y divide-border/60">
                {activePlans.length === 0 && (
                  <li className="px-5 py-6 text-center text-xs text-muted">No active plans</li>
                )}
                {activePlans.map((plan) => (
                  <li key={plan.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary">
                      <Package className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{plan.title}</p>
                      <p className="text-xs text-muted">{plan.price === 0 ? "Free" : formatINR(plan.price)} · {plan.durationDays} days</p>
                    </div>
                    <Badge tone="success">active</Badge>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border px-5 py-3">
                <Link href="/plans" className="text-xs font-medium text-primary hover:underline">
                  Manage plans →
                </Link>
              </div>
            </Card>
          </div>

          {/* Recent users + quick stats */}
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-3 overflow-hidden">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Recent users"
                subtitle="Latest registrations on the platform"
                action={
                  <Link href="/users" className="text-xs font-medium text-primary hover:underline">
                    View all →
                  </Link>
                }
              />
              <Table head={["User", "ID", "Status", "Joined"]}>
                {d.recentUsers.map((u) => (
                  <tr key={u.id} className="transition-colors hover:bg-surface-2/40">
                    <Td>
                      <Link href={`/users/${u.id}`} className="font-medium hover:text-primary">
                        {u.name}
                        {u.isAdmin && <Badge tone="info" className="ml-2">admin</Badge>}
                      </Link>
                      <p className="text-[11px] text-muted">{u.email}</p>
                    </Td>
                    <Td className="font-mono text-xs text-muted">{u.publicId ?? "—"}</Td>
                    <Td>
                      <Badge tone={STATUS_TONE[u.status]}>{u.status}</Badge>
                    </Td>
                    <Td className="text-muted">{formatDate(u.createdAt)}</Td>
                  </tr>
                ))}
              </Table>
            </Card>

            <div className="space-y-3 sm:space-y-4">
              <Card className="p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success/12 text-success">
                    <TrendingUp className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">New this week</p>
                    <p className="text-lg sm:text-xl font-bold">{d.users.newThisWeek}</p>
                  </div>
                </div>
                <p className="mt-2 sm:mt-3 text-xs text-muted">Signups in the last 7 days</p>
              </Card>

              <Card className="p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-warning/12 text-warning">
                    <BadgePercent className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">Active coupons</p>
                    <p className="text-lg sm:text-xl font-bold">{d.coupons.active}</p>
                  </div>
                </div>
                <Link href="/coupons" className="mt-2 sm:mt-3 inline-block text-xs font-medium text-primary hover:underline">
                  Manage coupons →
                </Link>
              </Card>

              <Card className="p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-info/12 text-info">
                    <UserX className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">Inactive users</p>
                    <p className="text-lg sm:text-xl font-bold">{d.users.inactive}</p>
                  </div>
                </div>
                <Link href="/users" className="mt-2 sm:mt-3 inline-block text-xs font-medium text-primary hover:underline">
                  Review users →
                </Link>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
