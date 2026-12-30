import type { AdminUser, Coupon, CronJob, Payment, Plan } from "./types";

/* ------------------------------------------------------------------ */
/* Deterministic-ish mock data. Replace with API calls later.          */
/* ------------------------------------------------------------------ */

const now = Date.now();
const daysAgo = (d: number, h = 0) => new Date(now - d * 86400000 - h * 3600000).toISOString();
const daysAhead = (d: number) => new Date(now + d * 86400000).toISOString();

export const MOCK_PLANS: Plan[] = [
  {
    id: "plan-starter",
    title: "Starter",
    description: "Perfect for beginners exploring options analysis.",
    points: ["NIFTY option chain OI", "Basic futures buildup", "Daily market brief", "Email support"],
    price: 499,
    durationDays: 30,
    status: "active",
    createdAt: daysAgo(120),
  },
  {
    id: "plan-pro",
    title: "Pro",
    description: "For serious traders who want full analytics.",
    points: [
      "Everything in Starter",
      "Greeks & IV analysis",
      "Highest OI strikes",
      "PCR & max pain",
      "Signal alerts",
      "Priority support",
    ],
    price: 1499,
    durationDays: 90,
    status: "active",
    createdAt: daysAgo(120),
  },
  {
    id: "plan-elite",
    title: "Elite",
    description: "Institutional-grade toolkit for full-time traders.",
    points: [
      "Everything in Pro",
      "Custom watchlists",
      "Historical backtesting",
      "API access",
      "1-on-1 onboarding",
      "Dedicated manager",
    ],
    price: 3999,
    durationDays: 365,
    status: "active",
    createdAt: daysAgo(90),
  },
  {
    id: "plan-trial",
    title: "Free Trial",
    description: "7-day free trial to explore the platform.",
    points: ["NIFTY option chain OI", "Basic futures buildup", "Limited signals"],
    price: 0,
    durationDays: 7,
    status: "inactive",
    createdAt: daysAgo(60),
  },
];

const FIRST = ["Aarav", "Diya", "Rohan", "Priya", "Arjun", "Sneha", "Karan", "Ananya", "Vikram", "Isha", "Aditya", "Meera", "Nikhil", "Pooja", "Rahul", "Kavya", "Siddharth", "Neha", "Varun", "Tanvi"];
const LAST = ["Sharma", "Verma", "Iyer", "Patel", "Khan", "Das", "Reddy", "Nair", "Gupta", "Singh", "Mehta", "Joshi", "Kulkarni", "Chopra", "Malhotra", "Bose", "Agarwal", "Rao", "Pillai", "Saxena"];

