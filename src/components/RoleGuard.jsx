"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthToken, getDashboardRoute, getStoredUser } from "@/lib/api";

const AUTH_EVENT = "bechedaw-auth-changed";

export default function RoleGuard({
  allowedRoles = [],
  requireApprovedSeller = false,
  children,
}) {
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  const [status, setStatus] = useState("checking"); 

  const rolesKey = useMemo(
    () =>
      Array.isArray(allowedRoles)
        ? allowedRoles
            .map((r) => String(r).toLowerCase().trim())
            .filter(Boolean)
            .join(",")
        : "",
    [allowedRoles]
  );

  useEffect(() => {
    let active = true;

    const verify = () => {
      if (typeof window === "undefined") return;

      const roles = rolesKey ? rolesKey.split(",").filter(Boolean) : [];
      const token = getAuthToken();
      const user = getStoredUser();

      if (!token && !user) {
        if (active) setStatus("denied");
        if (window.location.pathname !== "/login") {
          routerRef.current.replace("/login");
        }
        return;
      }

      const effectiveRole = String(user?.role || "user").toLowerCase().trim();

      if (roles.length > 0 && !roles.includes(effectiveRole)) {
        const target = getDashboardRoute(user) || "/";
        if (active) setStatus("denied");
        if (window.location.pathname !== target) {
          routerRef.current.replace(target);
        }
        return;
      }

      if (
        requireApprovedSeller &&
        effectiveRole === "seller" &&
        user?.sellerStatus !== "approved"
      ) {
        const target = "/dashboard/user/become-seller";
        if (active) setStatus("denied");
        if (window.location.pathname !== target) {
          routerRef.current.replace(target);
        }
        return;
      }

      if (active) {
        setStatus("allowed");
      }
    };

    verify();

    const safetyTimer = setTimeout(() => {
      if (!active) return;
      const user = getStoredUser();
      const token = getAuthToken();
      if (token || user) {
        setStatus("allowed");
      } else {
        setStatus("denied");
        if (window.location.pathname !== "/login") {
          routerRef.current.replace("/login");
        }
      }
    }, 1500);

    const onAuthChange = () => verify();
    window.addEventListener("storage", onAuthChange);
    window.addEventListener(AUTH_EVENT, onAuthChange);

    return () => {
      active = false;
      clearTimeout(safetyTimer);
      window.removeEventListener("storage", onAuthChange);
      window.removeEventListener(AUTH_EVENT, onAuthChange);
    };
  }, [rolesKey, requireApprovedSeller]);

  if (status !== "allowed") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-[#52605b]">
        Verifying session &amp; role permissions...
      </div>
    );
  }

  return children;
}