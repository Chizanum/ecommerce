import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { ENV } from "../config/env.js";
import { Order } from "../models/order.model.js";

const products = [
  {
    name: "Wireless Bluetooth Headphones",
    description:
      "Premium over-ear headphones with active noise cancellation, 30-hour battery life, and premium sound quality. Perfect for music lovers and travelers.",
    price: 149.99,
    stock: 50,
    category: "Electronics",
    imageUrl: [
      "https://banner2.cleanpng.com/20180503/fce/avdqohvqf.webp",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500",
    ],
    averageRating: 4.5,
    totalReviews: 128,
  },
  {
    name: "Smart Watch Series 5",
    description:
      "Advanced fitness tracking, heart rate monitor, GPS, and water-resistant design. Stay connected with notifications and apps on your wrist.",
    price: 299.99,
    stock: 35,
    category: "Electronics",
    imageUrl: [
      "https://icon2.cleanpng.com/20180913/iuw/kisspng-t-shirt-crop-top-clothing-sweater-5b9a60a78795d4.7620232915368439435554.jpg",
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500",
    ],
    averageRating: 4.7,
    totalReviews: 256,
  },
  {
    name: "Leather Crossbody Bag",
    description:
      "Handcrafted genuine leather bag with adjustable strap. Features multiple compartments and elegant design perfect for daily use.",
    price: 89.99,
    stock: 25,
    category: "Fashion",
    imageUrl: [
      "https://icon2.cleanpng.com/20171220/zlq/dress-shirt-png-image-5a3b32369ebf57.4092482315138289186502.jpg",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500",
    ],
    averageRating: 4.3,
    totalReviews: 89,
  },
  {
    name: "Running Shoes - Pro Edition",
    description:
      "Lightweight running shoes with responsive cushioning and breathable mesh upper. Designed for performance and comfort during long runs.",
    price: 129.99,
    stock: 60,
    category: "Sports",
    imageUrl: [
      "https://icon2.cleanpng.com/20180529/kbk/kisspng-real-madrid-c-f-t-shirt-sleeve-clothing-polo-shir-5b0db656ced060.3208338915276253028471.jpg",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500",
    ],
    averageRating: 4.6,
    totalReviews: 342,
  },
  {
    name: "Bestselling Mystery Novel",
    description:
      "A gripping psychological thriller that will keep you on the edge of your seat. New York Times bestseller with over 1 million copies sold.",
    price: 24.99,
    stock: 100,
    category: "Books",
    imageUrl: [
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500",
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500",
    ],
    averageRating: 4.8,
    totalReviews: 1243,
  },
  {
    name: "Portable Bluetooth Speaker",
    description:
      "Waterproof wireless speaker with 360-degree sound, 12-hour battery life, and durable design. Perfect for outdoor adventures.",
    price: 79.99,
    stock: 45,
    category: "Electronics",
    imageUrl: [
      "https://icon2.cleanpng.com/20171220/bdw/white-dress-shirt-png-image-5a3b333a9ee4f5.5335943915138291786508.jpg",
      "https://images.unsplash.com/photo-1589003077984-894e133dabab?w=500",
    ],
    averageRating: 4.4,
    totalReviews: 167,
  },
  {
    name: "Classic Denim Jacket",
    description:
      "Timeless denim jacket with vintage wash and comfortable fit. A wardrobe essential that pairs perfectly with any outfit.",
    price: 69.99,
    stock: 40,
    category: "Fashion",
    imageUrl: [
      "https://icon2.cleanpng.com/20180415/dgw/avucnezfn.webp",
      "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=500",
    ],
    averageRating: 4.2,
    totalReviews: 95,
  },
  {
    name: "Yoga Mat Pro",
    description:
      "Extra-thick non-slip yoga mat with carrying strap. Eco-friendly material provides excellent cushioning and grip for all yoga styles.",
    price: 49.99,
    stock: 75,
    category: "Sports",
    imageUrl: [
      "https://icon2.cleanpng.com/20180528/pff/kisspng-sleeve-t-shirt-cache-cur-dress-crop-top-chinese-cloth-5b0c21ee745da5.8846391315275217744766.jpg",
      "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=500",
    ],
    averageRating: 4.5,
    totalReviews: 203,
  },
  {
    name: "Mechanical Keyboard RGB",
    description:
      "Gaming keyboard with customizable RGB lighting, mechanical switches, and programmable keys. Built for gamers and typing enthusiasts.",
    price: 119.99,
    stock: 30,
    category: "Electronics",
    imageUrl: [
      "https://icon2.cleanpng.com/20180525/cvt/avp3bzohv.webp",
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500",
    ],
    averageRating: 4.7,
    totalReviews: 421,
  },
  {
    name: "Coffee Table Book Collection",
    description:
      "Stunning photography book featuring architecture and design from around the world. Hardcover edition with 300+ pages of inspiration.",
    price: 39.99,
    stock: 55,
    category: "Books",
    imageUrl: [
      "https://icon2.cleanpng.com/20180217/hzw/kisspng-t-shirt-sleeve-clothing-burberry-t-shirt-male-tong-gezi-5a88f00b0ef503.8011314015189237870613.jpg",
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=500",
    ],
    averageRating: 4.6,
    totalReviews: 134,
  },
];