function makeUsers(): AdminUser[] {
  const users: AdminUser[] = [];
  const statuses: AdminUser["status"][] = ["active", "active", "active", "active", "active", "suspended", "inactive", "active", "active", "suspended"];
  for (let i = 0; i < 42; i++) {
    const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 7 + 3) % LAST.length]}`;
    const planRoll = i % 5;
    const planId = planRoll === 0 ? "plan-elite" : planRoll === 1 || planRoll === 2 ? "plan-pro" : planRoll === 3 ? "plan-starter" : null;
    const joinedDays = 10 + ((i * 13) % 300);
    users.push({
      id: `usr-${String(i + 1).padStart(3, "0")}`,
      name,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
      phone: `98${String(10000000 + ((i * 7919) % 89999999))}`,
      planId,
      planExpiresAt: planId ? daysAhead((i % 60) - 10) : null,
      status: statuses[i % statuses.length],
      joinedAt: daysAgo(joinedDays),
      lastActiveAt: daysAgo(i % 7, i % 20),
    });
  }
  return users;
}

export const MOCK_USERS: AdminUser[] = makeUsers();

const METHODS: Payment["method"][] = ["upi", "card", "netbanking", "wallet"];
const STATUSES: Payment["status"][] = ["success", "success", "success", "success", "success", "pending", "failed", "refunded"];

export const MOCK_PAYMENTS: Payment[] = Array.from({ length: 96 }, (_, i) => {
  const user = MOCK_USERS[i % MOCK_USERS.length];
  const plan = MOCK_PLANS[i % 3];
  const status = STATUSES[i % STATUSES.length];
  const daysBack = (i * 7) % 180;
  return {
    id: `pay-${String(i + 1).padStart(4, "0")}`,
    txnId: `TXN${String(20260000 + i * 137)}`,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    planId: plan.id,
    planTitle: plan.title,
    amount: plan.price,
    method: METHODS[i % METHODS.length],
    status,
    couponCode: i % 9 === 0 ? "DIWALI20" : null,
    createdAt: daysAgo(daysBack, i % 24),
  };
}).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

export const MOCK_COUPONS: Coupon[] = [
  { id: "cpn-1", code: "DIWALI20", type: "percent", value: 20, maxUses: 100, usedCount: 34, expiresAt: daysAhead(45), status: "active", createdAt: daysAgo(30) },
  { id: "cpn-2", code: "WELCOME50", type: "flat", value: 50, maxUses: 200, usedCount: 87, expiresAt: daysAhead(90), status: "active", createdAt: daysAgo(60) },
  { id: "cpn-3", code: "PRO15", type: "percent", value: 15, maxUses: 50, usedCount: 50, expiresAt: daysAgo(5), status: "inactive", createdAt: daysAgo(75) },
  { id: "cpn-4", code: "NEWYEAR30", type: "percent", value: 30, maxUses: 25, usedCount: 3, expiresAt: daysAhead(12), status: "active", createdAt: daysAgo(3) },
];

export const MOCK_CRON_JOBS: CronJob[] = [
  {
    id: "cron-market-open",
    name: "Market open snapshot",
    schedule: "Mon–Fri · 9:15 AM IST",
    description: "Captures opening option chain OI and futures buildup for NIFTY.",
    lastRunAt: daysAgo(0, 3),
    lastStatus: "success",
    lastDurationMs: 1840,
    nextRunAt: daysAhead(1),
  },
  {
    id: "cron-eod",
    name: "End-of-day report",
    schedule: "Mon–Fri · 3:45 PM IST",
    description: "Generates EOD summary, highest OI strikes and signal recap.",
    lastRunAt: daysAgo(0, 8),
    lastStatus: "success",
    lastDurationMs: 4210,
    nextRunAt: daysAhead(1),
  },
  {
    id: "cron-token-refresh",
    name: "Upstox token refresh",
    schedule: "Daily · 8:00 AM IST",
    description: "Refreshes broker OAuth token before market hours.",
    lastRunAt: daysAgo(0, 5),
    lastStatus: "failed",
    lastDurationMs: 920,
    nextRunAt: daysAhead(1),
  },
  {
    id: "cron-plan-expiry",
    name: "Plan expiry sweep",
    schedule: "Daily · 12:00 AM IST",
    description: "Marks expired user plans and downgrades access.",
    lastRunAt: daysAgo(0, 16),
    lastStatus: "success",
    lastDurationMs: 310,
    nextRunAt: daysAhead(1),
  },
];

/* Monthly revenue for the last 8 months (for dashboard chart) */
export const MONTHLY_REVENUE = (() => {
  const months: { label: string; revenue: number; payments: number }[] = [];
  const names = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now - i * 30 * 86400000);
    const seasonal = 1 + Math.sin((7 - i) * 1.1) * 0.25;
    const revenue = Math.round((42000 + (7 - i) * 6800) * seasonal);
    months.push({ label: names[7 - i], revenue, payments: Math.round(revenue / 1150) });
  }
  return months;
})();

export function getUserById(id: string) {
  return MOCK_USERS.find((u) => u.id === id);
}

export function getPlanById(id: string | null) {
  if (!id) return null;
  return MOCK_PLANS.find((p) => p.id === id) ?? null;
}

export function userPayments(userId: string) {
  return MOCK_PAYMENTS.filter((p) => p.userId === userId);
}
