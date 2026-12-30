"use client";

import { KeyRound, Loader2, LogOut, RefreshCw } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge, Button, Card, CardHeader, Field, Input, PageHeader } from "@/components/ui/primitives";
import {
  useChangePasswordMutation,
  useConnectUpstoxMutation,
  useDisconnectUpstoxMutation,
  useGetUpstoxStatusQuery,
} from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

function apiError(err: unknown): string {
  const e = err as { data?: { error?: { message?: string } }; error?: string };
  return e?.data?.error?.message ?? e?.error ?? "Something went wrong";
}

export default function SettingsPage() {
  const { data: upstox, isLoading: statusLoading, refetch } = useGetUpstoxStatusQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [connectUpstox, { isLoading: connecting }] = useConnectUpstoxMutation();
  const [disconnectUpstox, { isLoading: disconnecting }] = useDisconnectUpstoxMutation();
  const [changePassword, { isLoading: changingPw }] = useChangePasswordMutation();

  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [upstoxMsg, setUpstoxMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onRefreshToken() {
    setUpstoxMsg(null);
    try {
      const { url } = await connectUpstox().unwrap();
      window.location.href = url;
    } catch (err) {
      setUpstoxMsg({ ok: false, text: apiError(err) });
    }
  }

  async function onDisconnect() {
    setUpstoxMsg(null);
    try {
      await disconnectUpstox().unwrap();
      setUpstoxMsg({ ok: true, text: "Upstox disconnected." });
      refetch();
    } catch (err) {
      setUpstoxMsg({ ok: false, text: apiError(err) });
    }
  }

  async function onPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (pwForm.next !== pwForm.confirm) {
      setPwMsg({ ok: false, text: "New passwords don't match." });
      return;
    }
    if (pwForm.next.length < 10) {
      setPwMsg({ ok: false, text: "Password must be at least 10 characters." });
      return;
    }
    try {
      await changePassword({ currentPassword: pwForm.current, newPassword: pwForm.next }).unwrap();
      setPwMsg({ ok: true, text: "Password updated successfully." });
      setPwForm({ current: "", next: "", confirm: "" });
    } catch (err) {
      setPwMsg({ ok: false, text: apiError(err) });
    }
  }

  const connected = upstox?.connected ?? false;
  const expired = upstox?.expired ?? false;

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Broker connection and account security" />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Upstox integration */}
        <Card>
          <CardHeader title="Upstox broker" subtitle="Market data connection for analysis" />
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface-2/50 p-4">
              <div>
                <p className="text-sm font-medium">Connection status</p>
                <p className="mt-0.5 text-xs text-muted">
                  {statusLoading
                    ? "Checking…"
                    : connected
                      ? `${upstox?.accountName ?? "Connected"} · ${upstox?.source === "analytics_token" ? "env token" : "OAuth"}`
                      : expired
                        ? "Token expired — refresh to reconnect"
                        : "Not connected"}
                </p>
                {connected && upstox?.expiresAt && (
                  <p className="mt-1 text-[11px] text-muted">Expires {formatDateTime(upstox.expiresAt)}</p>
                )}
              </div>
              <Badge tone={connected && !expired ? "success" : expired ? "warning" : "muted"}>
                {connected && !expired ? "connected" : expired ? "expired" : "disconnected"}
              </Badge>
            </div>

            {upstox?.demoData && (
              <p className="rounded-lg bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
                Demo market data is enabled — live Upstox data is not being used.
              </p>
            )}

            {!upstox?.oauthConfigured && (
              <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs font-medium text-danger">
                OAuth is not configured — set UPSTOX_API_KEY, UPSTOX_API_SECRET and UPSTOX_REDIRECT_URI in the backend .env.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button onClick={onRefreshToken} disabled={connecting || !upstox?.oauthConfigured}>
                {connecting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
                {connected ? "Refresh token" : "Connect Upstox"}
              </Button>
              {connected && upstox?.canReconnect && (
                <Button variant="outline" onClick={onDisconnect} disabled={disconnecting}>
                  {disconnecting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogOut className="size-4" aria-hidden />}
                  Disconnect
                </Button>
              )}
            </div>
            <p className="text-[11px] leading-relaxed text-muted">
              API key and secret are managed via backend environment variables — never stored here. Refreshing opens Upstox login; the daily token is saved automatically.
            </p>
            {upstoxMsg && (
              <p className={`rounded-lg px-3 py-2 text-xs font-medium ${upstoxMsg.ok ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                {upstoxMsg.text}
              </p>
            )}
          </div>
        </Card>

        {/* Password */}
        <Card className="max-w-xl">
          <CardHeader title="Change password" subtitle="Use your current password to set a new one" />
          <form onSubmit={onPasswordSubmit} className="space-y-4 p-5">
            <Field label="Current password">
              <Input type="password" required autoComplete="current-password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="New password" hint="Min 10 chars, upper + lower + number">
                <Input type="password" required autoComplete="new-password" minLength={10} value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} />
              </Field>
              <Field label="Confirm new password">
                <Input type="password" required autoComplete="new-password" minLength={10} value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} />
              </Field>
            </div>
            {pwMsg && (
              <p className={`rounded-lg px-3 py-2 text-xs font-medium ${pwMsg.ok ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                {pwMsg.text}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" disabled={changingPw}>
                {changingPw ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <KeyRound className="size-4" aria-hidden />}
                Update password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
