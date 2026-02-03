"use client";


import { useState, useEffect } from "react";
import { WardrobeCard } from "@/components/dashboard/WardrobeCard";
import { OutfitCard } from "@/components/dashboard/OutfitCard";
import { AddItemModal } from "@/components/dashboard/AddItemModal";
import {
  Shirt,
  Loader2,
  Plus,
  Search,
  TrendingUp,
  Package,
  Flame,
  Sparkles,
  Grid3x3,
  LayoutGrid,
  IndianRupee,
  Layers,
  Calendar,
  Trash2,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/components/ui/Toast";
import Link from "next/link";


const CATEGORIES = ["All", "tops", "bottoms", "outerwear", "dresses", "shoes", "accessories"];
const QUICK_FILTERS = ["All Items", "Most Worn", "Never Worn", "Recently Added"];


export default function WardrobePage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"items" | "looks">("items");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeQuickFilter, setActiveQuickFilter] = useState("All Items");
  const [items, setItems] = useState<any[]>([]);
  const [outfits, setOutfits] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [gridSize, setGridSize] = useState<"medium" | "large">("medium");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string, name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);


  const fetchItems = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;


      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });


      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error("Error fetching items:", err);
      showToast("Failed to load items", "error");
    }
  };


  const fetchOutfits = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;


      const { data, error } = await supabase
        .from('outfits')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });


      if (error) throw error;
      setOutfits(data || []);
    } catch (err) {
      console.error("Error fetching outfits:", err);
      showToast("Failed to load outfits", "error");
    }
  };


  const initData = async () => {
    setIsLoading(true);
    await Promise.all([fetchItems(), fetchOutfits()]);
    setIsLoading(false);
  };


  useEffect(() => {
    initData();
  }, []);


  const filteredItems = items.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category?.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = !searchQuery ||
      item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand?.toLowerCase().includes(searchQuery.toLowerCase());


    let matchesQuickFilter = true;
    if (activeQuickFilter === "Most Worn") {
      matchesQuickFilter = (item.wear_count || 0) > 5;
    } else if (activeQuickFilter === "Never Worn") {
      matchesQuickFilter = (item.wear_count || 0) === 0;
    } else if (activeQuickFilter === "Recently Added") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      matchesQuickFilter = new Date(item.created_at) > weekAgo;
    }


    return matchesCategory && matchesSearch && matchesQuickFilter;
  });


  const filteredOutfits = outfits.filter(outfit =>
    !searchQuery || outfit.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );


  const totalValue = items.reduce((sum, item) => sum + (item.price || 0), 0);
  const totalWears = items.reduce((sum, item) => sum + (item.wear_count || 0), 0);
  const costPerWear = totalWears > 0 ? Math.round(totalValue / totalWears) : 0;
  const neverWornCount = items.filter(item => (item.wear_count || 0) === 0).length;


  const mostWornItem = items.length > 0
    ? items.reduce((max, item) => ((item.wear_count || 0) > (max.wear_count || 0) ? item : max), items[0])
    : null;


  const handleEdit = (item: any) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };


  const handleDelete = async (id: string) => {
    const item = items.find(i => i.id === id);
    setItemToDelete({ id, name: item?.name || "this item" });
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const { error } = await supabase.from('items').delete().eq('id', itemToDelete.id);
      if (error) throw error;
      showToast("Item removed from wardrobe");
      fetchItems();
      setShowDeleteModal(false);
      setItemToDelete(null);
    } catch (err: any) {
      showToast("Failed to delete item", "error");
    } finally {
      setIsDeleting(false);
    }
  };


  const handleDeleteOutfit = async (id: string) => {
    if (!confirm("Are you sure you want to delete this look?")) return;
    try {
      const { error } = await supabase.from('outfits').delete().eq('id', id);
      if (error) throw error;
      showToast("Look deleted");
      fetchOutfits();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };


  const handleRenameOutfit = async (id: string, name: string) => {
    const newName = prompt("Enter new name:", name);
    if (!newName || newName === name) return;
    try {
      const { error } = await supabase.from('outfits').update({ name: newName }).eq('id', id);
      if (error) throw error;
      showToast("Name updated");
      fetchOutfits();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };


  const handleAddClick = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };


  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
          <Shirt className="w-8 h-8 text-gray-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-gray-500 font-medium mt-6">Loading your collection...</p>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Main Grid: Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Content (3 columns) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Header with Tabs */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">
                    My Wardrobe
                  </h1>
                  <p className="text-sm text-gray-500">
                    Manage your collection and track your style journey.
                  </p>
                </div>


                <button
                  onClick={handleAddClick}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors shadow-lg shrink-0"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  <span className="font-bold text-sm">Add Item</span>
                </button>
              </div>


              {/* Fixed Tab Switcher */}
              <div className="inline-flex p-1 bg-white rounded-xl border border-gray-200 shadow-sm">
                <button
                  onClick={() => setActiveTab("items")}
                  className={`relative flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === "items"
                      ? "text-white"
                      : "text-gray-600 hover:text-gray-900"
                    }`}
                >
                  {activeTab === "items" && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gray-900 rounded-lg shadow-md"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <Shirt className="w-4 h-4 relative z-10" strokeWidth={2.5} />
                  <span className="relative z-10">Items</span>
                  <span className={`relative z-10 px-1.5 py-0.5 rounded text-xs font-bold ${activeTab === "items"
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600"
                    }`}>
                    {items.length}
                  </span>
                </button>


                <button
                  onClick={() => setActiveTab("looks")}
                  className={`relative flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === "looks"
                      ? "text-white"
                      : "text-gray-600 hover:text-gray-900"
                    }`}
                >
                  {activeTab === "looks" && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gray-900 rounded-lg shadow-md"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <Layers className="w-4 h-4 relative z-10" strokeWidth={2.5} />
                  <span className="relative z-10">Looks</span>
                  <span className={`relative z-10 px-1.5 py-0.5 rounded text-xs font-bold ${activeTab === "looks"
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600"
                    }`}>
                    {outfits.length}
                  </span>
                </button>
              </div>
            </motion.div>


            {/* Search & Filters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" strokeWidth={2.5} />
                <input
                  type="text"
                  placeholder={activeTab === 'items' ? 'Search items...' : 'Search looks...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all shadow-sm"
                />
              </div>


              {/* Filters for Items */}
              {activeTab === "items" && (
                <>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_FILTERS.map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setActiveQuickFilter(filter)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeQuickFilter === filter
                            ? "bg-gray-900 text-white shadow-md"
                            : "bg-white text-gray-600 border border-gray-200 hover:border-gray-900"
                          }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>


                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeCategory === cat
                            ? "bg-gray-900 text-white shadow-md"
                            : "bg-white text-gray-600 border border-gray-200 hover:border-gray-900"
                          }`}
                      >
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </button>
                    ))}
                  </div>
                </>
              )}


              {/* Results & Grid Toggle */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  <span className="font-bold text-gray-900">
                    {activeTab === 'items' ? filteredItems.length : filteredOutfits.length}
                  </span> {activeTab === 'items' ? 'items' : 'looks'}
                </p>


                <div className="flex gap-2">
                  <button
                    onClick={() => setGridSize("medium")}
                    className={`p-2 rounded-lg transition-all ${gridSize === "medium"
                        ? "bg-gray-900 text-white"
                        : "bg-white text-gray-600 border border-gray-200 hover:border-gray-900"
                      }`}
                  >
                    <Grid3x3 className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => setGridSize("large")}
                    className={`p-2 rounded-lg transition-all ${gridSize === "large"
                        ? "bg-gray-900 text-white"
                        : "bg-white text-gray-600 border border-gray-200 hover:border-gray-900"
                      }`}
                  >
                    <LayoutGrid className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </motion.div>


            {/* Grid Content */}
            <AnimatePresence mode="wait">
              {activeTab === "items" ? (
                <motion.div
                  key="items"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {filteredItems.length > 0 ? (
                    <div className={`grid gap-4 ${gridSize === "large"
                        ? "grid-cols-1 sm:grid-cols-2"
                        : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
                      }`}>
                      {filteredItems.map((item, index) => (
                        <WardrobeCard
                          key={item.id}
                          item={item}
                          index={index}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                      <Shirt className="w-12 h-12 text-gray-300 mb-4" strokeWidth={2} />
                      <h3 className="text-lg font-bold text-gray-900 mb-2">No items found</h3>
                      <button
                        onClick={handleAddClick}
                        className="mt-4 px-5 py-2.5 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-800"
                      >
                        Add First Item
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="looks"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {filteredOutfits.length > 0 ? (
                    <div className={`grid gap-4 ${gridSize === "large"
                        ? "grid-cols-1 sm:grid-cols-2"
                        : "grid-cols-2 sm:grid-cols-3"
                      }`}>
                      {filteredOutfits.map((outfit) => (
                        <OutfitCard
                          key={outfit.id}
                          outfit={outfit}
                          onDelete={handleDeleteOutfit}
                          onRename={handleRenameOutfit}
                          onEdit={() => showToast("Edit in AI Stylist", "info")}
                          onSchedule={() => (window.location.href = "/planner")}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                      <Sparkles className="w-12 h-12 text-gray-300 mb-4" strokeWidth={2} />
                      <h3 className="text-lg font-bold text-gray-900 mb-2">No looks yet</h3>
                      <Link
                        href="/stylist"
                        className="mt-4 px-5 py-2.5 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-800"
                      >
                        Go to AI Stylist
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>


          {/* Right Sidebar (1 column) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <h3 className="text-sm font-bold text-gray-900 px-1">Quick Stats</h3>

            {activeTab === "items" ? (
              <>
                {/* Total Items */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gray-900 rounded-xl">
                      <Package className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-2xl font-black text-gray-900">{items.length}</p>
                      <p className="text-xs text-gray-500">Total Items</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-600">
                      <span className="font-bold text-gray-900">{neverWornCount}</span> never worn
                    </p>
                  </div>
                </div>


                {/* Total Value */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gray-900 rounded-xl">
                      <IndianRupee className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-2xl font-black text-gray-900">₹{(totalValue / 1000).toFixed(0)}K</p>
                      <p className="text-xs text-gray-500">Total Value</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-600">
                      Avg: <span className="font-bold text-gray-900">₹{items.length > 0 ? Math.round(totalValue / items.length) : 0}</span>
                    </p>
                  </div>
                </div>


                {/* Total Wears */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gray-900 rounded-xl">
                      <TrendingUp className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-2xl font-black text-gray-900">{totalWears}</p>
                      <p className="text-xs text-gray-500">Total Wears</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-600">
                      <span className="font-bold text-gray-900">₹{costPerWear}</span> / wear
                    </p>
                  </div>
                </div>


                {/* Most Worn */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl p-4 hover:shadow-lg transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-white/10 rounded-xl">
                      <Flame className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-xs text-white/70">Most Worn</p>
                      <p className="text-sm font-bold truncate">{mostWornItem?.name || "N/A"}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/20">
                    <p className="text-xs text-white/70">
                      {mostWornItem?.wear_count || 0} wears
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Looks Stats */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gray-900 rounded-xl">
                      <Layers className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-2xl font-black text-gray-900">{outfits.length}</p>
                      <p className="text-xs text-gray-500">Saved Looks</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-600">Ready to wear</p>
                  </div>
                </div>


                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gray-900 rounded-xl">
                      <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-2xl font-black text-gray-900">{items.length}</p>
                      <p className="text-xs text-gray-500">Total Items</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-600">
                      <span className="font-bold">{Math.floor(items.length / (outfits.length || 1))}</span> / look
                    </p>
                  </div>
                </div>


                <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl p-4 hover:shadow-lg transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-white/10 rounded-xl">
                      <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-xs text-white/70">AI Powered</p>
                      <p className="text-sm font-bold">Create More</p>
                    </div>
                  </div>
                  <Link href="/stylist" className="block pt-2 border-t border-white/20">
                    <p className="text-xs text-white/70 hover:text-white">Go to AI Stylist →</p>
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>


      <AddItemModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        onSuccess={() => {
          fetchItems();
          setIsModalOpen(false);
          setEditingItem(null);
        }}
        itemToEdit={editingItem}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl"
            >
              <button
                onClick={() => setShowDeleteModal(false)}
                className="absolute top-6 right-6 p-2 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" strokeWidth={2.5} />
              </button>

              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Trash2 className="w-8 h-8 text-red-600" strokeWidth={2.5} />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">
                  Delete Item?
                </h2>
                <p className="text-gray-600 font-medium mb-2">
                  Are you sure you want to delete <span className="font-bold text-gray-900">{itemToDelete?.name}</span>?
                </p>
                <p className="text-sm text-gray-500 mb-8">
                  This action cannot be undone.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    disabled={isDeleting}
                    className="flex-1 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-all shadow-lg disabled:opacity-50"
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}