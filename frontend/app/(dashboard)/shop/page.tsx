"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Heart,
  Sparkles,
  TrendingUp,
  Zap,
  CheckCircle2,
  X,
  Store,
  Flame,
  Eye,
  Plus,
  ArrowRight,
  AlertCircle
} from "lucide-react";

const SMART_RECOMMENDATIONS = [
  {
    id: "puffer-jacket",
    name: "Puffer Jacket",
    category: "outerwear",
    price: 2499,
    image:
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "sparkles", text: "Missing Essential", type: "essential" },
    reason: "Your wardrobe lacks outerwear. Perfect for winter!",
    pairsWith: ["Black Jeans", "White Sneakers"],
    trending: "+120%"
  },
  {
    id: "crop-top",
    name: "Crop Top",
    category: "tops",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "target", text: "Completes 3 Outfits", type: "complete" },
    reason: "Pairs perfectly with your high-waist jeans and skirts!",
    pairsWith: ["Blue Jeans", "Black Skirt", "Wide Pants"],
    trending: "+85%"
  },
  {
    id: "active-leggings",
    name: "Active Leggings",
    category: "activewear",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "trending", text: "Trending Now", type: "trending" },
    reason: "Fill your activewear gap. Great for gym and casual wear!",
    pairsWith: ["White Tee", "Sports Bra"],
    trending: "+95%"
  },
  {
    id: "wide-leg-pants",
    name: "Wide-Leg Pants",
    category: "bottoms",
    price: 1699,
    image:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "zap", text: "Quick Upgrade", type: "upgrade" },
    reason: "Matches your blazer and creates elegant looks!",
    pairsWith: ["Black Blazer", "Crop Top"],
    trending: "+60%"
  },
  {
    id: "leather-jacket",
    name: "Leather Jacket",
    category: "outerwear",
    price: 3499,
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "sparkles", text: "Premium Pick", type: "premium" },
    reason: "Elevate your street style game with this classic piece!",
    pairsWith: ["Black Jeans", "White Tee"],
    trending: "+110%"
  },
  {
    id: "denim-jacket",
    name: "Denim Jacket",
    category: "outerwear",
    price: 1999,
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "target", text: "Versatile Essential", type: "complete" },
    reason: "Goes with everything! A must-have for any wardrobe.",
    pairsWith: ["Any Dress", "Jeans", "Skirts"],
    trending: "+75%"
  },
  {
    id: "white-sneakers",
    name: "White Sneakers",
    category: "footwear",
    price: 2999,
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "sparkles", text: "Essential Item", type: "essential" },
    reason: "Every wardrobe needs classic white sneakers!",
    pairsWith: ["Jeans", "Dresses", "Shorts"],
    trending: "+130%"
  },
  {
    id: "wool-coat",
    name: "Wool Coat",
    category: "outerwear",
    price: 4999,
    image:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "sparkles", text: "Winter Must-Have", type: "essential" },
    reason: "Stay warm and stylish this winter season!",
    pairsWith: ["Dress", "Formal Pants"],
    trending: "+145%"
  },
  {
    id: "turtleneck",
    name: "Turtleneck Sweater",
    category: "tops",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=400&q=80",
    badge: { icon: "target", text: "Layering Essential", type: "complete" },
    reason: "Perfect for layering in winter months!",
    pairsWith: ["Blazer", "Coat", "Jeans"],
    trending: "+88%"
  }
];

const OUTFIT_BUNDLES = [
  {
    id: "winter-casual",
    name: "Winter Casual Set",
    items: ["Puffer Jacket", "Turtleneck", "Jeans"],
    images: [
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80"
    ],
    originalPrice: 5497,
    bundlePrice: 4997,
    savings: 500
  },
  {
    id: "athleisure",
    name: "Athleisure Combo",
    items: ["Active Leggings", "Sports Bra", "Sneakers"],
    images: [
      "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80"
    ],
    originalPrice: 5798,
    bundlePrice: 5298,
    savings: 500
  }
];

