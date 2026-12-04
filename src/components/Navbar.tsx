"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Heart,
  MessageSquare,
  LayoutDashboard,
  Bell,
  Menu,
  X,
  PlusCircle,
  User,
  Compass,
  Home,
  LogIn,
  UserPlus,
  LogOut,
  Package,
} from "lucide-react";

interface AuthUser {
  userId: string;
  name: string;
  email: string;
  profileImage?: string;
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const loadSessionAndNotifications = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      if (meRes.ok) {
        const meData = await meRes.json();
        const user: AuthUser | null = meData.user || null;
        setAuthUser(user);

        if (user?.name && typeof window !== "undefined") {
          localStorage.setItem("Picksy-seller-name", user.name);
          localStorage.setItem("picksy-seller-name", user.name);
        }

        if (user?.name) {
          const notifRes = await fetch(
            `/api/notifications?recipient=${encodeURIComponent(user.name)}`,
            { cache: "no-store" }
          );
          if (notifRes.ok) {
            const notifData = await notifRes.json();
            if (Array.isArray(notifData)) {
              setUnreadCount(
                notifData.filter((item: { isRead: boolean }) => !item.isRead)
                  .length
              );
            }
          }
        }
      } else {
        setAuthUser(null);
        setUnreadCount(0);
      }
    } catch {
      // Silently handle errors so the navbar never breaks
    }
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void loadSessionAndNotifications();
    }, 0);
    const interval = setInterval(() => {
      void loadSessionAndNotifications();
    }, 30000);

    const handleAuthChange = () => {
      void loadSessionAndNotifications();
    };
    window.addEventListener("picksy-auth-changed", handleAuthChange);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("picksy-auth-changed", handleAuthChange);
    };
  }, [loadSessionAndNotifications]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setAuthUser(null);
      setUnreadCount(0);
      setMobileMenuOpen(false);
      if (typeof window !== "undefined") {
        localStorage.removeItem("Picksy-seller-name");
        localStorage.removeItem("picksy-seller-name");
        window.dispatchEvent(new Event("picksy-auth-changed"));
      }
      router.push("/");
      router.refresh();
    } catch {
      // Ignore network errors
    }
  }

  const publicNavLinks = [
    { href: "/", label: "Home", mobileLabel: "Home", icon: Home },
    {
      href: "/products",
      label: "Explore",
      mobileLabel: "Explore Products",
      icon: Compass,
    },
    {
      href: "/favorites",
      label: "Favorites",
      mobileLabel: "Favorites",
      icon: Heart,
    },
  ];

  const protectedNavLinks = [
    {
      href: "/enquiries",
      label: "Enquiries",
      mobileLabel: "My Enquiries",
      icon: MessageSquare,
    },
    {
      href: "/dashboard",
      label: "Dashboard",
      mobileLabel: "Dashboard",
      icon: LayoutDashboard,
    },
  ];

  const navLinks = authUser
    ? [...publicNavLinks, ...protectedNavLinks]
    : [];

  return (
    <nav className="bg-[#090711]/95 backdrop-blur-md border-b border-[#302641] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-3">
          {/* Logo & Branding */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#F8FAFC] hover:opacity-90 transition shrink-0 group"
          >
            <div className="bg-[#1E1930] p-2 rounded-xl text-[#A855F7] border border-[#302641] group-hover:border-[#A855F7]/50 transition shadow-[0_0_15px_-3px_rgba(168,85,247,0.3)]">
              <ShoppingBag size={20} />
            </div>
            <div className="flex items-center">
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC]">
                Pick
                <span className="text-[#A855F7] drop-shadow-[0_0_12px_rgba(168,85,247,0.5)]">
                  sy
                </span>
              </span>
              <span className="hidden xl:inline-block text-[10px] bg-[#1E1930] text-[#C084FC] px-2 py-0.5 rounded-full font-medium ml-2 border border-[#302641]">
                Student Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs xl:text-sm font-medium transition flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg shrink-0 ${
                    isActive
                      ? "text-[#A855F7] bg-[#171326] border border-[#302641] font-semibold shadow-[0_0_12px_-3px_rgba(168,85,247,0.25)]"
                      : "text-[#A1A1AA] hover:text-[#F8FAFC] hover:bg-[#100D1B]"
                  }`}
                >
                  <Icon size={14} className="shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            {authUser ? (
              <>
                <Link
                  href="/my-listings"
                  className={`text-xs xl:text-sm font-medium transition flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg shrink-0 ${
                    pathname === "/my-listings"
                      ? "text-[#A855F7] bg-[#171326] border border-[#302641] font-semibold"
                      : "text-[#A1A1AA] hover:text-[#F8FAFC] hover:bg-[#100D1B]"
                  }`}
                >
                  <Package size={14} className="shrink-0" />
                  <span>My Listings</span>
                </Link>

                <Link
                  href="/notifications"
                  className="relative p-2 text-[#A1A1AA] hover:text-[#A855F7] rounded-xl hover:bg-[#171326] transition border border-transparent hover:border-[#302641] shrink-0"
                  title="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 bg-[#EF4444] text-[#F8FAFC] text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center shadow-[0_0_8px_rgba(239,68,68,0.7)]">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>

                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-xs text-[#D8B4FE] bg-[#171326] border border-[#302641] px-2.5 py-1.5 rounded-xl hover:border-[#A855F7]/50 transition shrink-0 max-w-[140px]"
                  title="My Profile"
                >
                  {authUser.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={authUser.profileImage}
                      alt={authUser.name}
                      className="w-5 h-5 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <User size={14} className="text-[#A855F7] shrink-0" />
                  )}
                  <span className="truncate font-medium">{authUser.name}</span>
                </Link>

                <Link
                  href="/sell"
                  className="inline-flex items-center gap-1.5 bg-[#A855F7] text-[#F8FAFC] text-xs xl:text-sm font-semibold px-3 py-2 rounded-xl hover:bg-[#9333EA] transition shadow-[0_0_18px_-3px_rgba(168,85,247,0.45)] shrink-0"
                >
                  <PlusCircle size={15} />
                  <span>Sell</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 text-[#A1A1AA] hover:text-[#FCA5A5] rounded-xl hover:bg-[#EF4444]/10 transition border border-transparent hover:border-[#EF4444]/30 shrink-0 cursor-pointer"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-medium text-[#D8B4FE] hover:text-[#F8FAFC] bg-[#171326] border border-[#302641] hover:border-[#A855F7]/50 px-3 py-1.5 rounded-xl transition shrink-0"
                >
                  <LogIn size={14} />
                  <span>Login</span>
                </Link>

                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 bg-[#A855F7] text-[#F8FAFC] text-xs xl:text-sm font-semibold px-3.5 py-2 rounded-xl hover:bg-[#9333EA] transition shadow-[0_0_18px_-3px_rgba(168,85,247,0.45)] shrink-0"
                >
                  <UserPlus size={14} />
                  <span>Sign Up</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile / Tablet Header Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            {authUser ? (
              <>
                <Link
                  href="/sell"
                  className="inline-flex items-center gap-1 bg-[#A855F7] text-[#F8FAFC] text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#9333EA] transition"
                >
                  <PlusCircle size={14} />
                  <span>Sell</span>
                </Link>

                <Link
                  href="/notifications"
                  className="relative p-2 text-[#A1A1AA] hover:text-[#A855F7] rounded-lg"
                  title="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 bg-[#EF4444] text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 bg-[#A855F7] text-[#F8FAFC] text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#9333EA] transition"
              >
                <LogIn size={14} />
                <span>Login</span>
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#A1A1AA] hover:text-[#F8FAFC] rounded-lg border border-[#302641] bg-[#171326]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#302641] bg-[#100D1B] px-4 pt-3 pb-6 space-y-1.5 shadow-xl">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-[#171326] text-[#A855F7] font-semibold border border-[#302641]"
                    : "text-[#A1A1AA] hover:text-[#F8FAFC] hover:bg-[#171326]"
                }`}
              >
                <Icon size={18} className="text-[#A855F7]" />
                <span>{link.mobileLabel}</span>
              </Link>
            );
          })}

          {authUser ? (
            <>
              <Link
                href="/my-listings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A1A1AA] hover:text-[#F8FAFC] hover:bg-[#171326] transition"
              >
                <Package size={18} className="text-[#A855F7]" />
                <span>My Listings</span>
              </Link>

              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A1A1AA] hover:text-[#F8FAFC] hover:bg-[#171326] transition"
              >
                <User size={18} className="text-[#A855F7]" />
                <span>Profile ({authUser.name})</span>
              </Link>

              <Link
                href="/notifications"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A1A1AA] hover:bg-[#171326] transition"
              >
                <span className="flex items-center gap-3">
                  <Bell size={18} className="text-[#A855F7]" />
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="bg-[#EF4444] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                    {unreadCount} new
                  </span>
                )}
              </Link>

              <div className="pt-3 space-y-2">
                <Link
                  href="/sell"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full bg-[#A855F7] text-white text-sm font-semibold py-3 rounded-xl hover:bg-[#9333EA] transition"
                >
                  <PlusCircle size={17} />
                  <span>Sell Product</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#FCA5A5] text-sm font-semibold py-2.5 rounded-xl hover:bg-[#EF4444]/25 transition cursor-pointer"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="pt-3 grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 bg-[#171326] border border-[#302641] text-[#F8FAFC] text-sm font-semibold py-2.5 rounded-xl"
              >
                <LogIn size={16} />
                <span>Login</span>
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 bg-[#A855F7] text-white text-sm font-semibold py-2.5 rounded-xl"
              >
                <UserPlus size={16} />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
