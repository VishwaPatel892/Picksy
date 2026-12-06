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
    <nav className="bg-[#000000]/95 backdrop-blur-md border-b border-[#292929] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-3">
          {/* Logo & Branding */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#FFFFFF] hover:opacity-90 transition shrink-0 group"
          >
            <div className="bg-[#111111] p-2 rounded-xl text-[#B7F000] border border-[#292929] group-hover:border-[#B7F000]/60 transition">
              <ShoppingBag size={20} />
            </div>
            <div className="flex items-center">
              <span className="text-lg sm:text-xl font-bold tracking-tight text-[#FFFFFF]">
                Pick<span className="text-[#B7F000]">sy</span>
              </span>
              <span className="hidden xl:inline-block text-[10px] bg-[#111111] text-[#A3A3A3] px-2.5 py-0.5 rounded-full font-medium ml-2.5 border border-[#292929]">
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
                      ? "text-[#B7F000] bg-[#111111] border border-[#292929] font-semibold"
                      : "text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#111111]"
                  }`}
                >
                  <Icon
                    size={14}
                    className={`shrink-0 ${isActive ? "text-[#B7F000]" : "text-[#737373]"}`}
                  />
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
                      ? "text-[#B7F000] bg-[#111111] border border-[#292929] font-semibold"
                      : "text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#111111]"
                  }`}
                >
                  <Package size={14} className="shrink-0" />
                  <span>My Listings</span>
                </Link>

                <Link
                  href="/notifications"
                  className="relative p-2 text-[#A3A3A3] hover:text-[#B7F000] rounded-xl hover:bg-[#111111] transition border border-transparent hover:border-[#292929] shrink-0"
                  title="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 bg-[#B7F000] text-[#000000] text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>

                <Link
                  href="/profile"
                  className="flex items-center gap-2 text-xs text-[#FFFFFF] bg-[#111111] border border-[#292929] px-2.5 py-1.5 rounded-xl hover:border-[#B7F000]/60 transition shrink-0 max-w-[140px]"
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
                    <User size={14} className="text-[#B7F000] shrink-0" />
                  )}
                  <span className="truncate font-medium">{authUser.name}</span>
                </Link>

                <Link
                  href="/sell"
                  className="inline-flex items-center gap-1.5 bg-[#B7F000] text-[#000000] text-xs xl:text-sm font-semibold px-3.5 py-2 rounded-xl hover:bg-[#A2D900] transition shrink-0"
                >
                  <PlusCircle size={15} />
                  <span>Sell</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 text-[#A3A3A3] hover:text-[#EF4444] rounded-xl hover:bg-[#1A1A1A] transition border border-transparent hover:border-[#292929] shrink-0 cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-medium text-[#FFFFFF] hover:text-[#B7F000] bg-[#111111] border border-[#292929] hover:border-[#B7F000]/60 px-3.5 py-2 rounded-xl transition shrink-0"
                >
                  <LogIn size={14} />
                  <span>Login</span>
                </Link>

                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 bg-[#B7F000] text-[#000000] text-xs xl:text-sm font-semibold px-3.5 py-2 rounded-xl hover:bg-[#A2D900] transition shrink-0"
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
                  className="inline-flex items-center gap-1 bg-[#B7F000] text-[#000000] text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#A2D900] transition"
                >
                  <PlusCircle size={14} />
                  <span>Sell</span>
                </Link>

                <Link
                  href="/notifications"
                  className="relative p-2 text-[#A3A3A3] hover:text-[#B7F000] rounded-lg"
                  title="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 bg-[#B7F000] text-[#000000] text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 bg-[#B7F000] text-[#000000] text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#A2D900] transition"
              >
                <LogIn size={14} />
                <span>Login</span>
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#A3A3A3] hover:text-[#FFFFFF] rounded-lg border border-[#292929] bg-[#111111]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#292929] bg-[#0A0A0A] px-4 pt-3 pb-6 space-y-1.5">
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
                    ? "bg-[#111111] text-[#B7F000] font-semibold border border-[#292929]"
                    : "text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#111111]"
                }`}
              >
                <Icon size={18} className="text-[#B7F000]" />
                <span>{link.mobileLabel}</span>
              </Link>
            );
          })}

          {authUser ? (
            <>
              <Link
                href="/my-listings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#111111] transition"
              >
                <Package size={18} className="text-[#B7F000]" />
                <span>My Listings</span>
              </Link>

              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#111111] transition"
              >
                <User size={18} className="text-[#B7F000]" />
                <span>Profile ({authUser.name})</span>
              </Link>

              <Link
                href="/notifications"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A3A3A3] hover:bg-[#111111] transition"
              >
                <span className="flex items-center gap-3">
                  <Bell size={18} className="text-[#B7F000]" />
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="bg-[#B7F000] text-[#000000] text-xs px-2 py-0.5 rounded-full font-bold">
                    {unreadCount} new
                  </span>
                )}
              </Link>

              <div className="pt-3 space-y-2">
                <Link
                  href="/sell"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full bg-[#B7F000] text-[#000000] text-sm font-semibold py-3 rounded-xl hover:bg-[#A2D900] transition"
                >
                  <PlusCircle size={17} />
                  <span>Sell Product</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full bg-[#111111] border border-[#292929] text-[#EF4444] text-sm font-semibold py-2.5 rounded-xl hover:bg-[#1A1A1A] transition cursor-pointer"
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
                className="flex items-center justify-center gap-2 bg-[#111111] border border-[#292929] text-[#FFFFFF] text-sm font-semibold py-2.5 rounded-xl"
              >
                <LogIn size={16} />
                <span>Login</span>
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 bg-[#B7F000] text-[#000000] text-sm font-semibold py-2.5 rounded-xl"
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
