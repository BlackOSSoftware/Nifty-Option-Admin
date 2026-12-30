import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { clearSession, getAccessToken, setSession } from "./auth";

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isAdmin: boolean;
  createdAt: string;
};

export type LoginResponse = {
  user: ApiUser;
  accessToken: string;
  expiresIn: number;
};

export type MeResponse = { user: ApiUser };

export type UserStatus = "active" | "suspended" | "inactive";

export type AdminUser = {
  id: string;
  publicId: string | null;
  name: string;
  email: string;
  phone: string | null;
  status: UserStatus;
  isAdmin: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

export type UsersListResponse = {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<"all" | UserStatus, number>;
};

export type UserDetailResponse = {
  user: AdminUser;
  stats: { activeSessions: number; lastSessionAt: string | null };
};

export type UsersQuery = {
  q?: string;
  status?: "all" | UserStatus;
  page?: number;
  pageSize?: number;
};

export type PlanStatus = "active" | "inactive";

export type AdminPlan = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  durationDays: number;
  features: string[];
  status: PlanStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type PlansResponse = { plans: AdminPlan[] };

export type PlanInput = {
  title: string;
  description?: string | null;
  price: number;
  durationDays: number;
  features: string[];
  sortOrder?: number;
};

export type CouponStatus = "active" | "inactive";

export type AdminCoupon = {
  id: string;
  code: string;
  description: string | null;
  discountType: "percent" | "flat";
  discountValue: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  status: CouponStatus;
  plans: { id: string; title: string }[];
  createdAt: string;
  updatedAt: string;
};

export type CouponsResponse = { coupons: AdminCoupon[] };

export type DashboardData = {
  users: { total: number; active: number; suspended: number; inactive: number; newThisWeek: number };
  plans: { total: number; active: number };
  coupons: { total: number; active: number };
  signups: { label: string; count: number }[];
  recentUsers: AdminUser[];
};

export type UpstoxStatus = {
  connected: boolean;
  source: "analytics_token" | "oauth" | null;
  accountName: string | null;
  expiresAt: string | null;
  expired: boolean;
  oauthConfigured: boolean;
  demoData: boolean;
  canReconnect: boolean;
};

export type CouponInput = {
  code: string;
  description?: string | null;
  discountType: "percent" | "flat";
  discountValue: number;
  maxUses?: number;
  expiresAt: string;
  planIds?: string[];
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100"}/api`,
  credentials: "include",
  prepareHeaders: (headers) => {
    headers.set("x-requested-with", "nifty");
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status === 401) {
    const refresh = await rawBaseQuery({ url: "/auth/refresh", method: "POST" }, api, extraOptions);
    const data = refresh.data as LoginResponse | undefined;
    if (data?.accessToken) {
      setSession(data.accessToken, data.user);
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      clearSession();
      if (typeof window !== "undefined") window.location.href = "/login";
    }
  }
  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Users", "User", "Plans", "Coupons"],
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, { email: string; password: string; rememberMe?: boolean }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),
    me: build.query<MeResponse, void>({
      query: () => ({ url: "/auth/me" }),
    }),
    changePassword: build.mutation<void, { currentPassword: string; newPassword: string }>({
      query: (body) => ({ url: "/auth/change-password", method: "POST", body }),
    }),
    getUpstoxStatus: build.query<UpstoxStatus, void>({
      query: () => ({ url: "/upstox/status" }),
    }),
    connectUpstox: build.mutation<{ url: string }, void>({
      query: () => ({ url: "/upstox/connect", method: "POST" }),
    }),
    disconnectUpstox: build.mutation<void, void>({
      query: () => ({ url: "/upstox/connection", method: "DELETE" }),
    }),

    getDashboard: build.query<{ dashboard: DashboardData }, void>({
      query: () => ({ url: "/admin/dashboard" }),
    }),
    getUsers: build.query<UsersListResponse, UsersQuery>({
      query: (params) => ({ url: "/admin/users", params }),
      providesTags: ["Users"],
    }),
    getUser: build.query<UserDetailResponse, string>({
      query: (id) => ({ url: `/admin/users/${id}` }),
      providesTags: (_r, _e, id) => [{ type: "User", id }],
    }),
    createUser: build.mutation<{ user: AdminUser }, { name: string; email: string; password: string; phone?: string }>({
      query: (body) => ({ url: "/admin/users", method: "POST", body }),
      invalidatesTags: ["Users"],
    }),
    updateUser: build.mutation<{ user: AdminUser }, { id: string; name?: string; email?: string; phone?: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/users/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Users", { type: "User", id: "" }],
    }),
    setUserStatus: build.mutation<{ user: AdminUser }, { id: string; status: UserStatus }>({
      query: ({ id, ...body }) => ({ url: `/admin/users/${id}/status`, method: "POST", body }),
      invalidatesTags: ["Users", { type: "User", id: "" }],
    }),
    deleteUser: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["Users"],
    }),

    getPlans: build.query<PlansResponse, void>({
      query: () => ({ url: "/admin/plans" }),
      providesTags: ["Plans"],
    }),
    createPlan: build.mutation<{ plan: AdminPlan }, PlanInput>({
      query: (body) => ({ url: "/admin/plans", method: "POST", body }),
      invalidatesTags: ["Plans"],
    }),
    updatePlan: build.mutation<{ plan: AdminPlan }, { id: string } & Partial<PlanInput>>({
      query: ({ id, ...body }) => ({ url: `/admin/plans/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Plans"],
    }),
    setPlanStatus: build.mutation<{ plan: AdminPlan }, { id: string; status: PlanStatus }>({
      query: ({ id, ...body }) => ({ url: `/admin/plans/${id}/status`, method: "POST", body }),
      invalidatesTags: ["Plans"],
    }),
    deletePlan: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/plans/${id}`, method: "DELETE" }),
      invalidatesTags: ["Plans"],
    }),

    getCoupons: build.query<CouponsResponse, void>({
      query: () => ({ url: "/admin/coupons" }),
      providesTags: ["Coupons"],
    }),
    createCoupon: build.mutation<{ coupon: AdminCoupon }, CouponInput>({
      query: (body) => ({ url: "/admin/coupons", method: "POST", body }),
      invalidatesTags: ["Coupons"],
    }),
    updateCoupon: build.mutation<{ coupon: AdminCoupon }, { id: string } & Partial<CouponInput>>({
      query: ({ id, ...body }) => ({ url: `/admin/coupons/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Coupons"],
    }),
    setCouponStatus: build.mutation<{ coupon: AdminCoupon }, { id: string; status: CouponStatus }>({
      query: ({ id, ...body }) => ({ url: `/admin/coupons/${id}/status`, method: "POST", body }),
      invalidatesTags: ["Coupons"],
    }),
    deleteCoupon: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/coupons/${id}`, method: "DELETE" }),
      invalidatesTags: ["Coupons"],
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
  useGetDashboardQuery,
  useGetUsersQuery,
  useGetUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useSetUserStatusMutation,
  useDeleteUserMutation,
  useGetPlansQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useSetPlanStatusMutation,
  useDeletePlanMutation,
  useGetCouponsQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useSetCouponStatusMutation,
  useDeleteCouponMutation,
  useChangePasswordMutation,
  useGetUpstoxStatusQuery,
  useConnectUpstoxMutation,
  useDisconnectUpstoxMutation,
} = api;
