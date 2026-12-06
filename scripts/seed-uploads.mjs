import fs from "fs";
import path from "path";
import mongoose from "mongoose";

const envPath = path.join(process.cwd(), ".env.local");
let mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/picksy";

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  const match = envContent.match(/^MONGODB_URI=(.+)$/m);
  if (match && match[1]) {
    mongoUri = match[1].trim();
  }
}

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    condition: { type: String, required: true },
    emoji: { type: String, default: "📦" },
    image: { type: String, default: "" },
    seller: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    phone: { type: String, required: true, trim: true },
    listingType: {
      type: String,
      enum: ["For Sale", "Free", "Exchange"],
      default: "For Sale",
    },
    status: {
      type: String,
      enum: ["Available", "Reserved", "Sold"],
      default: "Available",
    },
    isActive: { type: Boolean, default: true },
    location: { type: String, default: "Campus Center", trim: true },
    isDemo: { type: Boolean, default: false },
    demoKey: { type: String, default: null, index: true },
  },
  { timestamps: true }
);

const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

const items = [
  {
    demoKey: "user_upload_laptop",
    name: "MacBook Pro 15-inch Space Grey",
    price: 42000,
    category: "Electronics",
    condition: "Like New",
    emoji: "💻",
    image: "/images/demo/laptop.png",
    seller: "Aarav Sharma",
    phone: "9876543210",
    description:
      "Well-maintained Space Grey MacBook Pro with Retina display, great battery health, and charger included. Ideal for coding, CAD, and project work.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Engineering Block B",
    isDemo: true,
  },
  {
    demoKey: "user_upload_headphones",
    name: "Matte Black Wireless Over-Ear Headphones",
    price: 1850,
    category: "Accessories",
    condition: "Like New",
    emoji: "🎧",
    image: "/images/demo/headphones.png",
    seller: "Rohan Verma",
    phone: "9765432109",
    description:
      "Noise-isolating Bluetooth over-ear headphones in matte black. 30-hour battery life, super comfortable for long library study sessions.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Central Library",
    isDemo: true,
  },
  {
    demoKey: "user_upload_chair",
    name: "Ergonomic Black Mesh Study Chair",
    price: 3200,
    category: "Furniture",
    condition: "Good",
    emoji: "🪑",
    image: "/images/demo/ergonomic-chair.png",
    seller: "Sneha Patel",
    phone: "9823456781",
    description:
      "High-back ergonomic mesh chair with adjustable headrest, flip-up armrests, and lumbar support. Moving out of hostel, pickup near Block C.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Hostel Block C",
    isDemo: true,
  },
  {
    demoKey: "user_upload_cricket",
    name: "Black Edition Full Cricket Kit Bag",
    price: 4500,
    category: "Sports Equipment",
    condition: "Like New",
    emoji: "🏏",
    image: "/images/demo/cricket-kit.png",
    seller: "Karan Mehta",
    phone: "9811223344",
    description:
      "Complete Black Edition cricket kit including willow bat, batting pads, gloves, helmet, thigh guard, and kit bag. Used only for one inter-college tournament.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Sports Complex",
    isDemo: true,
  },
  {
    demoKey: "user_upload_computer_book",
    name: "The Computer Book (250 CS Milestones)",
    price: 450,
    category: "Books & Study Materials",
    condition: "Like New",
    emoji: "📘",
    image: "/images/demo/computer-book.png",
    seller: "Diya Nair",
    phone: "9898765432",
    description:
      "Hardcover edition of The Computer Book by Simson L. Garfinkel & Rachel H. Grunspan. Crisp pages, zero markings.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "CS Department",
    isDemo: true,
  },
  {
    demoKey: "user_upload_keyboard",
    name: "Backlit Wireless Compact Keyboard",
    price: 1200,
    category: "Electronics",
    condition: "Good",
    emoji: "⌨️",
    image: "/images/demo/keyboard.png",
    seller: "Vikram Joshi",
    phone: "9900112233",
    description:
      "Sleek white-backlit compact keyboard for late-night coding and assignments. USB-C rechargeable with multi-device Bluetooth.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Hostel Block A",
    isDemo: true,
  },
  {
    demoKey: "user_upload_textbooks",
    name: "Semester Textbook Bundle (10+ Books)",
    price: 0,
    category: "Books & Study Materials",
    condition: "Good",
    emoji: "📚",
    image: "/images/demo/textbooks.png",
    seller: "Ananya Rao",
    phone: "9845612345",
    description:
      "Graduating senior giving away a full stack of engineering & reference textbooks for free to juniors. Pick up from Library Quad.",
    listingType: "Free",
    status: "Available",
    isActive: true,
    location: "Campus Main Library Quad",
    isDemo: true,
  },
  {
    demoKey: "user_upload_desk_organizer",
    name: "Matte Black Desk & Stationery Organizer",
    price: 650,
    category: "Stationery",
    condition: "New",
    emoji: "✏️",
    image: "/images/demo/desk-organizer.png",
    seller: "Meera Iyer",
    phone: "9871234560",
    description:
      "Minimalist matte black clipboard, folders, pen tray, and desk organizer set. Brand new, never used.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Design Studio",
    isDemo: true,
  },
  {
    demoKey: "user_upload_study_kit",
    name: "Minimal Black Notebook & Drafting Pen Set",
    price: 0,
    category: "Stationery",
    condition: "Like New",
    emoji: "🖊️",
    image: "/images/demo/study-kit.png",
    seller: "Arjun Kulkarni",
    phone: "9765123498",
    description:
      "Spiral black grid notebook, fineliner pens, and hard pencil case. Looking to exchange for an engineering drafter or scientific calculator.",
    listingType: "Exchange",
    status: "Available",
    isActive: true,
    location: "Architecture Block",
    isDemo: true,
  },
  {
    demoKey: "user_upload_glasses",
    name: "Matte Black Blue-Light Blocking Glasses",
    price: 399,
    category: "Accessories",
    condition: "Like New",
    emoji: "👓",
    image: "/images/demo/glasses.png",
    seller: "Riya Kapoor",
    phone: "9820192837",
    description:
      "Lightweight matte black anti-glare computer glasses for long screen hours. Includes protective hard case.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Student Activity Center",
    isDemo: true,
  },
  {
    demoKey: "user_upload_mug",
    name: "Matte Charcoal & Cobalt Ceramic Coffee Mug",
    price: 150,
    category: "Others",
    condition: "New",
    emoji: "☕",
    image: "/images/demo/coffee-mug.png",
    seller: "Kabir Malhotra",
    phone: "9812349876",
    description:
      "Sturdy 350ml matte dark grey ceramic mug for hostel tea/coffee. Unused gift.",
    listingType: "For Sale",
    status: "Available",
    isActive: true,
    location: "Hostel Block D",
    isDemo: true,
  },
  {
    demoKey: "user_upload_dividers",
    name: "8-Tab Black Binder Dividers Pack",
    price: 0,
    category: "Stationery",
    condition: "New",
    emoji: "📁",
    image: "/images/demo/binder-dividers.png",
    seller: "Neha Desai",
    phone: "9833445566",
    description:
      "Extra pack of 8-tab 3-ring black binder dividers for organizing semester notes. Free for any student who needs it.",
    listingType: "Free",
    status: "Available",
    isActive: true,
    location: "Main Canteen",
    isDemo: true,
  },
];

async function run() {
  await mongoose.connect(mongoUri);
  for (const item of items) {
    await Product.findOneAndUpdate(
      { demoKey: item.demoKey },
      { $set: item },
      { upsert: true, new: true }
    );
  }
  const total = await Product.countDocuments();
  console.log(`Seeded ${items.length} products. Total products in DB: ${total}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
