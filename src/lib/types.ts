export type UserStatus = "active" | "suspended" | "inactive";
export type PaymentStatus = "success" | "pending" | "failed" | "refunded";
export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet";
export type CouponType = "percent" | "flat";

export type Plan = {
  id: string;
  title: string;
  description: string;
  points: string[];
  price: number;
  durationDays: number;
  status: "active" | "inactive";
  createdAt: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  planId: string | null;
  planExpiresAt: string | null;
  status: UserStatus;
  joinedAt: string;
  lastActiveAt: string;
};

export type Payment = {
  id: string;
  txnId: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: string;
  planTitle: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  couponCode: string | null;
  createdAt: string;
};

export type Coupon = {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  status: "active" | "inactive";
  createdAt: string;
};

export type CronJob = {
  id: string;
  name: string;
  schedule: string;
  description: string;
  lastRunAt: string | null;
  lastStatus: "success" | "failed" | "running" | "idle";
  lastDurationMs: number | null;
  nextRunAt: string | null;
};
