"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthToken, getDashboardRoute, getStoredUser } from "@/lib/api";

export default function RoleGuard({
  allowedRoles = [],
  requireApprovedSeller = false,
  children,
}) {
  const router = useRouter();
  const [status, setStatus] = useState("checking"); // "checking" | "allowed" | "denied"

  const rolesKey = useMemo(
    () => (Array.isArray(allowedRoles) ? allowedRoles.join(",") : ""),
    [allowedRoles]
  );

  useEffect(() => {
    const roles = rolesKey ? rolesKey.split(",").filter(Boolean) : [];
    const token = getAuthToken();
    const user = getStoredUser();

    if (!token && !user) {
      setStatus("denied");
      router.replace("/login");
      return;
    }

    const effectiveRole = (user?.role || "user").toLowerCase();

    if (roles.length > 0 && !roles.includes(effectiveRole)) {
      setStatus("denied");
      router.replace(getDashboardRoute(user));
      return;
    }

    if (
      requireApprovedSeller &&
      effectiveRole === "seller" &&
      user?.sellerStatus !== "approved"
    ) {
      setStatus("denied");
      router.replace("/dashboard/user/become-seller");
      return;
    }

    setStatus("allowed");
  }, [rolesKey, requireApprovedSeller, router]);

  if (status !== "allowed") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-[#52605b]">
        Verifying session &amp; role permissions...
      </div>
    );
  }

  return children;
}