export default function AIShopPage() {
  const [cart, setCart] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(["crop-top", "denim-jacket"]);
  const [visibleCount, setVisibleCount] = useState(9);

  const getBadgeIcon = (iconType: string) => {
    switch (iconType) {
      case "sparkles": return Sparkles;
      case "trending": return TrendingUp;
      case "zap": return Zap;
      case "target": return CheckCircle2;
      default: return Sparkles;
    }
  };

  const handleAddToCart = (id: string) => {
    setCart((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleViewItem = (id: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((i) => i !== id);
      return [id, ...filtered].slice(0, 4);
    });
  };

  const displayedItems = SMART_RECOMMENDATIONS.slice(0, visibleCount);
  const hasMore = visibleCount < SMART_RECOMMENDATIONS.length;

  const recentItems = SMART_RECOMMENDATIONS.filter((item) =>
    recentlyViewed.includes(item.id)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 flex items-start justify-between"
        >
          <div>
            <h1 className="text-5xl font-black text-gray-900 mb-3 tracking-tight">
              AI Shop
            </h1>
            <p className="text-base text-gray-500">
              Smart recommendations curated just for you.
            </p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl hover:bg-gray-800 transition-colors shadow-lg">
            <Store className="w-5 h-5" strokeWidth={2.5} />
            <span className="font-bold">Browse All</span>
          </button>
        </motion.div>

        {/* AI Wardrobe Insights - Simplified & Themed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-gray-900 rounded-2xl text-white">
              <Sparkles className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">AI Picks for You</h3>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Based on your style and wardrobe gaps
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-900 transition-all hover:shadow-md cursor-pointer group">
              <div className="text-2xl group-hover:scale-110 transition-transform duration-300">🧥</div>
              <div>
                <p className="text-xl font-black text-gray-900">2</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-0.5 group-hover:text-gray-900 transition-colors">Outerwear Missing</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-900 transition-all hover:shadow-md cursor-pointer group">
              <div className="text-2xl group-hover:scale-110 transition-transform duration-300">👔</div>
              <div>
                <p className="text-xl font-black text-gray-900">3</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-0.5 group-hover:text-gray-900 transition-colors">Formal Pieces</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-900 transition-all hover:shadow-md cursor-pointer group">
              <div className="text-2xl group-hover:scale-110 transition-transform duration-300">👟</div>
              <div>
                <p className="text-xl font-black text-gray-900">1</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-0.5 group-hover:text-gray-900 transition-colors">Footwear Needed</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* AI Recommendations Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-black text-gray-900 mb-2">Recommended for You</h2>
          <p className="text-sm text-gray-500">AI-curated picks that complete your wardrobe</p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {displayedItems.map((item, index) => {
            const BadgeIcon = getBadgeIcon(item.badge.icon);
            const inCart = cart.includes(item.id);
            const isFavorite = favorites.includes(item.id);

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleViewItem(item.id)}
                className="bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-gray-100/50 transition-all duration-300 group flex flex-col cursor-pointer"
              >
                {/* Image Section */}
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Badge */}
                  <div className="absolute top-4 left-4 bg-gray-900 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                    <BadgeIcon className="w-3 h-3" strokeWidth={2.5} />
                    <span className="text-xs font-bold">{item.badge.text}</span>
                  </div>

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFavorite(item.id);
                    }}
                    className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2.5 rounded-full hover:bg-white transition-colors shadow-lg"
                  >
                    <Heart
                      className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-900"
                        }`}
                      strokeWidth={2.5}
                    />
                  </button>

                  {/* Trending Badge */}
                  {parseInt(item.trending) > 80 && (
                    <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg">
                      <span className="text-xs font-bold text-gray-900">
                        🔥 {item.trending}
                      </span>
                    </div>
                  )}
                </div>

                {/* Content Section */}
                <div className="p-5 flex-1 flex flex-col">
                  <div className="mb-3">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {item.name}
                    </h3>
                    <p className="text-xs text-gray-500 capitalize">{item.category}</p>
                  </div>

                  {/* AI Reason */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {item.reason}
                    </p>
                  </div>

                  {/* Pairs With */}
                  <div className="mb-4">
                    <p className="text-xs font-bold text-gray-900 mb-2">
                      Pairs with:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.pairsWith.map((pair) => (
                        <span
                          key={pair}
                          className="text-[10px] px-2 py-1 bg-gray-100 text-gray-700 rounded-lg font-medium"
                        >
                          {pair}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-500">Price</p>
                      <p className="text-xl font-black text-gray-900">
                        ₹{item.price.toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(item.id);
                      }}
                      className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${inCart
                        ? "bg-gray-100 text-gray-900 hover:bg-gray-200"
                        : "bg-gray-900 text-white hover:bg-gray-800 shadow-lg"
                        }`}
                    >
                      {inCart ? (
                        <>
                          <X className="w-4 h-4" strokeWidth={2.5} />
                          Remove
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" strokeWidth={2.5} />
                          Add
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Load More */}
        {hasMore && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center mb-16"
          >
            <button
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="flex items-center gap-2 px-8 py-4 bg-white border-2 border-gray-200 rounded-2xl text-gray-900 font-bold hover:border-gray-900 hover:shadow-lg transition-all"
            >
              <Plus className="w-5 h-5" strokeWidth={2.5} />
              Load More Items
            </button>
          </motion.div>
        )}

        {/* Complete the Look Bundles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <div className="mb-8">
            <h2 className="text-3xl font-black text-gray-900 mb-2">Complete the Look</h2>
            <p className="text-sm text-gray-500">Curated outfit bundles with exclusive savings</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {OUTFIT_BUNDLES.map((bundle, index) => (
              <motion.div
                key={bundle.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-gray-100 rounded-3xl p-6 hover:shadow-xl hover:shadow-gray-100/50 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{bundle.name}</h3>
                    <p className="text-xs text-gray-500">{bundle.items.length} items included</p>
                  </div>
                  <div className="bg-gray-900 text-white px-3 py-1.5 rounded-full shadow-lg">
                    <span className="text-xs font-bold">Save ₹{bundle.savings}</span>
                  </div>
                </div>

                {/* Bundle Images */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {bundle.images.map((img, idx) => (
                    <div key={idx} className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gray-100">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>

                {/* Items List */}
                <div className="mb-4 space-y-2">
                  {bundle.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-gray-900" strokeWidth={2.5} />
                      {item}
                    </div>
                  ))}
                </div>

                {/* Pricing */}
                <div className="flex items-end justify-between pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500 line-through">₹{bundle.originalPrice.toLocaleString()}</p>
                    <p className="text-2xl font-black text-gray-900">₹{bundle.bundlePrice.toLocaleString()}</p>
                  </div>
                  <button className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl hover:bg-gray-800 transition-colors font-bold shadow-lg">
                    <ShoppingBag className="w-4 h-4" strokeWidth={2.5} />
                    Add Bundle
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recently Viewed */}
        {recentItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2 mb-6">
              <Eye className="w-6 h-6 text-gray-900" strokeWidth={2.5} />
              <h2 className="text-2xl font-black text-gray-900">Recently Viewed</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {recentItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
                  onClick={() => handleViewItem(item.id)}
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-bold text-gray-900 truncate">{item.name}</h3>
                    <p className="text-xs text-gray-500">₹{item.price.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Floating Cart */}
        <AnimatePresence>
          {cart.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-4 z-50"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={2.5} />
              <span className="font-bold">{cart.length} items in cart</span>
              <button className="bg-white text-gray-900 px-6 py-2.5 rounded-full text-sm font-bold hover:bg-gray-100 transition-colors">
                View Cart
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
