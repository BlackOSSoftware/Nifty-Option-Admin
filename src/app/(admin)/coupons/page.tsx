"use client";

import { BadgePercent, Pencil, Plus, Power, Ticket, Trash2, Users } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Table, Td } from "@/components/ui/primitives";
import { MOCK_COUPONS } from "@/lib/mock-data";
import type { Coupon } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";

type CouponForm = { code: string; type: "percent" | "flat"; value: string; maxUses: string; expiresAt: string };

const PAGE_SIZE = 8;

const emptyForm: CouponForm = { code: "", type: "percent", value: "", maxUses: "100", expiresAt: "" };

export default function CouponsPage() {
  const [coupons, setCoupons] = useState(MOCK_COUPONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [deleteCoupon, setDeleteCoupon] = useState<Coupon | null>(null);
  const [page, setPage] = useState(1);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(c: Coupon) {
    setEditing(c);
    setForm({
      code: c.code,
      type: c.type,
      value: String(c.value),
      maxUses: String(c.maxUses),
      expiresAt: c.expiresAt.slice(0, 10),
    });
    setModalOpen(true);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value) || 0,
      maxUses: Number(form.maxUses) || 1,
      expiresAt: new Date(form.expiresAt || Date.now() + 30 * 86400000).toISOString(),
    };
    if (editing) {
      setCoupons((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...payload } : c)));
    } else {
      setCoupons((prev) => [
        { ...payload, id: `cpn-${Date.now()}`, usedCount: 0, status: "active" as const, createdAt: new Date().toISOString() },
        ...prev,
      ]);
    }
    setModalOpen(false);
  }

  function toggleStatus(c: Coupon) {
    setCoupons((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: x.status === "active" ? "inactive" : "active" } : x)));
  }

  const expired = (c: Coupon) => new Date(c.expiresAt).getTime() < Date.now();

  const totalPages = Math.max(1, Math.ceil(coupons.length / PAGE_SIZE));
  const paged = useMemo(() => coupons.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [coupons, page]);

  useEffect(() => {
    setPage(1);
  }, [coupons.length]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        subtitle="Discount codes and usage limits"
        action={<Button onClick={openCreate}><Plus className="size-4" aria-hidden /> New coupon</Button>}
      />

      <Card>
        {coupons.length === 0 ? (
          <EmptyState icon={Ticket} title="No coupons yet" hint="Create a discount code for your users." />
        ) : (
          <Table head={["Code", "Discount", "Usage", "Expires", "Status", ""]}>
            {paged.map((c) => {
              const isExpired = expired(c);
              const exhausted = c.usedCount >= c.maxUses;
              return (
                <tr key={c.id} className="transition-colors hover:bg-surface-2/40">
                  <Td>
                    <span className="font-mono text-sm font-bold tracking-wide">{c.code}</span>
                  </Td>
                  <Td>
                    <Badge tone="primary">
                      {c.type === "percent" ? `${c.value}% off` : `${formatINR(c.value)} off`}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.min(100, (c.usedCount / c.maxUses) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted">{c.usedCount}/{c.maxUses}</span>
                    </div>
                  </Td>
                  <Td className="text-muted">{formatDate(c.expiresAt)}</Td>
                  <Td>
                    {isExpired ? (
                      <Badge tone="danger">expired</Badge>
                    ) : exhausted ? (
                      <Badge tone="warning">exhausted</Badge>
                    ) : (
                      <Badge tone={c.status === "active" ? "success" : "muted"}>{c.status}</Badge>
                    )}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(c)} aria-label="Edit coupon">
                        <Pencil className="size-3.5" aria-hidden />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => toggleStatus(c)} aria-label="Toggle status">
                        <Power className={c.status === "active" ? "size-3.5 text-warning" : "size-3.5 text-success"} aria-hidden />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteCoupon(c)} aria-label="Delete coupon">
                        <Trash2 className="size-3.5 text-danger" aria-hidden />
                      </Button>
                    </div>
                  </Td>
                </tr>
              );
            })}
          </Table>
        )}
        <Pagination page={page} totalPages={totalPages} totalItems={coupons.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
      </Card>

      {/* Create / edit modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit coupon" : "Create coupon"} subtitle="Set discount and usage rules">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Coupon code">
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. DIWALI20"
                required
              />
            </Field>
            <Field label="Discount type">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "percent" | "flat" })}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat amount (₹)</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={form.type === "percent" ? "Discount (%)" : "Discount (₹)"}>
              <Input
                type="number"
                min="1"
                max={form.type === "percent" ? "100" : undefined}
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                placeholder={form.type === "percent" ? "20" : "100"}
                required
              />
            </Field>
            <Field label="Max uses" hint="How many users can redeem this">
              <Input
                type="number"
                min="1"
                value={form.maxUses}
                onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                required
              />
            </Field>
          </div>
          <Field label="Expiry date">
            <Input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} required />
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? "Save changes" : "Create coupon"}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteCoupon} onClose={() => setDeleteCoupon(null)} title="Delete coupon?" subtitle={deleteCoupon?.code}>
        <p className="text-sm text-muted">This coupon will stop working immediately for all users.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteCoupon(null)}>Cancel</Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleteCoupon) setCoupons((prev) => prev.filter((c) => c.id !== deleteCoupon.id));
              setDeleteCoupon(null);
            }}
          >
            Delete coupon
          </Button>
        </div>
      </Modal>
    </div>
  );
}
