import {
  ArrowDownRight,
  ArrowUpRight,
  BadgePercent,
  CreditCard,
  Package,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import Link from "next/link";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { Badge, Card, CardHeader, PageHeader, StatCard, Table, Td } from "@/components/ui/primitives";
import { MONTHLY_REVENUE, MOCK_COUPONS, MOCK_PAYMENTS, MOCK_PLANS, MOCK_USERS } from "@/lib/mock-data";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  const totalUsers = MOCK_USERS.length;
  const activeUsers = MOCK_USERS.filter((u) => u.status === "active").length;
  const suspendedUsers = MOCK_USERS.filter((u) => u.status === "suspended").length;
  const paidPlans = MOCK_USERS.filter((u) => u.planId && u.planId !== "plan-trial").length;
  const monthRevenue = MOCK_PAYMENTS.filter((p) => p.status === "success")
    .reduce((sum, p) => sum + p.amount, 0);
  const successPayments = MOCK_PAYMENTS.filter((p) => p.status === "success").length;
  const recentPayments = MOCK_PAYMENTS.slice(0, 6);
  const topPlans = MOCK_PLANS.filter((p) => p.status === "active").map((plan) => ({
    ...plan,
    subscribers: MOCK_USERS.filter((u) => u.planId === plan.id).length,
  }));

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

      {/* Stat cards */}
      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={String(totalUsers)} hint={`${activeUsers} active`} tone="primary" />
        <StatCard icon={UserCheck} label="Paid plans" value={String(paidPlans)} hint="active subscriptions" tone="success" />
        <StatCard icon={CreditCard} label="Revenue" value={formatINR(monthRevenue)} hint={`${successPayments} successful payments`} tone="info" />
        <StatCard icon={UserX} label="Suspended" value={String(suspendedUsers)} hint="accounts under review" tone="warning" />
      </div>

      {/* Chart + plan breakdown */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Monthly revenue"
            subtitle="Successful payments over the last 8 months"
            action={
              <Badge tone="success">
                <ArrowUpRight className="size-3" aria-hidden /> +18.4%
              </Badge>
            }
          />
          <div className="p-5">
            <RevenueChart data={MONTHLY_REVENUE} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Plans" subtitle="Active subscriptions" />
          <ul className="divide-y divide-border/60">
            {topPlans.map((plan) => (
              <li key={plan.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary">
                  <Package className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{plan.title}</p>
                  <p className="text-xs text-muted">{formatINR(plan.price)} · {plan.durationDays} days</p>
                </div>
                <span className="text-sm font-bold">{plan.subscribers}</span>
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

      {/* Recent payments + quick stats */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent payments"
            subtitle="Latest transactions across the platform"
            action={
              <Link href="/payments" className="text-xs font-medium text-primary hover:underline">
                View all →
              </Link>
            }
          />
          <Table head={["Transaction", "User", "Plan", "Amount", "Status"]}>
            {recentPayments.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-surface-2/40">
                <Td>
                  <p className="font-mono text-xs">{p.txnId}</p>
                  <p className="text-[11px] text-muted">{formatDate(p.createdAt)}</p>
                </Td>
                <Td>
                  <p className="font-medium">{p.userName}</p>
                  <p className="text-[11px] text-muted">{p.userEmail}</p>
                </Td>
                <Td className="text-muted">{p.planTitle}</Td>
                <Td className="font-semibold">{formatINR(p.amount)}</Td>
                <Td>
                  <Badge tone={p.status === "success" ? "success" : p.status === "pending" ? "warning" : p.status === "refunded" ? "info" : "danger"}>
                    {p.status}
                  </Badge>
                </Td>
              </tr>
            ))}
          </Table>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-success/12 text-success">
                <TrendingUp className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs text-muted">Conversion rate</p>
                <p className="text-xl font-bold">68.2%</p>
              </div>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-success to-primary" />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-warning/12 text-warning">
                <BadgePercent className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs text-muted">Active coupons</p>
                <p className="text-xl font-bold">{MOCK_COUPONS.filter((c) => c.status === "active").length}</p>
              </div>
            </div>
            <Link href="/coupons" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
              Manage coupons →
            </Link>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-info/12 text-info">
                <ArrowDownRight className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs text-muted">Failed payments</p>
                <p className="text-xl font-bold">{MOCK_PAYMENTS.filter((p) => p.status === "failed").length}</p>
              </div>
            </div>
            <Link href="/payments" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
              Review payments →
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
