import { ArrowLeft, Ban, Calendar, CreditCard, Mail, Package, Phone, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Button, Card, CardHeader, PageHeader, Table, Td } from "@/components/ui/primitives";
import { getPlanById, getUserById, userPayments } from "@/lib/mock-data";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";

const STATUS_TONE = { active: "success", suspended: "danger", inactive: "muted" } as const;
const PAY_TONE = { success: "success", pending: "warning", failed: "danger", refunded: "info" } as const;

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = getUserById(id);
  if (!user) notFound();

  const plan = getPlanById(user.planId);
  const payments = userPayments(user.id);
  const totalSpent = payments.filter((p) => p.status === "success").reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <Link href="/users" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Back to users
      </Link>

      <PageHeader
        title={user.name}
        subtitle={user.email}
        action={<Badge tone={STATUS_TONE[user.status]}>{user.status}</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Profile card */}
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center border-b border-border px-6 py-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-primary to-[#6d28d9] text-2xl font-bold text-primary-foreground shadow-lg">
              {user.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
            <h2 className="mt-4 text-lg font-bold">{user.name}</h2>
            <p className="text-sm text-muted">{user.email}</p>
            <div className="mt-3 flex gap-2">
              <Badge tone={STATUS_TONE[user.status]}>{user.status}</Badge>
              {plan && <Badge tone="primary">{plan.title}</Badge>}
            </div>
          </div>
          <dl className="divide-y divide-border/60 px-6">
            {[
              { icon: Mail, label: "Email", value: user.email },
              { icon: Phone, label: "Phone", value: user.phone },
              { icon: Calendar, label: "Joined", value: formatDate(user.joinedAt) },
              { icon: ShieldCheck, label: "Last active", value: formatDateTime(user.lastActiveAt) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 py-3">
                <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-[11px] uppercase tracking-wider text-muted">{label}</dt>
                  <dd className="truncate text-sm font-medium">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <div className="border-t border-border p-4">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1">
                <User className="size-3.5" aria-hidden /> Edit
              </Button>
              <Button variant={user.status === "active" ? "danger" : "primary"} size="sm" className="flex-1">
                {user.status === "active" ? <><Ban className="size-3.5" aria-hidden /> Suspend</> : "Activate"}
              </Button>
            </div>
          </div>
        </Card>

        {/* Right column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Active plan */}
          <Card>
            <CardHeader
              title="Active package"
              action={plan ? <Badge tone="primary">{plan.title}</Badge> : <Badge tone="muted">None</Badge>}
            />
            {plan ? (
              <div className="grid gap-4 p-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted">Plan</p>
                  <p className="mt-1 text-sm font-semibold">{plan.title}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Price</p>
                  <p className="mt-1 text-sm font-semibold">{formatINR(plan.price)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Expires</p>
                  <p className="mt-1 text-sm font-semibold">{user.planExpiresAt ? formatDate(user.planExpiresAt) : "—"}</p>
                </div>
                <div className="sm:col-span-3">
                  <p className="text-xs text-muted">What's included</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {plan.points.map((pt) => (
                      <li key={pt} className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] text-muted">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="p-5 text-sm text-muted">This user doesn't have an active package.</p>
            )}
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <Card className="p-4 min-[400px]:p-5">
              <p className="text-xs text-muted">Total spent</p>
              <p className="mt-1.5 text-xl font-bold min-[400px]:text-2xl">{formatINR(totalSpent)}</p>
            </Card>
            <Card className="p-4 min-[400px]:p-5">
              <p className="text-xs text-muted">Transactions</p>
              <p className="mt-1.5 text-xl font-bold min-[400px]:text-2xl">{payments.length}</p>
            </Card>
            <Card className="p-4 min-[400px]:p-5">
              <p className="text-xs text-muted">Member for</p>
              <p className="mt-1.5 text-xl font-bold min-[400px]:text-2xl">
                {Math.max(1, Math.floor((Date.now() - +new Date(user.joinedAt)) / 86400000))}d
              </p>
            </Card>
          </div>

          {/* Transaction history */}
          <Card>
            <CardHeader title="Transaction history" subtitle={`${payments.length} payments`} />
            {payments.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted">No transactions yet.</p>
            ) : (
              <Table head={["Txn ID", "Plan", "Amount", "Method", "Status", "Date"]}>
                {payments.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-surface-2/40">
                    <Td className="font-mono text-xs">{p.txnId}</Td>
                    <Td>{p.planTitle}</Td>
                    <Td className="font-semibold">{formatINR(p.amount)}</Td>
                    <Td className="capitalize text-muted">{p.method}</Td>
                    <Td><Badge tone={PAY_TONE[p.status]}>{p.status}</Badge></Td>
                    <Td className="text-muted">{formatDate(p.createdAt)}</Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
