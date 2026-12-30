"use client";

import { Check, Crown, Loader2, Pencil, Plus, Power, Sparkles, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import {
  useCreatePlanMutation,
  useDeletePlanMutation,
  useGetPlansQuery,
  useSetPlanStatusMutation,
  useUpdatePlanMutation,
  type AdminPlan,
} from "@/lib/api";
import { cn } from "@/lib/utils";

type PlanForm = { title: string; description: string; features: string; price: string; durationDays: string };

const PAGE_SIZE = 6;

const emptyForm: PlanForm = { title: "", description: "", features: "", price: "", durationDays: "30" };

const DURATION_LABELS: Record<string, string> = {
  "7": "week",
  "15": "15 days",
  "30": "month",
  "90": "quarter",
  "180": "6 months",
  "365": "year",
};

function apiError(err: unknown): string {
  const e = err as { data?: { error?: { message?: string } }; error?: string };
  return e?.data?.error?.message ?? e?.error ?? "Something went wrong";
}

export default function PlansPage() {
  const { data, isLoading, isFetching } = useGetPlansQuery(undefined, { refetchOnMountOrArgChange: true });
  const [createPlan, { isLoading: creating }] = useCreatePlanMutation();
  const [updatePlan, { isLoading: updating }] = useUpdatePlanMutation();
  const [setPlanStatus, { isLoading: statusLoading }] = useSetPlanStatusMutation();
  const [deletePlanApi, { isLoading: deleting }] = useDeletePlanMutation();

  const plans = useMemo(() => data?.plans ?? [], [data]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPlan | null>(null);
  const [form, setForm] = useState<PlanForm>(emptyForm);
  const [deletePlan, setDeletePlan] = useState<AdminPlan | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(plan: AdminPlan) {
    setEditing(plan);
    setForm({
      title: plan.title,
      description: plan.description ?? "",
      features: plan.features.join("\n"),
      price: String(plan.price),
      durationDays: String(plan.durationDays),
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const features = form.features.split("\n").map((f) => f.trim()).filter(Boolean);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      price: Number(form.price) || 0,
      durationDays: Number(form.durationDays) || 30,
      features,
    };
    try {
      if (editing) {
        await updatePlan({ id: editing.id, ...payload }).unwrap();
      } else {
        await createPlan(payload).unwrap();
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(apiError(err));
    }
  }

  async function toggleStatus(plan: AdminPlan) {
    try {
      await setPlanStatus({ id: plan.id, status: plan.status === "active" ? "inactive" : "active" }).unwrap();
    } catch (err) {
      alert(apiError(err));
    }
  }

  async function onDelete() {
    if (!deletePlan) return;
    try {
      await deletePlanApi(deletePlan.id).unwrap();
      setDeletePlan(null);
    } catch (err) {
      alert(apiError(err));
    }
  }

  const totalPages = Math.max(1, Math.ceil(plans.length / PAGE_SIZE));
  const paged = useMemo(() => plans.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [plans, page]);

  useEffect(() => setPage(1), [plans.length]);

  // Featured = first active plan (lowest sort order)
  const featuredId = useMemo(() => plans.find((p) => p.status === "active")?.id ?? null, [plans]);

  const busy = creating || updating || statusLoading || deleting;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans"
        subtitle="Design and manage subscription packages"
        action={
          <Button onClick={openCreate} className="shadow-[0_8px_24px_-8px_var(--primary)]">
            <Plus className="size-4" aria-hidden /> New plan
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="size-6 animate-spin text-muted" aria-label="Loading plans" />
        </div>
      ) : plans.length === 0 ? (
        <Card>
          <EmptyState icon={Pencil} title="No plans yet" hint="Create your first subscription plan." />
        </Card>
      ) : (
        <div className="stagger grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {paged.map((plan) => {
            const featured = plan.id === featuredId && plan.status === "active";
            const inactive = plan.status === "inactive";
            const durationLabel = DURATION_LABELS[String(plan.durationDays)] ?? `${plan.durationDays} days`;

            return (
              <article
                key={plan.id}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-3xl border bg-surface transition-all duration-300",
                  featured
                    ? "border-primary/50 shadow-[0_20px_60px_-20px_var(--primary)] hover:-translate-y-1.5 hover:shadow-[0_28px_70px_-20px_var(--primary)]"
                    : "border-border hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]",
                  inactive && "opacity-60 saturate-50",
                )}
              >
                {featured && (
                  <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-primary/25 blur-[80px]" aria-hidden />
                )}

                <div
                  className={cn(
                    "h-1 w-full",
                    featured
                      ? "bg-gradient-to-r from-transparent via-primary to-transparent"
                      : "bg-gradient-to-r from-transparent via-border to-transparent",
                  )}
                  aria-hidden
                />

                <div className="relative flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-lg font-bold tracking-tight">{plan.title}</h3>
                        {featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                            <Crown className="size-3" aria-hidden /> Popular
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{plan.description ?? "No description"}</p>
                    </div>
                    <Badge tone={inactive ? "muted" : "success"} className="shrink-0">
                      {inactive ? "inactive" : "active"}
                    </Badge>
                  </div>

                  <div className="mt-5 flex items-end gap-1.5">
                    {plan.price === 0 ? (
                      <span className="bg-gradient-to-r from-success to-primary bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
                        Free
                      </span>
                    ) : (
                      <>
                        <span className="pb-1 text-lg font-semibold text-muted">₹</span>
                        <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
                          {plan.price.toLocaleString("en-IN")}
                        </span>
                      </>
                    )}
                    <span className="pb-1.5 text-xs text-muted">/ {durationLabel}</span>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5">
                    {plan.features.length === 0 && (
                      <li className="text-xs text-muted">No features listed</li>
                    )}
                    {plan.features.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-[13px] text-muted transition-colors hover:text-foreground">
                        <span
                          className={cn(
                            "mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full",
                            featured ? "bg-primary/15 text-primary" : "bg-surface-2 text-success",
                          )}
                        >
                          <Check className="size-3" strokeWidth={3} aria-hidden />
                        </span>
                        <span className="leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                    <span className="text-xs text-muted">
                      Created <span className="font-semibold text-foreground">{new Date(plan.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(plan)}
                        disabled={busy}
                        aria-label="Edit plan"
                        className="grid size-8 place-items-center rounded-lg text-muted transition-all hover:bg-primary/12 hover:text-primary disabled:opacity-40"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(plan)}
                        disabled={busy}
                        aria-label={plan.status === "active" ? "Deactivate plan" : "Activate plan"}
                        className={cn(
                          "grid size-8 place-items-center rounded-lg transition-all disabled:opacity-40",
                          plan.status === "active"
                            ? "text-muted hover:bg-warning/12 hover:text-warning"
                            : "text-muted hover:bg-success/12 hover:text-success",
                        )}
                      >
                        <Power className="size-3.5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletePlan(plan)}
                        disabled={busy}
                        aria-label="Delete plan"
                        className="grid size-8 place-items-center rounded-lg text-muted transition-all hover:bg-danger/12 hover:text-danger disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  </div>
                </div>

                {featured && (
                  <Sparkles className="pointer-events-none absolute right-5 top-5 size-4 text-primary/50 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" aria-hidden />
                )}
              </article>
            );
          })}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} totalItems={plans.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
      {isFetching && !isLoading && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <Loader2 className="size-3 animate-spin" aria-hidden /> Refreshing…
        </p>
      )}

      {/* Create / edit modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit plan" : "Create plan"} subtitle="Configure package details" wide>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Plan title">
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Pro" required minLength={2} />
            </Field>
            <Field label="Price (₹)">
              <Input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="1499" required />
            </Field>
          </div>
          <Field label="Duration">
            <Select value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })}>
              <option value="7">7 days — weekly</option>
              <option value="15">15 days</option>
              <option value="30">30 days — monthly</option>
              <option value="90">90 days — quarterly</option>
              <option value="180">180 days — half yearly</option>
              <option value="365">365 days — yearly</option>
            </Select>
          </Field>
          <Field label="Description">
            <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short summary of this plan" />
          </Field>
          <Field label="Features" hint="One feature per line — shown as checklist on the card">
            <Textarea rows={5} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder={"NIFTY option chain OI\nGreeks & IV analysis\nPriority support"} />
          </Field>
          {formError && <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger">{formError}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              <X className="size-4" aria-hidden /> Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {editing ? "Save changes" : "Create plan"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deletePlan} onClose={() => setDeletePlan(null)} title="Delete plan?" subtitle={deletePlan?.title}>
        <p className="text-sm text-muted">
          Users currently on this plan won't be affected immediately, but it won't be available for new purchases.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeletePlan(null)}>Cancel</Button>
          <Button variant="danger" onClick={onDelete} disabled={busy}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Delete plan
          </Button>
        </div>
      </Modal>
    </div>
  );
}
