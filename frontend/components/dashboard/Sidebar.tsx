"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, 
  Sparkles, 
  Shirt, 
  Calendar, 
  ShoppingBag, 
  LogOut, 
  User, 
  ChevronRight,
  X
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useState, useEffect } from "react";

const NAV_ITEMS = [
  { name: "Home", href: "/home", icon: Home },
  { name: "AI Stylist", href: "/stylist", icon: Sparkles },
  { name: "My Wardrobe", href: "/wardrobe", icon: Shirt },
  { name: "Planner", href: "/planner", icon: Calendar },
  { name: "AI Shop", href: "/shop", icon: ShoppingBag },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState("Guest");
  const [userEmail, setUserEmail] = useState("");
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchUserName();
  }, []);

  const fetchUserName = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserName(user.user_metadata?.full_name || user.email?.split('@')[0] || "User");
        setUserEmail(user.email || "");
      }
    } catch (err) {
      console.error("Error fetching user:", err);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <>
      <aside className="fixed left-0 top-0 h-full w-20 lg:w-72 bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 flex flex-col z-40 hidden md:flex shadow-sm">
        {/* Logo Section */}
        <div className="p-6 pb-8">
          <Link href="/home" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gray-900 rounded-2xl blur-md opacity-20 group-hover:opacity-30 transition-opacity"></div>
              <div className="relative w-12 h-12 rounded-2xl overflow-hidden shadow-lg border border-gray-200 group-hover:scale-105 transition-transform">
                <img src="/logo.jpeg" alt="Valluge" className="w-full h-full object-cover" />
              </div>
            </div>
            
            <div className="hidden lg:block">
              <div className="text-2xl font-black text-gray-900 tracking-tight leading-none">
                VALLUGE
              </div>
              <div className="text-xs font-bold text-gray-400 tracking-wider mt-0.5">
                AI WARDROBE
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link key={item.name} href={item.href} className="block relative group">
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-gray-900 rounded-2xl shadow-lg"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <div className={`flex items-center justify-between px-5 py-4 rounded-2xl transition-all relative z-10 ${
                  isActive
                    ? 'text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}>
                  <div className="flex items-center gap-4">
                    <Icon 
                      className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} 
                      strokeWidth={2.5}
                    />
                    <span className={`font-bold text-sm hidden lg:block ${
                      isActive ? 'text-white' : 'text-gray-900'
                    }`}>
                      {item.name}
                    </span>
                  </div>
                  {isActive && (
                    <ChevronRight 
                      className="w-4 h-4 text-white/70 hidden lg:block" 
                      strokeWidth={2.5}
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 space-y-3">
          {/* User Profile Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative shrink-0">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-700 rounded-full blur-sm opacity-30"></div>
                <div className="relative w-11 h-11 bg-gradient-to-br from-gray-900 to-gray-700 rounded-full flex items-center justify-center text-white font-black text-base shadow-lg">
                  {userName.charAt(0).toUpperCase()}
                </div>
              </div>
              
              <div className="hidden lg:block overflow-hidden flex-1">
                <p className="text-sm font-bold text-gray-900 truncate">{userName}</p>
                <p className="text-xs text-gray-500 truncate">{userEmail}</p>
              </div>
            </div>
            
            <Link
              href="/profile"
              className="hidden lg:flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 hover:bg-gray-100 hover:border-gray-300 transition-all group"
            >
              <User className="w-4 h-4" strokeWidth={2.5} />
              View Profile
            </Link>
          </div>

          {/* Sign Out Button */}
          <button
            onClick={() => setShowSignOutModal(true)}
            className="flex items-center justify-center lg:justify-start gap-3 px-5 py-3.5 text-gray-600 hover:text-red-600 w-full hover:bg-red-50 rounded-2xl transition-all group border border-transparent hover:border-red-100"
          >
            <LogOut className="w-5 h-5 group-hover:text-red-600" strokeWidth={2.5} />
            <span className="font-bold text-sm hidden lg:block">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Sign Out Confirmation Modal */}
      <AnimatePresence>
        {showSignOutModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSignOutModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl"
            >
              <button
                onClick={() => setShowSignOutModal(false)}
                className="absolute top-6 right-6 p-2 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" strokeWidth={2.5} />
              </button>

              <div className="text-center">
                <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <LogOut className="w-8 h-8 text-white" strokeWidth={2.5} />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">
                  Sign Out?
                </h2>
                <p className="text-gray-600 font-medium mb-8">
                  Are you sure you want to sign out of your account?
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowSignOutModal(false)}
                    className="flex-1 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSignOut}
                    disabled={isLoading}
                    className="flex-1 px-6 py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-bold transition-all shadow-lg disabled:opacity-50"
                  >
                    {isLoading ? "Signing out..." : "Sign Out"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
