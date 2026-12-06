"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, User, Sparkles, MapPin } from "lucide-react";

export interface ProductCardProps {
  product: {
    _id?: string;
    id: string;
    name: string;
    price: number;
    category: string;
    condition: string;
    emoji?: string;
    image?: string;
    seller: string;
    description: string;
    listingType?: string;
    status?: string;
    isActive?: boolean;
    location?: string;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageError, setImageError] = useState(false);

  const productId = product.id || product._id || "";

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const favorites: string[] = JSON.parse(
          localStorage.getItem("picksy-favorites") || "[]"
        );
        setIsFavorite(favorites.includes(productId));
      } catch {
        // LocalStorage fallback
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [productId]);

  function toggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    try {
      const favorites: string[] = JSON.parse(
        localStorage.getItem("picksy-favorites") || "[]"
      );

      let updatedFavorites: string[];

      if (favorites.includes(productId)) {
        updatedFavorites = favorites.filter((id) => id !== productId);
        setIsFavorite(false);
      } else {
        updatedFavorites = [...favorites, productId];
        setIsFavorite(true);
      }

      localStorage.setItem(
        "picksy-favorites",
        JSON.stringify(updatedFavorites)
      );

      window.dispatchEvent(new Event("picksy-favorites-changed"));
    } catch {
      // Ignore
    }
  }

  const type = product.listingType || "For Sale";
  const status = product.status || "Available";
  const isDeactivated = product.isActive === false;

  function getConditionBadge() {
    switch (product.condition) {
      case "New":
      case "Like New":
        return "bg-[#B7F000]/15 text-[#B7F000] border-[#B7F000]/40";
      case "Good":
        return "bg-[#1A1A1A] text-[#FFFFFF] border-[#292929]";
      default:
        return "bg-[#1A1A1A] text-[#A3A3A3] border-[#292929]";
    }
  }

  return (
    <div className="bg-[#111111] rounded-2xl border border-[#292929] overflow-hidden hover:border-[#B7F000]/60 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-0.5">
      <div>
        {/* Media Container */}
        <div className="relative bg-[#0A0A0A] aspect-[4/3] flex items-center justify-center overflow-hidden border-b border-[#292929]">
          {product.image && !imageError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#0A0A0A]">
              <span className="text-6xl group-hover:scale-110 transition duration-300 select-none">
                {product.emoji || "📦"}
              </span>
              <span className="text-[11px] text-[#737373] mt-2">Picksy</span>
            </div>
          )}

          {/* Favorite Button */}
          <button
            onClick={toggleFavorite}
            aria-label={
              isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            className="absolute top-3 right-3 p-2 rounded-xl bg-[#000000]/80 backdrop-blur-md border border-[#292929] text-[#A3A3A3] hover:text-[#B7F000] hover:border-[#B7F000]/60 transition"
          >
            <Heart
              size={16}
              className={`transition ${
                isFavorite
                  ? "fill-[#B7F000] text-[#B7F000] scale-110"
                  : "hover:text-[#B7F000]"
              }`}
            />
          </button>

          {/* Badges on Top Left */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
            <span
              className={`text-[10px] px-2.5 py-0.5 rounded-md font-bold tracking-wider uppercase border ${
                type === "Free"
                  ? "bg-[#B7F000] text-[#000000] border-[#B7F000]"
                  : type === "Exchange"
                  ? "bg-[#1A1A1A] text-[#B7F000] border-[#B7F000]/50"
                  : "bg-[#000000]/85 text-[#FFFFFF] border-[#292929]"
              }`}
            >
              {type === "Free" ? "FREE" : type === "Exchange" ? "EXCHANGE" : "FOR SALE"}
            </span>

            {isDeactivated ? (
              <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-[#1A1A1A] text-[#A3A3A3] border border-[#292929]">
                Deactivated
              </span>
            ) : status === "Reserved" ? (
              <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-[#1A1A1A] text-[#B7F000] border border-[#B7F000]/40">
                Reserved
              </span>
            ) : status === "Sold" ? (
              <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-[#1A1A1A] text-[#737373] border border-[#292929]">
                Sold Out
              </span>
            ) : null}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#A3A3A3] mb-2 gap-2">
            <span className="font-medium bg-[#1A1A1A] text-[#A3A3A3] px-2 py-0.5 rounded-md border border-[#292929] truncate">
              {product.category}
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getConditionBadge()}`}
            >
              {product.condition}
            </span>
          </div>

          <Link href={`/products/${productId}`}>
            <h3 className="text-base font-bold text-[#FFFFFF] line-clamp-1 group-hover:text-[#B7F000] transition">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[#A3A3A3] mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Location indicator */}
          {product.location && (
            <div className="flex items-center gap-1 text-[11px] text-[#737373] mt-2">
              <MapPin size={11} className="text-[#B7F000] shrink-0" />
              <span className="truncate">{product.location}</span>
            </div>
          )}

          <div className="mt-3.5 flex items-baseline justify-between pt-3 border-t border-[#292929]">
            <div>
              <p className="text-xl sm:text-2xl font-black text-[#FFFFFF] tracking-tight">
                {type === "Free" ? (
                  <span className="text-[#B7F000]">FREE</span>
                ) : type === "Exchange" ? (
                  <span className="text-[#B7F000] text-lg font-bold">
                    EXCHANGE
                  </span>
                ) : (
                  <>
                    <span className="text-sm font-semibold text-[#B7F000] mr-0.5">₹</span>
                    {product.price}
                  </>
                )}
              </p>
            </div>

            {/* Seller profile link */}
            <Link
              href={`/seller/${encodeURIComponent(product.seller)}`}
              className="inline-flex items-center gap-1 text-xs text-[#A3A3A3] hover:text-[#B7F000] hover:underline transition max-w-[130px] truncate"
              title={`View ${product.seller}'s profile`}
            >
              <User size={12} className="shrink-0 text-[#B7F000]" />
              <span className="truncate">{product.seller}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 sm:p-5 pt-0">
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#292929]">
          <Link
            href={`/products/${productId}`}
            className="text-center text-xs font-semibold bg-[#1A1A1A] hover:bg-[#292929] text-[#FFFFFF] border border-[#292929] py-2.5 rounded-xl transition"
          >
            Details
          </Link>

          {status === "Available" && !isDeactivated ? (
            <Link
              href={`/products/${productId}/enquire`}
              className="text-center text-xs font-semibold bg-[#B7F000] hover:bg-[#A2D900] text-[#000000] py-2.5 rounded-xl transition flex items-center justify-center gap-1"
            >
              <Sparkles size={13} />
              Enquire
            </Link>
          ) : (
            <span className="text-center text-xs font-medium bg-[#0A0A0A] text-[#737373] border border-[#292929] py-2.5 rounded-xl cursor-not-allowed">
              {status === "Sold"
                ? "Sold Out"
                : isDeactivated
                  ? "Inactive"
                  : "Reserved"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
