"use client";

import { useState } from "react";
import { Search, Bell, Plus, ShoppingCart, Sparkles } from "lucide-react";
import { AddItemModal } from "@/components/dashboard/AddItemModal";
import { supabase } from "@/lib/supabase";
import { usePathname } from "next/navigation";

export function Header() {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const pathname = usePathname();


    // Determine which elements to show based on current page
    const isHomePage = pathname === "/home";
    const isStylistPage = pathname === "/stylist";
    const isWardrobePage = pathname === "/wardrobe";
    const isPlannerPage = pathname === "/planner";
    const isShopPage = pathname === "/shop";

    // Show search on: Home, Wardrobe, Shop
    const showSearch = isHomePage || isWardrobePage || isShopPage;

    // Show Add Item on: Home, Wardrobe, Planner
    const showAddItem = isHomePage || isWardrobePage || isPlannerPage;

    // Show Cart on: Shop
    const showCart = isShopPage;

    return (
        <>
            <header className="sticky top-0 z-30 flex items-center justify-between py-4 bg-white/90 backdrop-blur-xl border-b border-gray-100 px-6 md:px-8 shadow-sm">
                {/* Search - Context Aware */}
                {showSearch && (
                    <div className="relative flex-1 max-w-md hidden md:block">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" strokeWidth={2.5} />
                        <input
                            type="text"
                            placeholder={
                                isShopPage
                                    ? "Search products, brands..."
                                    : "Search items, brands, or styles..."
                            }
                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 pl-12 pr-4 text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:bg-white transition-all"
                        />
                    </div>
                )}

                {/* Spacer for pages without search */}
                {!showSearch && <div className="flex-1"></div>}

                {/* Right Actions */}
                <div className="flex items-center gap-3 ml-auto">
                    {/* Context-Aware Primary Action */}
                    {showAddItem && (
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg hover:shadow-xl"
                        >
                            <Plus className="w-5 h-5" strokeWidth={2.5} />
                            <span className="hidden sm:inline">
                                {isPlannerPage ? "Schedule" : "Add Item"}
                            </span>
                        </button>
                    )}

                    {/* Shop Cart */}
                    {showCart && (
                        <button className="relative p-3 rounded-2xl bg-gray-900 text-white hover:bg-gray-800 transition-all shadow-lg">
                            <ShoppingCart className="w-5 h-5" strokeWidth={2.5} />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                                3
                            </span>
                        </button>
                    )}

                    {/* Notifications */}
                    <button className="relative p-3 rounded-2xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all">
                        <Bell className="w-5 h-5" strokeWidth={2.5} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                    </button>


                </div>
            </header>

            <AddItemModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />
        </>
    );
}
