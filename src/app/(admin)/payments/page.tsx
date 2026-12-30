"use client";

import { CreditCard, Download, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Table, Td } from "@/components/ui/primitives";
import { MOCK_PAYMENTS, MOCK_PLANS } from "@/lib/mock-data";
import type { PaymentStatus } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";

const PAGE_SIZE = 10;

const STATUS_TONE: Record<PaymentStatus, "success" | "warning" | "danger" | "info"> = {
  success: "success",
  pending: "warning",
  failed: "danger",
  refunded: "info",
};

export default function PaymentsPage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PaymentStatus>("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_PAYMENTS.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (planFilter !== "all" && p.planId !== planFilter) return false;
      if (methodFilter !== "all" && p.method !== methodFilter) return false;
      if (!q) return true;
      return p.txnId.toLowerCase().includes(q) || p.userName.toLowerCase().includes(q) || p.userEmail.toLowerCase().includes(q);
    });
  }, [query, statusFilter, planFilter, methodFilter]);

  const totals = useMemo(() => {
    const success = filtered.filter((p) => p.status === "success");
    return {
      count: filtered.length,
      revenue: success.reduce((s, p) => s + p.amount, 0),
      success: success.length,
    };
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, planFilter, methodFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        subtitle="Transaction history and payment management"
        action={
          <Button variant="outline">
            <Download className="size-4" aria-hidden /> Export CSV
          </Button>
        }
      />

      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <Card className="p-4 min-[400px]:p-5">
          <p className="text-xs text-muted">Transactions</p>
          <p className="mt-1.5 text-xl font-bold min-[400px]:text-2xl">{totals.count}</p>
        </Card>
        <Card className="p-4 min-[400px]:p-5">
          <p className="text-xs text-muted">Successful</p>
          <p className="mt-1.5 text-xl font-bold text-success min-[400px]:text-2xl">{totals.success}</p>
        </Card>
        <Card className="p-4 min-[400px]:p-5">
          <p className="text-xs text-muted">Revenue (filtered)</p>
          <p className="mt-1.5 text-xl font-bold min-[400px]:text-2xl">{formatINR(totals.revenue)}</p>
        </Card>
      </div>

      <Card>
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input className="pl-9" placeholder="Search txn ID, user name or email…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="sm:w-36">
              <option value="all">All statuses</option>
              <option value="success">Success</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </Select>
            <Select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="sm:w-36">
              <option value="all">All plans</option>
              {MOCK_PLANS.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </Select>
            <Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="sm:w-36">
              <option value="all">All methods</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="netbanking">Net banking</option>
              <option value="wallet">Wallet</option>
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={CreditCard} title="No payments found" hint="Try adjusting your filters." />
        ) : (
          <Table head={["Transaction", "User", "Plan", "Amount", "Method", "Coupon", "Status", "Date"]}>
            {paged.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-surface-2/40">
                <Td>
                  <p className="font-mono text-xs font-medium">{p.txnId}</p>
                </Td>
                <Td>
                  <p className="font-medium">{p.userName}</p>
                  <p className="text-[11px] text-muted">{p.userEmail}</p>
                </Td>
                <Td className="text-muted">{p.planTitle}</Td>
                <Td className="font-semibold">{formatINR(p.amount)}</Td>
                <Td className="capitalize text-muted">{p.method}</Td>
                <Td>{p.couponCode ? <Badge tone="primary">{p.couponCode}</Badge> : <span className="text-xs text-muted">—</span>}</Td>
                <Td><Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge></Td>
                <Td className="whitespace-nowrap text-muted">{formatDate(p.createdAt)}</Td>
              </tr>
            ))}
          </Table>
        )}
        <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
      </Card>
    </div>
  );
}