const orders = [
  {
    userId: '6959695f8e8e6a69c9387181',
    clerkId: "user_37lAbjxumtGT3WxHIm68HHHKat2",
    items: [{
      productId: "69662ef2c727a564facd6691",
      name: "Coffee Table Book Collection",
      quantity: 3,
      price: 39.99,
      image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=500",
    },
    {
      productId: "69662ef2c727a564facd668f",
      name: "Yoga Mat Pro",
      quantity: 1,
      price: 49.99,
      image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500",
    }
    ],
    shippingAddress: {
      fullName: "Idemili Chizanum",
      streetAddress: "No 5 ozo ocheoha link road",
      city: "Enugu North",
      state: "Enugu",
      zipCode: "400122",
      country: "Nigeria",
      phoneNumber: "08030773389",
    },
    paymentResult: 'success',
    totalPrice: 169.96,
  },
  {
    userId: '6959695f8e8e6a69c9387181',
    clerkId: "user_37lAbjxumtGT3WxHIm68HHHKat2",
    items: [{
      productId: "69662ef2c727a564facd668e",
      name: "Classic Denim Jacket",
      quantity: 3,
      price: 39.99,
      image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=500",
    }
    ],
    shippingAddress: {
      fullName: "Idemili Chizanum",
      streetAddress: "No 5 ozo ocheoha link road",
      city: "Enugu North",
      state: "Enugu",
      zipCode: "400122",
      country: "Nigeria",
      phoneNumber: "08030773389",
    },
    paymentResult: 'success',
    totalPrice: 119.97,
  },
];

const seedDatabase = async () => {
  try {
    // Safety check: Only allow seeding in development
    if (ENV.NODE_ENV === 'production') {
      console.error("❌ Cannot run seed script in production environment!");
      process.exit(1);
    }
    // Connect to MongoDB
    await mongoose.connect(ENV.DB_URL);
    console.log("✅ Connected to MongoDB");

    // Clear existing products
    console.warn("⚠️  WARNING: About to delete all products...");
    await Product.deleteMany({});
    await Order.deleteMany({});
    console.log("🗑️  Cleared existing products");

    // Insert seed products
    await Product.insertMany(products);
    await Order.insertMany(orders);
    console.log(`✅ Successfully seeded ${products.length} products`);

    // Display summary
    const categories = [...new Set(products.map((p) => p.category))];
    console.log("\n📊 Seeded Products Summary:");
    console.log(`Total Products: ${products.length}`);
    console.log(`Categories: ${categories.join(", ")}`);

    // Close connection
    await mongoose.connection.close();
    console.log("\n✅ Database seeding completed and connection closed");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();