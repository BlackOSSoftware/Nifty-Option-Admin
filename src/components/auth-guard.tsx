"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { getStoredUser, isAdminUser } from "@/lib/auth";

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const user = getStoredUser();
    if (!user || !isAdminUser(user)) {
      router.replace("/login");
    }
  }, [router, pathname]);

  return <>{children}</>;
}
