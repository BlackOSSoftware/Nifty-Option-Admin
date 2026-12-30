"use client";

import { ArrowLeft, Ban, Calendar, KeyRound, Loader2, Mail, Phone, PlayCircle, ShieldCheck, Smartphone, User } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Badge, Button, Card, CardHeader, EmptyState, Field, Input, Modal, PageHeader, Select } from "@/components/ui/primitives";
import { useGetUserQuery, useSetUserStatusMutation, useUpdateUserMutation, type UserStatus } from "@/lib/api";
import { formatDate, formatDateTime } from "@/lib/utils";

const STATUS_TONE: Record<UserStatus, "success" | "danger" | "muted"> = {
  active: "success",
  suspended: "danger",
  inactive: "muted",
};

const STATUS_LABEL: Record<UserStatus, string> = {
  active: "Active",
  suspended: "Suspended",
  inactive: "Inactive",
};

function apiError(err: unknown): string {
  const e = err as { data?: { error?: { message?: string } }; error?: string };
  return e?.data?.error?.message ?? e?.error ?? "Something went wrong";
}

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useGetUserQuery(id, { refetchOnMountOrArgChange: true });
  const [updateUser, { isLoading: updating }] = useUpdateUserMutation();
  const [setStatus, { isLoading: statusLoading }] = useSetUserStatusMutation();
  const [editOpen, setEditOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const user = data?.user;
  const stats = data?.stats;

  async function onEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const status = String(fd.get("status")) as UserStatus;
    try {
      await updateUser({
        id: user.id,
        name: String(fd.get("name")),
        email: String(fd.get("email")),
        phone: String(fd.get("phone") ?? ""),
      }).unwrap();
      if (status !== user.status) {
        await setStatus({ id: user.id, status }).unwrap();
      }
      setEditOpen(false);
    } catch (err) {
      setFormError(apiError(err));
    }
  }

  async function toggleStatus() {
    if (!user) return;
    const next: UserStatus = user.status === "active" ? "suspended" : "active";
    try {
      await setStatus({ id: user.id, status: next }).unwrap();
    } catch (err) {
      alert(apiError(err));
    }
  }

  if (isLoading) {
    return (
      <div className="grid place-items-center py-24">
        <Loader2 className="size-6 animate-spin text-muted" aria-label="Loading user" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="space-y-6">
        <Link href="/users" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden /> Back to users
        </Link>
        <EmptyState icon={User} title="User not found" hint="This account may have been deleted." />
      </div>
    );
  }

  const memberDays = Math.max(1, Math.floor((Date.now() - +new Date(user.createdAt)) / 86400000));

  return (
    <div className="space-y-6">
      <Link href="/users" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Back to users
      </Link>

      <PageHeader
        title={user.name}
        subtitle={user.email}
        action={<Badge tone={STATUS_TONE[user.status]}>{STATUS_LABEL[user.status]}</Badge>}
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
              <Badge tone={STATUS_TONE[user.status]}>{STATUS_LABEL[user.status]}</Badge>
              {user.isAdmin && <Badge tone="info">admin</Badge>}
            </div>
          </div>
          <dl className="divide-y divide-border/60 px-6">
            {[
              { icon: Mail, label: "Email", value: user.email },
              { icon: Phone, label: "Phone", value: user.phone ?? "—" },
              { icon: Calendar, label: "Joined", value: formatDate(user.createdAt) },
              { icon: ShieldCheck, label: "Last login", value: user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Never" },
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
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { setFormError(null); setEditOpen(true); }}>
                <User className="size-3.5" aria-hidden /> Edit
              </Button>
              <Button
                variant={user.status === "active" ? "danger" : "primary"}
                size="sm"
                className="flex-1"
                disabled={statusLoading}
                onClick={toggleStatus}
              >
                {user.status === "active" ? <><Ban className="size-3.5" aria-hidden /> Suspend</> : <><PlayCircle className="size-3.5" aria-hidden /> Activate</>}
              </Button>
            </div>
          </div>
        </Card>

        {/* Right column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Account stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <Card className="p-4 min-[400px]:p-5">
              <p className="text-xs text-muted">Active sessions</p>
              <p className="mt-1.5 text-xl font-bold min-[400px]:text-2xl">{stats?.activeSessions ?? 0}</p>
            </Card>
            <Card className="p-4 min-[400px]:p-5">
              <p className="text-xs text-muted">Last session</p>
              <p className="mt-1.5 text-sm font-bold min-[400px]:text-base">
                {stats?.lastSessionAt ? formatDateTime(stats.lastSessionAt) : "—"}
              </p>
            </Card>
            <Card className="p-4 min-[400px]:p-5">
              <p className="text-xs text-muted">Member for</p>
              <p className="mt-1.5 text-xl font-bold min-[400px]:text-2xl">{memberDays}d</p>
            </Card>
          </div>

          {/* Security / account info */}
          <Card>
            <CardHeader title="Account & security" subtitle="Session and access details" />
            <dl className="divide-y divide-border/60 px-6">
              {[
                { icon: Smartphone, label: "Status", value: STATUS_LABEL[user.status] },
                { icon: KeyRound, label: "User ID", value: user.publicId ?? user.id },
                { icon: Calendar, label: "Account created", value: formatDateTime(user.createdAt) },
                { icon: ShieldCheck, label: "Admin access", value: user.isAdmin ? "Yes" : "No" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 py-3">
                  <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <dt className="text-[11px] uppercase tracking-wider text-muted">{label}</dt>
                    <dd className="truncate font-mono text-xs font-medium">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Card>

          {/* Plans & billing placeholder until billing APIs exist */}
          <Card>
            <CardHeader title="Plans & billing" subtitle="Subscriptions and payments" />
            <p className="p-8 text-center text-sm text-muted">
              Plan and payment APIs are coming soon — this section will show subscriptions and transaction history.
            </p>
          </Card>
        </div>
      </div>

      {/* Edit modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit user" subtitle={user.email}>
        <form className="space-y-4" onSubmit={onEdit}>
          <Field label="Full name">
            <Input name="name" defaultValue={user.name} required minLength={2} />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" defaultValue={user.email} required />
          </Field>
          <Field label="Phone">
            <Input name="phone" defaultValue={user.phone ?? ""} placeholder="9876543210" />
          </Field>
          <Field label="Status">
            <Select name="status" defaultValue={user.status}>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
          {formError && <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger">{formError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={updating || statusLoading}>
              {(updating || statusLoading) && <Loader2 className="size-4 animate-spin" aria-hidden />} Save changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
