"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  Package,
  ShoppingBag,
  UserCog,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import {
  clearAuthSession,
  getDashboardRoute,
  getStoredUser,
} from "@/lib/api";

const AUTH_EVENT = "bechedaw-auth-changed";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef(null);

  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const syncUser = useCallback(() => {
    setUser(getStoredUser());
  }, []);

  useEffect(() => {
    syncUser();
    setIsDropdownOpen(false);
    setIsMenuOpen(false);
  }, [pathname, syncUser]);

  useEffect(() => {
    window.addEventListener("storage", syncUser);
    window.addEventListener(AUTH_EVENT, syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener(AUTH_EVENT, syncUser);
    };
  }, [syncUser]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setIsMenuOpen(false);
    router.push(
      trimmed ? `/listings?search=${encodeURIComponent(trimmed)}` : "/listings"
    );
  };

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setIsDropdownOpen(false);
    setIsMenuOpen(false);
    router.replace("/login");
    router.refresh();
  };

  const dashboardHref = getDashboardRoute(user);
  const normalizedRole = String(user?.role || "user").toLowerCase().trim();
  const isApprovedSeller =
    normalizedRole === "seller" && user?.sellerStatus === "approved";

  const roleLabel = normalizedRole.toUpperCase();
  const roleBadgeClass =
    normalizedRole === "admin"
      ? "bg-purple-100 text-purple-700"
      : normalizedRole === "seller"
      ? "bg-amber-100 text-amber-800"
      : "bg-[#0f766e]/10 text-[#0f766e]";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e5e2dc] bg-[#faf8f5]/95 backdrop-blur-md">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-5">
          <button
            type="button"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e5e2dc] bg-white text-[#14211d] lg:hidden"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f766e] text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="text-base font-bold tracking-tight text-[#14211d]">
                Bechedaw<span className="text-[#0f766e]">.com</span>
              </span>
              <p className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-[#52605b]">
                Trusted Pre-Owned
              </p>
            </div>
          </Link>

          <ul className="hidden lg:flex items-center gap-5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`text-sm font-medium transition-colors ${
                      active
                        ? "font-semibold text-[#0f766e]"
                        : "text-[#52605b] hover:text-[#14211d]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}

            {user && (
              <li>
                <Link
                  href={dashboardHref}
                  className={`text-sm font-medium transition-colors ${
                    pathname.startsWith("/dashboard")
                      ? "font-semibold text-[#0f766e]"
                      : "text-[#52605b] hover:text-[#14211d]"
                  }`}
                >
                  Dashboard
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="hidden md:block w-56 xl:w-64">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52605b]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pre-owned goods..."
                className="h-9 w-full rounded-full border border-[#e5e2dc] bg-white pl-9 pr-3 text-sm text-[#14211d] outline-none transition focus:border-[#0f766e]"
              />
            </div>
          </form>

          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full border border-[#e5e2dc] bg-white px-4 py-1.5 text-sm font-medium text-[#14211d] transition hover:border-[#0f766e]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#0f766e] px-4 py-1.5 text-sm font-medium text-white transition hover:bg-[#115e59]"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-[#e5e2dc] bg-white py-1 pl-2 pr-3 text-left transition hover:border-[#0f766e]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f766e]/15 text-xs font-bold text-[#0f766e]">
                  {(user.name || "U").slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate text-sm font-medium text-[#14211d]">
                  {user.name}
                </span>
                <ChevronDown className="h-4 w-4 text-[#52605b]" />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#e5e2dc] bg-white p-1.5 shadow-lg">
                  <div className="mb-1 border-b border-[#e5e2dc] px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#14211d]">
                      {user.name || "Account"}
                    </p>
                    {user.email && (
                      <p className="truncate text-xs text-[#52605b]">
                        {user.email}
                      </p>
                    )}
                    <span
                      className={`mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBadgeClass}`}
                    >
                      {roleLabel} Account
                    </span>
                  </div>

                  <Link
                    href={dashboardHref}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#14211d] hover:bg-[#faf8f5]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#0f766e]" />
                    Dashboard
                  </Link>

                  {isApprovedSeller && (
                    <Link
                      href="/dashboard/seller"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#14211d] hover:bg-[#faf8f5]"
                    >
                      <Package className="h-4 w-4 text-[#0f766e]" />
                      My Listings
                    </Link>
                  )}

                  <Link
                    href={
                      normalizedRole === "seller"
                        ? "/dashboard/seller/orders"
                        : "/dashboard/user/orders"
                    }
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#14211d] hover:bg-[#faf8f5]"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#0f766e]" />
                    {normalizedRole === "seller" ? "Seller Orders" : "My Orders"}
                  </Link>

                  <Link
                    href={
                      normalizedRole === "admin"
                        ? "/dashboard/admin"
                        : "/dashboard/user/profile"
                    }
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#14211d] hover:bg-[#faf8f5]"
                  >
                    <UserCog className="h-4 w-4 text-[#0f766e]" />
                    Profile Settings
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {isMenuOpen && (
        <div className="border-t border-[#e5e2dc] bg-[#faf8f5] px-4 py-4 lg:hidden space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52605b]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pre-owned goods..."
              className="h-10 w-full rounded-full border border-[#e5e2dc] bg-white pl-9 pr-3 text-sm text-[#14211d] outline-none focus:border-[#0f766e]"
            />
          </form>

          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-2 py-2 text-sm font-medium text-[#14211d] hover:bg-white"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {!user ? (
            <div className="flex gap-2 pt-2">
              <Link
                href="/login"
                className="flex-1 rounded-full border border-[#e5e2dc] bg-white py-2 text-center text-sm font-medium text-[#14211d]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="flex-1 rounded-full bg-[#0f766e] py-2 text-center text-sm font-medium text-white"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-1 border-t border-[#e5e2dc] pt-2">
              <div className="px-2 py-1">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBadgeClass}`}
                >
                  {roleLabel} Account
                </span>
              </div>
              <Link
                href={dashboardHref}
                className="rounded-lg px-2 py-2 text-sm font-semibold text-[#0f766e]"
              >
                Dashboard
              </Link>
              {isApprovedSeller && (
                <Link
                  href="/dashboard/seller"
                  className="rounded-lg px-2 py-2 text-sm font-medium text-[#14211d]"
                >
                  My Listings
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg px-2 py-2 text-left text-sm font-medium text-red-600"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default function AppNavbar() {
  return (
    <Suspense fallback={<div className="h-16 border-b border-[#e5e2dc] bg-[#faf8f5]/95" />}>
      <NavbarContent />
    </Suspense>
  );
}