"use client";

import { Ban, CircleSlash, Eye, Loader2, MoreHorizontal, PauseCircle, PlayCircle, Plus, Search, Trash2, UserCheck, UserX, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, StatCard, Table, Td } from "@/components/ui/primitives";
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useGetUsersQuery,
  useSetUserStatusMutation,
  useUpdateUserMutation,
  type AdminUser,
  type UserStatus,
} from "@/lib/api";
import { formatDate } from "@/lib/utils";

const PAGE_SIZE = 8;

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

export default function UsersPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [page, setPage] = useState(1);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteUser, setDeleteUser] = useState<AdminUser | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { data, isLoading, isFetching } = useGetUsersQuery(
    {
      q: debouncedQuery || undefined,
      status: statusFilter,
      page,
      pageSize: PAGE_SIZE,
    },
    { refetchOnMountOrArgChange: true },
  );

  const [createUser, { isLoading: creating }] = useCreateUserMutation();
  const [updateUser, { isLoading: updating }] = useUpdateUserMutation();
  const [setStatus, { isLoading: statusLoading }] = useSetUserStatusMutation();
  const [deleteUserApi, { isLoading: deleting }] = useDeleteUserMutation();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => setPage(1), [debouncedQuery, statusFilter]);

  const users = data?.users ?? [];
  const counts = data?.counts ?? { all: 0, active: 0, suspended: 0, inactive: 0 };
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

  async function changeStatus(user: AdminUser, status: UserStatus) {
    setMenuFor(null);
    try {
      await setStatus({ id: user.id, status }).unwrap();
    } catch (err) {
      alert(apiError(err));
    }
  }

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    try {
      await createUser({
        name: String(fd.get("name")),
        email: String(fd.get("email")),
        password: String(fd.get("password")),
        phone: String(fd.get("phone") ?? ""),
      }).unwrap();
      setCreateOpen(false);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setFormError(apiError(err));
    }
  }

  async function onEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editUser) return;
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name"));
    const email = String(fd.get("email"));
    const phone = String(fd.get("phone") ?? "");
    const status = String(fd.get("status")) as UserStatus;
    try {
      await updateUser({ id: editUser.id, name, email, phone }).unwrap();
      if (status !== editUser.status) {
        await setStatus({ id: editUser.id, status }).unwrap();
      }
      setEditUser(null);
    } catch (err) {
      setFormError(apiError(err));
    }
  }

  async function onDelete() {
    if (!deleteUser) return;
    try {
      await deleteUserApi(deleteUser.id).unwrap();
      setDeleteUser(null);
    } catch (err) {
      alert(apiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        subtitle="Manage user accounts, access and status"
        action={
          <Button onClick={() => { setFormError(null); setCreateOpen(true); }}>
            <Plus className="size-4" aria-hidden /> Add user
          </Button>
        }
      />

      {/* Analytics strip */}
      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={String(counts.all)} tone="primary" />
        <StatCard icon={UserCheck} label="Active" value={String(counts.active)} tone="success" />
        <StatCard icon={UserX} label="Suspended" value={String(counts.suspended)} tone="danger" />
        <StatCard icon={CircleSlash} label="Inactive" value={String(counts.inactive)} tone="warning" />
      </div>

      <Card>
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input className="pl-9" placeholder="Search by name, email or phone…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="w-full sm:w-40">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="inactive">Inactive</option>
          </Select>
          {isFetching && <Loader2 className="size-4 animate-spin text-muted" aria-label="Loading" />}
        </div>

        {isLoading ? (
          <div className="grid place-items-center p-16">
            <Loader2 className="size-6 animate-spin text-muted" aria-label="Loading users" />
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No users found" hint="Try adjusting your search or filters." />
        ) : (
          <Table head={["User", "Status", "Joined", "Last login", ""]}>
            {users.map((u) => (
              <tr key={u.id} className="transition-colors hover:bg-surface-2/40">
                <Td>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/12 text-xs font-bold text-primary">
                      {u.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                    </span>
                    <div className="min-w-0">
                      <Link href={`/users/${u.id}`} className="block truncate font-medium hover:text-primary">
                        {u.name}
                        {u.isAdmin && <Badge tone="info" className="ml-2">admin</Badge>}
                      </Link>
                      <p className="truncate text-[11px] text-muted">{u.email}</p>
                      {u.publicId && <p className="truncate font-mono text-[10px] text-muted/70">{u.publicId}</p>}
                    </div>
                  </div>
                </Td>
                <Td>
                  <Badge tone={STATUS_TONE[u.status]}>{STATUS_LABEL[u.status]}</Badge>
                </Td>
                <Td className="text-muted">{formatDate(u.createdAt)}</Td>
                <Td className="text-muted">{u.lastLoginAt ? formatDate(u.lastLoginAt) : "Never"}</Td>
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
                          {u.status === "active" ? (
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-warning transition-colors hover:bg-warning/10"
                              disabled={statusLoading}
                              onClick={() => changeStatus(u, "suspended")}
                            >
                              <PauseCircle className="size-4" aria-hidden /> Suspend
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-success transition-colors hover:bg-success/10"
                              disabled={statusLoading}
                              onClick={() => changeStatus(u, "active")}
                            >
                              <PlayCircle className="size-4" aria-hidden /> Activate
                            </button>
                          )}
                          {u.status !== "inactive" && (
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                              disabled={statusLoading}
                              onClick={() => changeStatus(u, "inactive")}
                            >
                              <Ban className="size-4" aria-hidden /> Mark inactive
                            </button>
                          )}
                          <button
                            type="button"
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                            onClick={() => { setFormError(null); setEditUser(u); setMenuFor(null); }}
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
            ))}
          </Table>
        )}
        <Pagination page={page} totalPages={totalPages} totalItems={data?.total ?? 0} pageSize={PAGE_SIZE} onPageChange={setPage} />
      </Card>

      {/* Create user modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add user" subtitle="Create a new account">
        <form className="space-y-4" onSubmit={onCreate}>
          <Field label="Full name">
            <Input name="name" required minLength={2} placeholder="e.g. Rahul Sharma" />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" required placeholder="user@example.com" />
          </Field>
          <Field label="Password" hint="Min 10 chars with upper, lower & number">
            <Input name="password" type="password" required minLength={10} placeholder="••••••••" />
          </Field>
          <Field label="Phone" hint="Optional">
            <Input name="phone" placeholder="9876543210" />
          </Field>
          {formError && <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger">{formError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={creating}>
              {creating && <Loader2 className="size-4 animate-spin" aria-hidden />} Create user
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit user" subtitle={editUser?.email}>
        {editUser && (
          <form className="space-y-4" onSubmit={onEdit}>
            <Field label="Full name">
              <Input name="name" defaultValue={editUser.name} required minLength={2} />
            </Field>
            <Field label="Email">
              <Input name="email" type="email" defaultValue={editUser.email} required />
            </Field>
            <Field label="Phone">
              <Input name="phone" defaultValue={editUser.phone ?? ""} placeholder="9876543210" />
            </Field>
            <Field label="Status">
              <Select name="status" defaultValue={editUser.status}>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="inactive">Inactive</option>
              </Select>
            </Field>
            {formError && <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger">{formError}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditUser(null)}>Cancel</Button>
              <Button type="submit" disabled={updating || statusLoading}>
                {(updating || statusLoading) && <Loader2 className="size-4 animate-spin" aria-hidden />} Save changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteUser} onClose={() => setDeleteUser(null)} title="Delete user?" subtitle={deleteUser?.email}>
        <p className="text-sm text-muted">
          This will permanently delete <span className="font-medium text-foreground">{deleteUser?.name}</span> and all associated data. This action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteUser(null)}>Cancel</Button>
          <Button variant="danger" onClick={onDelete} disabled={deleting}>
            {deleting && <Loader2 className="size-4 animate-spin" aria-hidden />} Delete user
          </Button>
        </div>
      </Modal>
    </div>
  );
}
