"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { IProduct } from "@/types/product";
import {
  Package,
  PlusCircle,
  Pencil,
  Trash2,
  Power,
  ExternalLink,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function MyListingsPage() {
  const router = useRouter();
  const [sellerName, setSellerName] = useState("");
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  const fetchMyListings = useCallback(async (name: string) => {
    const res = await fetch(
      `/api/products?seller=${encodeURIComponent(name)}&includeInactive=true`
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to load listings.");
    }
    setProducts(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.status === 401) {
          router.replace("/login?callbackUrl=/my-listings");
          return;
        }
        const meData = await meRes.json();
        if (!meRes.ok || !meData.user) {
          throw new Error("Unable to verify session.");
        }

        if (isMounted) {
          setSellerName(meData.user.name);
        }
        await fetchMyListings(meData.user.name);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load listings."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    init();
    return () => {
      isMounted = false;
    };
  }, [router, fetchMyListings]);

  async function updateStatus(
    id: string,
    status: "Available" | "Reserved" | "Sold"
  ) {
    setUpdatingId(id);
    setError("");
    try {
      const res = await fetch(`/api/products/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");
      await fetchMyListings(sellerName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setUpdatingId("");
    }
  }

  async function toggleActive(id: string, currentActive: boolean) {
    setUpdatingId(id);
    setError("");
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update listing.");
      await fetchMyListings(sellerName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setUpdatingId("");
    }
  }

  async function deleteListing(id: string) {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    setUpdatingId(id);
    setError("");
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete listing.");
      await fetchMyListings(sellerName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#090711] text-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] flex items-center gap-2.5">
              <Package className="text-[#A855F7]" size={26} />
              <span>My Listings</span>
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Manage all items you&apos;ve posted on Picksy.
            </p>
          </div>

          <Link
            href="/sell"
            className="inline-flex items-center gap-2 bg-[#A855F7] hover:bg-[#9333EA] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-[0_0_18px_-3px_rgba(168,85,247,0.45)]"
          >
            <PlusCircle size={16} />
            <span>Sell Product</span>
          </Link>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-2.5 bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#FCA5A5] text-sm px-4 py-3 rounded-xl">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-[#EF4444]" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-[#171326] border border-[#302641] rounded-2xl p-12 text-center text-[#A1A1AA]">
            <Loader2 className="w-7 h-7 animate-spin mx-auto mb-3 text-[#A855F7]" />
            Loading your listings...
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#171326] border border-[#302641] rounded-2xl p-12 text-center">
            <p className="text-[#A1A1AA] mb-4">
              You don&apos;t have any listings yet.
            </p>
            <Link
              href="/sell"
              className="inline-flex items-center gap-2 bg-[#A855F7] hover:bg-[#9333EA] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              <PlusCircle size={16} />
              <span>Post Your First Item</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((item) => (
              <div
                key={item._id}
                className="bg-[#171326] border border-[#302641] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-lg text-[#F8FAFC] line-clamp-1">
                      {item.name}
                    </h2>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full border shrink-0 ${
                        item.status === "Sold"
                          ? "bg-[#EF4444]/15 border-[#EF4444]/40 text-[#FCA5A5]"
                          : item.status === "Reserved"
                          ? "bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FCD34D]"
                          : "bg-[#22C55E]/15 border-[#22C55E]/40 text-[#86EFAC]"
                      }`}
                    >
                      {item.status || "Available"}
                    </span>
                  </div>

                  <p className="text-base font-bold text-[#C084FC] mt-1">
                    {item.listingType === "Free"
                      ? "FREE"
                      : item.listingType === "Exchange"
                      ? "EXCHANGE"
                      : `₹${item.price}`}
                  </p>

                  <p className="text-xs text-[#71717A] mt-1">
                    {item.category} • {item.condition} •{" "}
                    {item.isActive === false ? "Inactive" : "Active"}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#302641]">
                  <div className="flex flex-wrap gap-1.5">
                    {(["Available", "Reserved", "Sold"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingId === item._id || item.status === st}
                        onClick={() => updateStatus(item._id, st)}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition cursor-pointer disabled:opacity-50 ${
                          item.status === st
                            ? "bg-[#A855F7]/20 border-[#A855F7] text-[#F8FAFC]"
                            : "bg-[#100D1B] border-[#302641] text-[#A1A1AA] hover:text-[#F8FAFC]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div className="flex items-center gap-3">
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

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={updatingId === item._id}
                        onClick={() =>
                          toggleActive(item._id, item.isActive !== false)
                        }
                        className="inline-flex items-center gap-1 text-[#A1A1AA] hover:text-[#F8FAFC] cursor-pointer"
                        title={
                          item.isActive === false ? "Reactivate" : "Deactivate"
                        }
                      >
                        <Power size={13} />
                        <span>
                          {item.isActive === false ? "Activate" : "Pause"}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === item._id}
                        onClick={() => deleteListing(item._id)}
                        className="inline-flex items-center gap-1 text-[#FCA5A5] hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
