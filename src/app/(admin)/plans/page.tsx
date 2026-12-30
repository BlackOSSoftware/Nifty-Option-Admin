"use client";

import { Check, Crown, Pencil, Plus, Power, Sparkles, Trash2, Users, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { MOCK_PLANS, MOCK_USERS } from "@/lib/mock-data";
import type { Plan } from "@/lib/types";
import { cn } from "@/lib/utils";

type PlanForm = { title: string; description: string; points: string; price: string; durationDays: string };

const PAGE_SIZE = 6;

const emptyForm: PlanForm = { title: "", description: "", points: "", price: "", durationDays: "30" };

const DURATION_LABELS: Record<string, string> = {
  "7": "week",
  "15": "15 days",
  "30": "month",
  "90": "quarter",
  "180": "6 months",
  "365": "year",
};

export default function PlansPage() {
  const [plans, setPlans] = useState(MOCK_PLANS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [form, setForm] = useState<PlanForm>(emptyForm);
  const [deletePlan, setDeletePlan] = useState<Plan | null>(null);
  const [page, setPage] = useState(1);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(plan: Plan) {
    setEditing(plan);
    setForm({
      title: plan.title,
      description: plan.description,
      points: plan.points.join("\n"),
      price: String(plan.price),
      durationDays: String(plan.durationDays),
    });
    setModalOpen(true);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const points = form.points.split("\n").map((p) => p.trim()).filter(Boolean);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      points,
      price: Number(form.price) || 0,
      durationDays: Number(form.durationDays) || 30,
    };
    if (editing) {
      setPlans((prev) => prev.map((p) => (p.id === editing.id ? { ...p, ...payload } : p)));
    } else {
      setPlans((prev) => [
        { ...payload, id: `plan-${Date.now()}`, status: "active" as const, createdAt: new Date().toISOString() },
        ...prev,
      ]);
    }
    setModalOpen(false);
  }

  const totalPages = Math.max(1, Math.ceil(plans.length / PAGE_SIZE));
  const paged = useMemo(() => plans.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [plans, page]);

  useEffect(() => {
    setPage(1);
  }, [plans.length]);

  function toggleStatus(plan: Plan) {
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, status: p.status === "active" ? "inactive" : "active" } : p)));
  }

  // Featured = active plan with most subscribers
  const featuredId = useMemo(() => {
    let best: string | null = null;
    let bestCount = -1;
    for (const p of plans) {
      if (p.status !== "active") continue;
      const count = MOCK_USERS.filter((u) => u.planId === p.id).length;
      if (count > bestCount) { bestCount = count; best = p.id; }
    }
    return best;
  }, [plans]);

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

      {plans.length === 0 ? (
        <Card>
          <EmptyState icon={Pencil} title="No plans yet" hint="Create your first subscription plan." />
        </Card>
      ) : (
        <div className="stagger grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {paged.map((plan) => {
            const subscribers = MOCK_USERS.filter((u) => u.planId === plan.id).length;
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
                {/* Featured glow */}
                {featured && (
                  <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-primary/25 blur-[80px]" aria-hidden />
                )}

                {/* Top accent bar */}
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
                  {/* Header */}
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
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{plan.description}</p>
                    </div>
                    <Badge tone={inactive ? "muted" : "success"} className="shrink-0">
                      {inactive ? "inactive" : "active"}
                    </Badge>
                  </div>

                  {/* Price */}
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

                  {/* Features */}
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {plan.points.map((pt) => (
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

                  {/* Footer */}
                  <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <Users className="size-3.5" aria-hidden />
                      <span className="font-semibold text-foreground">{subscribers}</span> subscriber{subscribers === 1 ? "" : "s"}
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(plan)}
                        aria-label="Edit plan"
                        className="grid size-8 place-items-center rounded-lg text-muted transition-all hover:bg-primary/12 hover:text-primary"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(plan)}
                        aria-label={plan.status === "active" ? "Deactivate plan" : "Activate plan"}
                        className={cn(
                          "grid size-8 place-items-center rounded-lg transition-all",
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
                        aria-label="Delete plan"
                        className="grid size-8 place-items-center rounded-lg text-muted transition-all hover:bg-danger/12 hover:text-danger"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Hover sparkles on featured */}
                {featured && (
                  <Sparkles className="pointer-events-none absolute right-5 top-5 size-4 text-primary/50 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" aria-hidden />
                )}
              </article>
            );
          })}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} totalItems={plans.length} pageSize={PAGE_SIZE} onPageChange={setPage} />

      {/* Create / edit modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit plan" : "Create plan"} subtitle="Configure package details" wide>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Plan title">
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Pro" required />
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
            <Textarea rows={5} value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} placeholder={"NIFTY option chain OI\nGreeks & IV analysis\nPriority support"} required />
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              <X className="size-4" aria-hidden /> Cancel
            </Button>
            <Button type="submit">{editing ? "Save changes" : "Create plan"}</Button>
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
          <Button
            variant="danger"
            onClick={() => {
              if (deletePlan) setPlans((prev) => prev.filter((p) => p.id !== deletePlan.id));
              setDeletePlan(null);
            }}
          >
            Delete plan
          </Button>
        </div>
      </Modal>
    </div>
  );
}
