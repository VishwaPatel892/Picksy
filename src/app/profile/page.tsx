"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { IProduct } from "@/types/product";
import {
  User,
  Mail,
  Calendar,
  Pencil,
  LogOut,
  Upload,
  CheckCircle2,
  AlertCircle,
  Package,
  PlusCircle,
  ExternalLink,
  Loader2,
  X,
  Check,
} from "lucide-react";

interface UserProfile {
  userId: string;
  name: string;
  email: string;
  profileImage?: string;
  createdAt?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [listings, setListings] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editImage, setEditImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.status === 401) {
          router.replace("/login?callbackUrl=/profile");
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.user) {
          throw new Error(data.message || "Unable to load profile.");
        }

        if (isMounted) {
          setUser(data.user);
          setEditName(data.user.name);
          setEditImage(data.user.profileImage || "");
        }

        // Fetch user's listings
        const prodRes = await fetch(
          `/api/products?seller=${encodeURIComponent(
            data.user.name
          )}&includeInactive=true`
        );
        if (prodRes.ok) {
          const prodData = await prodRes.json();
          if (isMounted && Array.isArray(prodData)) {
            setListings(prodData);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load profile."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [router]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setEditImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!editName.trim() || editName.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          profileImage: editImage,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      setUser(data.user);
      setIsEditing(false);
      setSuccess("Profile updated successfully.");

      if (typeof window !== "undefined") {
        localStorage.setItem("Picksy-seller-name", data.user.name);
        localStorage.setItem("picksy-seller-name", data.user.name);
        window.dispatchEvent(new Event("picksy-auth-changed"));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      if (typeof window !== "undefined") {
        localStorage.removeItem("Picksy-seller-name");
        localStorage.removeItem("picksy-seller-name");
        window.dispatchEvent(new Event("picksy-auth-changed"));
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Failed to log out. Please try again.");
      setLoggingOut(false);
    }
  }

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Member";

  return (
    <div className="min-h-screen flex flex-col bg-[#090711] text-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="bg-[#171326] border border-[#302641] rounded-2xl p-10 text-center text-[#A1A1AA]">
            <Loader2 className="w-7 h-7 animate-spin mx-auto mb-3 text-[#A855F7]" />
            Loading your profile...
          </div>
        ) : !user ? (
          <div className="bg-[#171326] border border-[#302641] rounded-2xl p-10 text-center">
            <p className="text-[#FCA5A5] mb-4">
              {error || "Unable to load profile."}
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-[#A855F7] text-white px-5 py-2.5 rounded-xl font-semibold"
            >
              Go to Login
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {error && (
              <div className="flex items-start gap-2.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#FCA5A5] text-sm px-4 py-3 rounded-xl">
                <AlertCircle
                  size={18}
                  className="shrink-0 mt-0.5 text-[#EF4444]"
                />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2.5 bg-[#22C55E]/10 border border-[#22C55E]/40 text-[#86EFAC] text-sm px-4 py-3 rounded-xl">
                <CheckCircle2
                  size={18}
                  className="shrink-0 mt-0.5 text-[#22C55E]"
                />
                <span>{success}</span>
              </div>
            )}

            {/* Profile Card */}
            <section className="bg-[#171326] border border-[#302641] rounded-2xl p-6 sm:p-8 shadow-[0_0_30px_-15px_rgba(168,85,247,0.25)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="relative w-20 h-20 rounded-2xl bg-[#1E1930] border border-[#302641] flex items-center justify-center overflow-hidden shrink-0">
                    {(isEditing ? editImage : user.profileImage) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={isEditing ? editImage : user.profileImage}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={34} className="text-[#A855F7]" />
                    )}
                  </div>

                  <div>
                    <h1 className="text-2xl font-bold text-[#F8FAFC]">
                      {user.name}
                    </h1>
                    <p className="flex items-center gap-2 text-sm text-[#A1A1AA] mt-1">
                      <Mail size={14} className="text-[#A855F7]" />
                      <span>{user.email}</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-[#71717A] mt-1">
                      <Calendar size={13} />
                      <span>Member since {formattedDate}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditName(user.name);
                        setEditImage(user.profileImage || "");
                        setIsEditing(true);
                        setError("");
                        setSuccess("");
                      }}
                      className="inline-flex items-center gap-2 bg-[#1E1930] hover:bg-[#28213E] border border-[#302641] hover:border-[#A855F7]/50 text-[#F8FAFC] text-sm font-medium px-4 py-2.5 rounded-xl transition cursor-pointer"
                    >
                      <Pencil size={15} className="text-[#A855F7]" />
                      <span>Edit Profile</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex items-center gap-2 bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444]/40 text-[#FCA5A5] text-sm font-medium px-4 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-60"
                  >
                    <LogOut size={15} />
                    <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                  </button>
                </div>
              </div>

              {/* Edit Profile Form */}
              {isEditing && (
                <form
                  onSubmit={handleSaveProfile}
                  className="mt-6 pt-6 border-t border-[#302641] space-y-4 max-w-xl"
                >
                  <div>
                    <label
                      htmlFor="profile-name"
                      className="block text-sm font-medium text-[#D8B4FE] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-[#100D1B] border border-[#302641] focus:border-[#A855F7] focus:outline-none rounded-xl px-4 py-2.5 text-sm text-[#F8FAFC]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#D8B4FE] mb-1.5">
                      Profile Picture
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="inline-flex items-center gap-2 bg-[#100D1B] border border-[#302641] hover:border-[#A855F7]/60 text-sm text-[#D8B4FE] px-4 py-2 rounded-xl transition cursor-pointer"
                      >
                        <Upload size={15} />
                        <span>
                          {uploading ? "Uploading..." : "Upload New Photo"}
                        </span>
                      </button>

                      {editImage && (
                        <button
                          type="button"
                          onClick={() => setEditImage("")}
                          className="text-xs text-[#FCA5A5] hover:underline cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={saving || uploading}
                      className="inline-flex items-center gap-2 bg-[#A855F7] hover:bg-[#9333EA] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-60"
                    >
                      <Check size={16} />
                      <span>{saving ? "Saving..." : "Save Changes"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="inline-flex items-center gap-2 bg-[#100D1B] border border-[#302641] text-[#A1A1AA] hover:text-[#F8FAFC] text-sm font-medium px-4 py-2.5 rounded-xl transition cursor-pointer"
                    >
                      <X size={16} />
                      <span>Cancel</span>
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* My Listings Section */}
            <section className="bg-[#171326] border border-[#302641] rounded-2xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-[#F8FAFC] flex items-center gap-2">
                    <Package size={20} className="text-[#A855F7]" />
                    <span>My Listings ({listings.length})</span>
                  </h2>
                  <p className="text-sm text-[#A1A1AA] mt-0.5">
                    Manage your items or post something new on Picksy.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href="/my-listings"
                    className="text-sm font-medium text-[#C084FC] hover:text-[#A855F7] transition"
                  >
                    Manage All
                  </Link>
                  <Link
                    href="/sell"
                    className="inline-flex items-center gap-1.5 bg-[#A855F7] hover:bg-[#9333EA] text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
                  >
                    <PlusCircle size={15} />
                    <span>Sell Product</span>
                  </Link>
                </div>
              </div>

              {listings.length === 0 ? (
                <div className="text-center py-10 bg-[#100D1B] border border-dashed border-[#302641] rounded-xl">
                  <p className="text-[#A1A1AA] text-sm mb-3">
                    You haven&apos;t posted any listings yet.
                  </p>
                  <Link
                    href="/sell"
                    className="inline-flex items-center gap-2 bg-[#A855F7] hover:bg-[#9333EA] text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
                  >
                    <PlusCircle size={15} />
                    <span>Create Your First Listing</span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {listings.map((item) => (
                    <div
                      key={item._id}
                      className="bg-[#100D1B] border border-[#302641] rounded-xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-[#F8FAFC] line-clamp-1">
                            {item.name}
                          </h3>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#1E1930] border border-[#302641] text-[#D8B4FE] shrink-0">
                            {item.status || "Available"}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#C084FC] mt-1">
                          {item.listingType === "Free"
                            ? "FREE"
                            : item.listingType === "Exchange"
                            ? "EXCHANGE"
                            : `₹${item.price}`}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#302641]/60 text-xs">
                        <Link
                          href={`/products/${item._id}`}
                          className="inline-flex items-center gap-1 text-[#A1A1AA] hover:text-[#F8FAFC]"
                        >
                          <ExternalLink size={13} />
                          <span>View</span>
                        </Link>
                        <Link
                          href={`/products/${item._id}/edit`}
                          className="inline-flex items-center gap-1 text-[#C084FC] hover:text-[#A855F7]"
                        >
                          <Pencil size={13} />
                          <span>Edit</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
