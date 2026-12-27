"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthToken, getDashboardRoute, getStoredUser } from "@/lib/api";

export default function RoleGuard({ allowedRoles = [], requireApprovedSeller = false, children }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    const user = getStoredUser();

    if (!user && !token) {
      router.replace("/login");
      return;
    }

    if (allowedRoles.length > 0 && user?.role && !allowedRoles.includes(user.role)) {
      router.replace(getDashboardRoute(user));
      return;
    }

    if (requireApprovedSeller && user?.role === "seller" && user?.sellerStatus !== "approved") {
      router.replace("/dashboard/user/become-seller");
      return;
    }

    setAuthorized(true);
  }, [allowedRoles, requireApprovedSeller, router]);

  if (!authorized) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-[#52605b]">
        Verifying session &amp; role permissions...
      </div>
    );
  }

  return children;
}