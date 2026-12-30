"use client";

import { CheckCircle2, Clock, KeyRound, RefreshCw, TrendingUp, XCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge, Button, Card, CardHeader, Field, Input, PageHeader } from "@/components/ui/primitives";
import { MOCK_CRON_JOBS } from "@/lib/mock-data";
import { formatDateTime, formatRelative } from "@/lib/utils";

const CRON_TONE = {
  success: "success",
  failed: "danger",
  running: "info",
  idle: "muted",
} as const;

export default function SettingsPage() {
  const [upstoxConnected, setUpstoxConnected] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function onPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (pwForm.next !== pwForm.confirm) {
      setPwMsg({ ok: false, text: "New passwords don't match." });
      return;
    }
    if (pwForm.next.length < 8) {
      setPwMsg({ ok: false, text: "Password must be at least 8 characters." });
      return;
    }
    setPwMsg({ ok: true, text: "Password updated successfully." });
    setPwForm({ current: "", next: "", confirm: "" });
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Integrations, automation and account security" />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Upstox integration */}
        <Card>
          <CardHeader title="Upstox broker" subtitle="Market data connection for analysis" />
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface-2/50 p-4">
              <div>
                <p className="text-sm font-medium">Connection status</p>
                <p className="mt-0.5 text-xs text-muted">
                  {upstoxConnected ? "Connected · token valid for today" : "Not connected"}
                </p>
              </div>
              <Badge tone={upstoxConnected ? "success" : "muted"}>{upstoxConnected ? "connected" : "disconnected"}</Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="API key">
                <Input type="password" placeholder="••••••••••••" readOnly value="" />
              </Field>
              <Field label="API secret">
                <Input type="password" placeholder="••••••••••••" readOnly value="" />
              </Field>
            </div>

            <div className="flex gap-2">
              <Button onClick={() => setUpstoxConnected((v) => !v)}>
                <TrendingUp className="size-4" aria-hidden />
                {upstoxConnected ? "Disconnect" : "Connect Upstox"}
              </Button>
              <Button variant="outline">Test connection</Button>
            </div>
          </div>
        </Card>

        {/* Cron jobs */}
        <Card>
          <CardHeader
            title="Scheduled jobs"
            subtitle="Automated tasks and their health"
            action={<Badge tone="info">{MOCK_CRON_JOBS.length} jobs</Badge>}
          />
          <ul className="divide-y divide-border/60">
            {MOCK_CRON_JOBS.map((job) => (
              <li key={job.id} className="flex items-start gap-3 px-5 py-4">
                <span
                  className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${
                    job.lastStatus === "success"
                      ? "bg-success/12 text-success"
                      : job.lastStatus === "failed"
                        ? "bg-danger/12 text-danger"
                        : "bg-surface-2 text-muted"
                  }`}
                >
                  {job.lastStatus === "success" ? (
                    <CheckCircle2 className="size-4" aria-hidden />
                  ) : job.lastStatus === "failed" ? (
                    <XCircle className="size-4" aria-hidden />
                  ) : (
                    <Clock className="size-4" aria-hidden />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{job.name}</p>
                    <Badge tone={CRON_TONE[job.lastStatus]}>{job.lastStatus}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{job.description}</p>
                  <p className="mt-1.5 text-[11px] text-muted">
                    {job.schedule} · last run {job.lastRunAt ? formatRelative(job.lastRunAt) : "never"}
                    {job.lastDurationMs != null && ` · ${job.lastDurationMs}ms`}
                  </p>
                </div>
                <Button variant="ghost" size="sm" aria-label={`Run ${job.name} now`}>
                  <RefreshCw className="size-3.5" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Password */}
      <Card className="max-w-xl">
        <CardHeader title="Change password" subtitle="Use your current password to set a new one" />
        <form onSubmit={onPasswordSubmit} className="space-y-4 p-5">
          <Field label="Current password">
            <Input type="password" required autoComplete="current-password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New password">
              <Input type="password" required autoComplete="new-password" value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} />
            </Field>
            <Field label="Confirm new password">
              <Input type="password" required autoComplete="new-password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} />
            </Field>
          </div>
          {pwMsg && (
            <p className={`rounded-lg px-3 py-2 text-xs font-medium ${pwMsg.ok ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
              {pwMsg.text}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit">
              <KeyRound className="size-4" aria-hidden /> Update password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
