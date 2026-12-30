"use client";

import { Ban, CheckCircle2, Eye, MoreHorizontal, Package, Search, Trash2, UserCheck, UserX, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, StatCard, Table, Td } from "@/components/ui/primitives";
import { MOCK_PLANS, MOCK_USERS } from "@/lib/mock-data";
import type { AdminUser, UserStatus } from "@/lib/types";
import { cn, formatDate, formatINR } from "@/lib/utils";

const PAGE_SIZE = 8;

const STATUS_TONE: Record<UserStatus, "success" | "danger" | "muted"> = {
  active: "success",
  suspended: "danger",
  inactive: "muted",
};

export default function UsersPage() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [deleteUser, setDeleteUser] = useState<AdminUser | null>(null);
  const [assignUser, setAssignUser] = useState<AdminUser | null>(null);
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const c = { all: users.length, active: 0, suspended: 0, inactive: 0 };
    users.forEach((u) => c[u.status]++);
    return c;
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (planFilter !== "all" && u.planId !== planFilter) return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q);
    });
  }, [users, query, statusFilter, planFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, planFilter]);

  function setStatus(id: string, status: UserStatus) {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
    setMenuFor(null);
  }

  function assignPlan(userId: string, planId: string) {
    const plan = MOCK_PLANS.find((p) => p.id === planId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, planId: planId || null, planExpiresAt: plan ? new Date(Date.now() + plan.durationDays * 86400000).toISOString() : null }
          : u,
      ),
    );
    setAssignUser(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Users" subtitle="Manage user accounts, plans and access" />

      {/* Analytics strip */}
      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={String(counts.all)} tone="primary" />
        <StatCard icon={UserCheck} label="Active" value={String(counts.active)} tone="success" />
        <StatCard icon={UserX} label="Suspended" value={String(counts.suspended)} tone="danger" />
        <StatCard icon={Ban} label="Inactive" value={String(counts.inactive)} tone="warning" />
      </div>

      <Card>
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input className="pl-9" placeholder="Search by name, email or phone…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="w-full sm:w-36">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="inactive">Inactive</option>
            </Select>
            <Select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="w-full sm:w-40">
              <option value="all">All plans</option>
              {MOCK_PLANS.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
              <option value="none">No plan</option>
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="No users found" hint="Try adjusting your search or filters." />
        ) : (
          <Table head={["User", "Plan", "Status", "Joined", "Last active", ""]}>
            {paged.map((u) => {
              const plan = MOCK_PLANS.find((p) => p.id === u.planId);
              return (
                <tr key={u.id} className="transition-colors hover:bg-surface-2/40">
                  <Td>
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/12 text-xs font-bold text-primary">
                        {u.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </span>
                      <div className="min-w-0">
                        <Link href={`/users/${u.id}`} className="block truncate font-medium hover:text-primary">
                          {u.name}
                        </Link>
                        <p className="truncate text-[11px] text-muted">{u.email}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    {plan ? (
                      <div>
                        <p className="text-sm font-medium">{plan.title}</p>
                        <p className="text-[11px] text-muted">
                          {u.planExpiresAt ? `expires ${formatDate(u.planExpiresAt)}` : "—"}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-muted">No plan</span>
                    )}
                  </Td>
                  <Td>
                    <Badge tone={STATUS_TONE[u.status]}>{u.status}</Badge>
                  </Td>
                  <Td className="text-muted">{formatDate(u.joinedAt)}</Td>
                  <Td className="text-muted">{formatDate(u.lastActiveAt)}</Td>
                  <Td>
                    <div className="relative flex justify-end">
                      <Button variant="ghost" size="sm" onClick={() => setMenuFor(menuFor === u.id ? null : u.id)} aria-label="Actions">
                        <MoreHorizontal className="size-4" aria-hidden />
                      </Button>
                      {menuFor === u.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setMenuFor(null)} aria-hidden />
                          <div className="absolute right-0 top-9 z-20 w-48 animate-scale-in rounded-xl border border-border bg-surface p-1.5 shadow-xl">
                            <Link
                              href={`/users/${u.id}`}
                              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                              onClick={() => setMenuFor(null)}
                            >
                              <Eye className="size-4" aria-hidden /> View details
                            </Link>
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                              onClick={() => { setAssignUser(u); setMenuFor(null); }}
                            >
                              <Package className="size-4" aria-hidden /> Assign plan
                            </button>
                            {u.status !== "active" ? (
                              <button
                                type="button"
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-success transition-colors hover:bg-success/10"
                                onClick={() => setStatus(u.id, "active")}
                              >
                                <CheckCircle2 className="size-4" aria-hidden /> Activate
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-warning transition-colors hover:bg-warning/10"
                                onClick={() => setStatus(u.id, "suspended")}
                              >
                                <Ban className="size-4" aria-hidden /> Suspend
                              </button>
                            )}
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                              onClick={() => { setEditUser(u); setMenuFor(null); }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger transition-colors hover:bg-danger/10"
                              onClick={() => { setDeleteUser(u); setMenuFor(null); }}
                            >
                              <Trash2 className="size-4" aria-hidden /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </Td>
                </tr>
              );
            })}
          </Table>
        )}
        <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
      </Card>

      {/* Edit modal */}
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit user" subtitle={editUser?.email}>
        {editUser && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setUsers((prev) =>
                prev.map((u) =>
                  u.id === editUser.id
                    ? { ...u, name: String(fd.get("name")), phone: String(fd.get("phone")), status: fd.get("status") as UserStatus }
                    : u,
                ),
              );
              setEditUser(null);
            }}
          >
            <Field label="Full name">
              <Input name="name" defaultValue={editUser.name} required />
            </Field>
            <Field label="Phone">
              <Input name="phone" defaultValue={editUser.phone} />
            </Field>
            <Field label="Status">
              <Select name="status" defaultValue={editUser.status}>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="inactive">Inactive</option>
              </Select>
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditUser(null)}>Cancel</Button>
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Assign plan modal */}
      <Modal open={!!assignUser} onClose={() => setAssignUser(null)} title="Assign plan" subtitle={assignUser?.name}>
        {assignUser && (
          <div className="space-y-3">
            {MOCK_PLANS.filter((p) => p.status === "active").map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => assignPlan(assignUser.id, p.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all",
                  assignUser.planId === p.id
                    ? "border-primary/60 bg-primary/8"
                    : "border-border hover:border-primary/40 hover:bg-surface-2/50",
                )}
              >
                <div>
                  <p className="text-sm font-semibold">{p.title}</p>
                  <p className="text-xs text-muted">{p.durationDays} days · {formatINR(p.price)}</p>
                </div>
                {assignUser.planId === p.id && <CheckCircle2 className="size-5 text-primary" aria-hidden />}
              </button>
            ))}
            {assignUser.planId && (
              <Button variant="outline" className="w-full" onClick={() => assignPlan(assignUser.id, "")}>
                Remove plan
              </Button>
            )}
          </div>
        )}
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteUser} onClose={() => setDeleteUser(null)} title="Delete user?" subtitle={deleteUser?.email}>
        <p className="text-sm text-muted">
          This will permanently delete <span className="font-medium text-foreground">{deleteUser?.name}</span> and all associated data. This action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteUser(null)}>Cancel</Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleteUser) setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
              setDeleteUser(null);
            }}
          >
            Delete user
          </Button>
        </div>
      </Modal>
    </div>
  );
}
