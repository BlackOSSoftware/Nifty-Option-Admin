"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ADMIN_AUTH_KEY } from "@/components/admin-shell";

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const authed = localStorage.getItem(ADMIN_AUTH_KEY) === "1";
    if (!authed) router.replace("/login");
  }, [router, pathname]);

  return <>{children}</>;
}
