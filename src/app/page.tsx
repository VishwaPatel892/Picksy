import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import type { IProduct } from "@/types/product";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  ShieldCheck,
  Tag,
  RefreshCw,
  Search,
  Sparkles,
  Zap,
  BookOpen,
  Laptop,
  Armchair,
  PenTool,
  Watch,
  Trophy,
  PackageCheck,
} from "lucide-react";

// Server component that fetches latest available products from MongoDB
async function LatestProducts() {
  await connection();

  let products: Array<{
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
  }> = [];

  try {
    await connectDB();

    const result = await Product.find({
      isActive: { $ne: false },
    })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    products = (result as unknown as IProduct[]).map((product) => ({
      id: product._id.toString(),
      name: product.name,
      price: product.price,
      category: product.category,
      condition: product.condition,
      emoji: product.emoji || "📦",
      image: product.image || "",
      seller: product.seller,
      description: product.description,
      listingType: product.listingType || "For Sale",
      status: product.status || "Available",
      isActive: product.isActive !== false,
      location: product.location || "Campus",
    }));
  } catch (error) {
    console.error("Failed to load products on homepage:", error);
  }

  return (
    <>
      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-[#111111] rounded-2xl p-12 text-center border border-[#292929]">
          <p className="text-6xl mb-4">📦</p>

          <h3 className="text-2xl font-bold text-[#FFFFFF]">
            No Products Available Yet
          </h3>

          <p className="text-[#A3A3A3] mt-2 max-w-md mx-auto text-sm">
            Be the pioneer on your campus! List your unused textbooks, electronics, or dorm essentials today.
          </p>

          <Link
            href="/sell"
            className="inline-flex items-center gap-2 bg-[#B7F000] text-[#000000] font-semibold px-6 py-3 rounded-xl mt-6 hover:bg-[#A2D900] transition text-sm"
          >
            Sell Your First Item
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </>
  );
}

// Loading Skeleton
function ProductsLoading() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="bg-[#111111] rounded-2xl p-5 border border-[#292929] animate-pulse space-y-4"
        >
          <div className="h-44 bg-[#1A1A1A] rounded-xl" />
          <div className="h-5 bg-[#1A1A1A] rounded w-3/4" />
          <div className="h-4 bg-[#1A1A1A] rounded w-1/2" />
          <div className="h-6 bg-[#1A1A1A] rounded w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const categories = [
    {
      name: "Books & Study Materials",
      displayName: "Books & Notes",
      icon: BookOpen,
      desc: "Textbooks, Gate/CAT notes & guides",
    },
    {
      name: "Electronics",
      displayName: "Electronics",
      icon: Laptop,
      desc: "Calculators, tablets & laptops",
    },
    {
      name: "Furniture",
      displayName: "Furniture",
      icon: Armchair,
      desc: "Study tables, chairs & mattresses",
    },
    {
      name: "Stationery",
      displayName: "Stationery",
      icon: PenTool,
      desc: "Drafters, sheet holders & kits",
    },
    {
      name: "Accessories",
      displayName: "Accessories",
      icon: Watch,
      desc: "Bags, headphones & chargers",
    },
    {
      name: "Sports Equipment",
      displayName: "Sports & Fitness",
      icon: Trophy,
      desc: "Badminton, gym gear & cycles",
    },
  ];

  const workflowSteps = [
    {
      number: "01",
      title: "Discover Campus Deals",
      desc: "Search hundreds of verified listings from students right inside your college hostels and academic blocks.",
      icon: Search,
    },
    {
      number: "02",
      title: "Send Offer & Negotiate",
      desc: "Enquire directly with the seller and propose fair offer prices with zero middlemen or payment gateway cuts.",
      icon: Sparkles,
    },
    {
      number: "03",
      title: "Meet & Handover",
      desc: "Inspect items in person at familiar spots like the central library, college canteen, or student hostel gate.",
      icon: PackageCheck,
    },
  ];

  const features = [
    {
      icon: ShieldCheck,
      title: "100% Student Verified",
      desc: "Direct peer-to-peer campus trades with real student profiles and safe meeting spots.",
    },
    {
      icon: Tag,
      title: "Fair Student Pricing",
      desc: "Save up to 70% compared to new prices, or claim 100% free giveaways from senior graduates.",
    },
    {
      icon: RefreshCw,
      title: "Sustainable Campus Life",
      desc: "Keep books and study equipment circulating across batches, reducing waste every semester.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] flex flex-col justify-between selection:bg-[#B7F000] selection:text-black">
      <div>
        <Navbar />

        {/* Hero Section */}
        <section className="relative pt-20 pb-20 px-5 sm:px-8 border-b border-[#292929] bg-[#000000]">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-[#FFFFFF] tracking-tight leading-[1.1]">
              Second Hand. <br />
              <span className="text-[#B7F000]">First Choice.</span>
            </h1>

            <p className="text-[#A3A3A3] mt-5 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Buy, sell, and exchange everything you need for college. Discover affordable textbooks, electronics, and dorm essentials from students around your campus.
            </p>

            {/* Hero Search Bar */}
            <form
              action="/products"
              method="GET"
              className="mt-8 max-w-xl mx-auto flex items-center bg-[#111111] border border-[#292929] hover:border-[#B7F000]/60 focus-within:border-[#B7F000] rounded-2xl p-1.5 transition"
            >
              <div className="pl-3.5 pr-2 text-[#737373]">
                <Search size={20} />
              </div>
              <input
                type="text"
                name="search"
                placeholder="Search engineering books, scientific calculators, cycles..."
                className="w-full bg-transparent text-[#FFFFFF] placeholder-[#737373] text-sm sm:text-base outline-none px-2 py-2"
              />
              <button
                type="submit"
                className="bg-[#B7F000] hover:bg-[#A2D900] text-[#000000] px-5 py-2.5 rounded-xl font-semibold text-sm transition shrink-0 flex items-center gap-1.5 cursor-pointer"
              >
                <span>Search</span>
                <ArrowRight size={14} />
              </button>
            </form>

            {/* Quick Actions */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-[#B7F000] hover:bg-[#A2D900] text-[#000000] font-semibold px-7 py-3.5 rounded-xl transition text-sm"
              >
                Explore Marketplace
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/sell"
                className="inline-flex items-center gap-2 bg-[#111111] hover:bg-[#1A1A1A] text-[#FFFFFF] font-semibold px-7 py-3.5 rounded-xl border border-[#292929] hover:border-[#B7F000]/60 transition text-sm"
              >
                <Zap size={16} className="text-[#B7F000]" />
                Post a Listing
              </Link>
            </div>

            {/* Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mt-14 pt-8 border-t border-[#292929]">
              <div className="p-3.5 bg-[#0A0A0A] rounded-xl border border-[#292929]">
                <div className="text-2xl font-black text-[#B7F000]">25+</div>
                <div className="text-xs text-[#A3A3A3] mt-0.5">Active Campus Deals</div>
              </div>
              <div className="p-3.5 bg-[#0A0A0A] rounded-xl border border-[#292929]">
                <div className="text-2xl font-black text-[#FFFFFF]">₹0 Fees</div>
                <div className="text-xs text-[#A3A3A3] mt-0.5">Zero Commissions</div>
              </div>
              <div className="p-3.5 bg-[#0A0A0A] rounded-xl border border-[#292929]">
                <div className="text-2xl font-black text-[#B7F000]">100% Free</div>
                <div className="text-xs text-[#A3A3A3] mt-0.5">Giveaways Supported</div>
              </div>
              <div className="p-3.5 bg-[#0A0A0A] rounded-xl border border-[#292929]">
                <div className="text-2xl font-black text-[#FFFFFF]">Direct</div>
                <div className="text-xs text-[#A3A3A3] mt-0.5">Hostel & Block Handover</div>
              </div>
            </div>
          </div>
        </section>

        {/* Special Deals Promotional Strip */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/products?type=Free"
              className="bg-[#111111] border border-[#292929] hover:border-[#B7F000]/60 rounded-2xl p-5 flex items-center justify-between transition group"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B7F000]">
                  Zero Cost
                </span>
                <h3 className="text-base font-bold text-[#FFFFFF] mt-1">
                  Free Student Giveaways
                </h3>
                <p className="text-xs text-[#A3A3A3] mt-0.5">
                  Claim notes & gear from seniors
                </p>
              </div>
              <ArrowRight
                size={18}
                className="text-[#737373] group-hover:text-[#B7F000] transition shrink-0"
              />
            </Link>

            <Link
              href="/products?type=Exchange"
              className="bg-[#111111] border border-[#292929] hover:border-[#B7F000]/60 rounded-2xl p-5 flex items-center justify-between transition group"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B7F000]">
                  Barter & Swap
                </span>
                <h3 className="text-base font-bold text-[#FFFFFF] mt-1">
                  Exchange Items
                </h3>
                <p className="text-xs text-[#A3A3A3] mt-0.5">
                  Trade textbooks & gadgets directly
                </p>
              </div>
              <ArrowRight
                size={18}
                className="text-[#737373] group-hover:text-[#B7F000] transition shrink-0"
              />
            </Link>

            <Link
              href="/products?sortBy=lowToHigh"
              className="bg-[#111111] border border-[#292929] hover:border-[#B7F000]/60 rounded-2xl p-5 flex items-center justify-between transition group"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B7F000]">
                  Budget Picks
                </span>
                <h3 className="text-base font-bold text-[#FFFFFF] mt-1">
                  Lowest Price Deals
                </h3>
                <p className="text-xs text-[#A3A3A3] mt-0.5">
                  Best value finds across campus
                </p>
              </div>
              <ArrowRight
                size={18}
                className="text-[#737373] group-hover:text-[#B7F000] transition shrink-0"
              />
            </Link>
          </div>
        </section>

        {/* Categories Section */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
          <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-3 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B7F000]">
                Quick Discovery
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] mt-1">
                Explore by Category
              </h2>
              <p className="text-sm text-[#A3A3A3] mt-1">
                Find exactly what you need for this semester
              </p>
            </div>

            <Link
              href="/products"
              className="text-xs sm:text-sm font-semibold text-[#A3A3A3] hover:text-[#B7F000] flex items-center gap-1 transition"
            >
              All Categories <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <Link
                  href={`/products?category=${encodeURIComponent(cat.name)}`}
                  key={cat.name}
                  className="bg-[#111111] rounded-2xl p-5 text-center border border-[#292929] hover:border-[#B7F000] hover:bg-[#1A1A1A] transition group"
                >
                  <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A0A0A] border border-[#292929] flex items-center justify-center text-[#B7F000] group-hover:scale-105 group-hover:border-[#B7F000] transition duration-200">
                    <IconComp size={22} />
                  </div>

                  <h3 className="font-bold text-[#FFFFFF] mt-3.5 text-xs sm:text-sm group-hover:text-[#B7F000] transition">
                    {cat.displayName}
                  </h3>

                  <p className="text-[11px] text-[#737373] mt-1 line-clamp-1 group-hover:text-[#A3A3A3] transition">
                    {cat.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Latest Products Section */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
          <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-3 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#B7F000]">
                Fresh on Campus
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] mt-1">
                Recently Listed Items
              </h2>
              <p className="text-sm text-[#A3A3A3] mt-1">
                Browse latest textbooks, gadgets, and supplies posted by fellow students
              </p>
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#A3A3A3] hover:text-[#B7F000] transition"
            >
              View All Marketplace Products
              <ArrowRight size={14} />
            </Link>
          </div>

          <Suspense fallback={<ProductsLoading />}>
            <LatestProducts />
          </Suspense>
        </section>

        {/* How Picksy Works */}
        <section className="bg-[#0A0A0A] border-y border-[#292929] py-20 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B7F000]">
                Simple & Frictionless
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] mt-2">
                How Picksy Works
              </h2>
              <p className="text-sm sm:text-base text-[#A3A3A3] mt-3">
                No complex shipping, no commission cuts. Straightforward student-to-student transactions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {workflowSteps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="relative bg-[#111111] rounded-2xl p-7 border border-[#292929] hover:border-[#B7F000]/50 transition group"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-[#1A1A1A] border border-[#292929] flex items-center justify-center text-[#B7F000] group-hover:scale-105 transition">
                        <Icon size={22} />
                      </div>
                      <span className="text-2xl font-black text-[#292929] group-hover:text-[#B7F000]/60 transition">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#FFFFFF] group-hover:text-[#B7F000] transition">
                      {step.title}
                    </h3>

                    <p className="text-sm text-[#A3A3A3] mt-2 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why Students Choose Picksy */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B7F000]">
              Built For Campus Life
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] mt-2">
              Why Students Choose Picksy
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="bg-[#111111] rounded-2xl p-7 border border-[#292929] flex items-start gap-4 hover:border-[#B7F000]/50 transition"
              >
                <div className="bg-[#1A1A1A] p-3 rounded-xl text-[#B7F000] shrink-0 border border-[#292929]">
                  <feat.icon size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-[#FFFFFF] text-base">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A3A3A3] mt-1.5 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
          <div className="bg-[#111111] rounded-3xl p-8 sm:p-12 border border-[#292929] text-center">
            <span className="inline-block bg-[#1A1A1A] text-[#B7F000] border border-[#292929] text-xs font-semibold px-3.5 py-1 rounded-full mb-4">
              Clear Your Room. Help a Junior.
            </span>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#FFFFFF] tracking-tight">
              Have Something You Don&apos;t Need Anymore?
            </h2>

            <p className="text-sm sm:text-base text-[#A3A3A3] mt-3 max-w-xl mx-auto">
              Post an item in under 60 seconds with photos and pickup details. Connect directly with buyers around campus.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Link
                href="/sell"
                className="inline-flex items-center gap-2 bg-[#B7F000] hover:bg-[#A2D900] text-[#000000] font-semibold px-8 py-3.5 rounded-xl transition text-sm"
              >
                Start Selling Today
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#292929] text-[#FFFFFF] font-semibold px-6 py-3.5 rounded-xl border border-[#292929] transition text-sm"
              >
                Browse Marketplace
              </Link>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
