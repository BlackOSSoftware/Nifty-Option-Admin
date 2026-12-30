"use client";

import { Check, Loader2, Package, Pencil, Plus, Power, Ticket, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Table, Td } from "@/components/ui/primitives";
import {
  useCreateCouponMutation,
  useDeleteCouponMutation,
  useGetCouponsQuery,
  useGetPlansQuery,
  useSetCouponStatusMutation,
  useUpdateCouponMutation,
  type AdminCoupon,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { formatDate, formatINR } from "@/lib/utils";

type CouponForm = {
  code: string;
  description: string;
  discountType: "percent" | "flat";
  discountValue: string;
  maxUses: string;
  expiresAt: string;
  planIds: string[];
};

const PAGE_SIZE = 8;

const emptyForm: CouponForm = {
  code: "",
  description: "",
  discountType: "percent",
  discountValue: "",
  maxUses: "100",
  expiresAt: "",
  planIds: [],
};

function apiError(err: unknown): string {
  const e = err as { data?: { error?: { message?: string } }; error?: string };
  return e?.data?.error?.message ?? e?.error ?? "Something went wrong";
}

export default function CouponsPage() {
  const { data, isLoading, isFetching } = useGetCouponsQuery(undefined, { refetchOnMountOrArgChange: true });
  const { data: plansData } = useGetPlansQuery(undefined, { refetchOnMountOrArgChange: true });
  const [createCoupon, { isLoading: creating }] = useCreateCouponMutation();
  const [updateCoupon, { isLoading: updating }] = useUpdateCouponMutation();
  const [setCouponStatus, { isLoading: statusLoading }] = useSetCouponStatusMutation();
  const [deleteCouponApi, { isLoading: deleting }] = useDeleteCouponMutation();

  const coupons = useMemo(() => data?.coupons ?? [], [data]);
  const plans = useMemo(() => plansData?.plans ?? [], [plansData]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [deleteCoupon, setDeleteCoupon] = useState<AdminCoupon | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(c: AdminCoupon) {
    setEditing(c);
    setForm({
      code: c.code,
      description: c.description ?? "",
      discountType: c.discountType,
      discountValue: String(c.discountValue),
      maxUses: String(c.maxUses),
      expiresAt: c.expiresAt.slice(0, 10),
      planIds: c.plans.map((p) => p.id),
    });
    setFormError(null);
    setModalOpen(true);
  }

  function togglePlan(planId: string) {
    setForm((f) => ({
      ...f,
      planIds: f.planIds.includes(planId) ? f.planIds.filter((id) => id !== planId) : [...f.planIds, planId],
    }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      discountType: form.discountType,
      discountValue: Number(form.discountValue) || 0,
      maxUses: Number(form.maxUses) || 1,
      expiresAt: new Date(`${form.expiresAt}T23:59:59`).toISOString(),
      planIds: form.planIds,
    };
    try {
      if (editing) {
        await updateCoupon({ id: editing.id, ...payload }).unwrap();
      } else {
        await createCoupon(payload).unwrap();
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(apiError(err));
    }
  }

  async function toggleStatus(c: AdminCoupon) {
    try {
      await setCouponStatus({ id: c.id, status: c.status === "active" ? "inactive" : "active" }).unwrap();
    } catch (err) {
      alert(apiError(err));
    }
  }

  async function onDelete() {
    if (!deleteCoupon) return;
    try {
      await deleteCouponApi(deleteCoupon.id).unwrap();
      setDeleteCoupon(null);
    } catch (err) {
      alert(apiError(err));
    }
  }

  const expired = (c: AdminCoupon) => new Date(c.expiresAt).getTime() < Date.now();

  const totalPages = Math.max(1, Math.ceil(coupons.length / PAGE_SIZE));
  const paged = useMemo(() => coupons.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [coupons, page]);

  useEffect(() => setPage(1), [coupons.length]);

  const busy = creating || updating || statusLoading || deleting;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        subtitle="Discount codes, usage limits and plan targeting"
        action={<Button onClick={openCreate}><Plus className="size-4" aria-hidden /> New coupon</Button>}
      />

      <Card>
        {isLoading ? (
          <div className="grid place-items-center py-20">
            <Loader2 className="size-6 animate-spin text-muted" aria-label="Loading coupons" />
          </div>
        ) : coupons.length === 0 ? (
          <EmptyState icon={Ticket} title="No coupons yet" hint="Create a discount code for your users." />
        ) : (
          <Table head={["Code", "Discount", "Plans", "Usage", "Expires", "Status", ""]}>
            {paged.map((c) => {
              const isExpired = expired(c);
              const exhausted = c.usedCount >= c.maxUses;
              return (
                <tr key={c.id} className="transition-colors hover:bg-surface-2/40">
                  <Td>
                    <span className="font-mono text-sm font-bold tracking-wide">{c.code}</span>
                    {c.description && <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-muted">{c.description}</p>}
                  </Td>
                  <Td>
                    <Badge tone="primary">
                      {c.discountType === "percent" ? `${c.discountValue}% off` : `${formatINR(c.discountValue)} off`}
                    </Badge>
                  </Td>
                  <Td>
                    {c.plans.length === 0 ? (
                      <Badge tone="info">All plans</Badge>
                    ) : (
                      <div className="flex max-w-[200px] flex-wrap gap-1">
                        {c.plans.map((p) => (
                          <Badge key={p.id} tone="muted">{p.title}</Badge>
                        ))}
                      </div>
                    )}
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
                      <Button variant="ghost" size="sm" onClick={() => openEdit(c)} disabled={busy} aria-label="Edit coupon">
                        <Pencil className="size-3.5" aria-hidden />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => toggleStatus(c)} disabled={busy} aria-label="Toggle status">
                        <Power className={c.status === "active" ? "size-3.5 text-warning" : "size-3.5 text-success"} aria-hidden />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteCoupon(c)} disabled={busy} aria-label="Delete coupon">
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
        {isFetching && !isLoading && (
          <p className="flex items-center gap-2 px-5 pb-3 text-xs text-muted">
            <Loader2 className="size-3 animate-spin" aria-hidden /> Refreshing…
          </p>
        )}
      </Card>

      {/* Create / edit modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit coupon" : "Create coupon"} subtitle="Set discount, usage limits and plan targeting" wide>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Coupon code">
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. DIWALI20"
                required
                minLength={3}
              />
            </Field>
            <Field label="Discount type">
              <Select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as "percent" | "flat" })}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat amount (₹)</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={form.discountType === "percent" ? "Discount (%)" : "Discount (₹)"}>
              <Input
                type="number"
                min="1"
                max={form.discountType === "percent" ? "100" : undefined}
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                placeholder={form.discountType === "percent" ? "20" : "100"}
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
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Expiry date">
              <Input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} required />
            </Field>
            <Field label="Description" hint="Optional — shown to users">
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Diwali special offer" />
            </Field>
          </div>

          {/* Plan targeting */}
          <Field label="Applicable plans" hint="Select one or more plans — leave empty to apply on all plans">
            <div className="grid gap-2 sm:grid-cols-2">
              {plans.length === 0 && (
                <p className="rounded-xl border border-dashed border-border px-3 py-3 text-xs text-muted">
                  No plans found — create plans first.
                </p>
              )}
              {plans.map((p) => {
                const selected = form.planIds.includes(p.id);
                const inactive = p.status === "inactive";
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlan(p.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all",
                      selected
                        ? "border-primary/60 bg-primary/10"
                        : "border-border bg-surface-2/50 hover:border-muted/40",
                      inactive && "opacity-50",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
                        selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface",
                      )}
                    >
                      {selected && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{p.title}</span>
                      <span className="block text-[11px] text-muted">
                        {p.price === 0 ? "Free" : formatINR(p.price)} · {p.durationDays}d{inactive ? " · inactive" : ""}
                      </span>
                    </span>
                    <Package className="size-4 shrink-0 text-muted" aria-hidden />
                  </button>
                );
              })}
            </div>
          </Field>

          {formError && <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger">{formError}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              <X className="size-4" aria-hidden /> Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {editing ? "Save changes" : "Create coupon"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteCoupon} onClose={() => setDeleteCoupon(null)} title="Delete coupon?" subtitle={deleteCoupon?.code}>
        <p className="text-sm text-muted">This coupon will stop working immediately for all users.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteCoupon(null)}>Cancel</Button>
          <Button variant="danger" onClick={onDelete} disabled={busy}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Delete coupon
          </Button>
        </div>
      </Modal>
    </div>
  );
}
