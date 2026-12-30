"use client";

import { Check, Pencil, Plus, Power, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { MOCK_PLANS, MOCK_USERS } from "@/lib/mock-data";
import type { Plan } from "@/lib/types";
import { formatINR } from "@/lib/utils";

type PlanForm = { title: string; description: string; points: string; price: string; durationDays: string };

const emptyForm: PlanForm = { title: "", description: "", points: "", price: "", durationDays: "30" };

export default function PlansPage() {
  const [plans, setPlans] = useState(MOCK_PLANS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [form, setForm] = useState<PlanForm>(emptyForm);
  const [deletePlan, setDeletePlan] = useState<Plan | null>(null);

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

  function toggleStatus(plan: Plan) {
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, status: p.status === "active" ? "inactive" : "active" } : p)));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans"
        subtitle="Create and manage subscription packages"
        action={<Button onClick={openCreate}><Plus className="size-4" aria-hidden /> New plan</Button>}
      />

      {plans.length === 0 ? (
        <Card>
          <EmptyState icon={Pencil} title="No plans yet" hint="Create your first subscription plan." />
        </Card>
      ) : (
        <div className="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => {
            const subscribers = MOCK_USERS.filter((u) => u.planId === plan.id).length;
            return (
              <Card key={plan.id} className={`flex flex-col overflow-hidden transition-opacity ${plan.status === "inactive" ? "opacity-60" : ""}`}>
                <div className="flex items-start justify-between gap-3 p-5 pb-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold">{plan.title}</h3>
                      <Badge tone={plan.status === "active" ? "success" : "muted"}>{plan.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">{plan.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">{plan.price === 0 ? "Free" : formatINR(plan.price)}</p>
                    <p className="text-[11px] text-muted">{plan.durationDays} days</p>
                  </div>
                </div>

                <ul className="mt-4 flex-1 space-y-1.5 px-5">
                  {plan.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-xs text-muted">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted">
                  <span>{subscribers} subscriber{subscribers === 1 ? "" : "s"}</span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(plan)} aria-label="Edit plan">
                      <Pencil className="size-3.5" aria-hidden />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => toggleStatus(plan)} aria-label={plan.status === "active" ? "Deactivate" : "Activate"}>
                      <Power className={plan.status === "active" ? "size-3.5 text-warning" : "size-3.5 text-success"} aria-hidden />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeletePlan(plan)} aria-label="Delete plan">
                      <Trash2 className="size-3.5 text-danger" aria-hidden />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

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
          <Field label="Duration (days)">
            <Select value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })}>
              <option value="7">7 days</option>
              <option value="15">15 days</option>
              <option value="30">30 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">365 days</option>
            </Select>
          </Field>
          <Field label="Description">
            <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short summary of this plan" />
          </Field>
          <Field label="Features" hint="One feature per line">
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
