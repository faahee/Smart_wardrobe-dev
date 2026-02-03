"use client";

import { useState, useCallback, useEffect } from "react";
import {
    DndContext,
    DragOverlay,
    useDroppable,
    useDraggable,
    DragEndEvent,
    useSensor,
    useSensors,
    PointerSensor,
    MouseSensor,
    TouchSensor,
    DragStartEvent,
    closestCenter,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { DraggableItem } from "@/components/outfits/DraggableItem";
import { Plus, Save, RotateCcw, Shirt, X, Loader2, Library, Layout, Trash2, Sparkles, Image as ImageIcon } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { OutfitCard } from "@/components/dashboard/OutfitCard";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/Toast";

// --- Draggable Component for Items ON THE CANVAS ---
function CanvasItem({ item, onRemove }: { item: any, onRemove: (id: string) => void }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: item.uniqueId,
        data: item,
    });

    const style = {
        transform: CSS.Translate.toString(transform) ?? undefined,
        left: item.x,
        top: item.y,
        position: 'absolute' as 'absolute',
    };

    return (
        <motion.div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: isDragging ? 0.5 : 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className={`w-36 group cursor-grab active:cursor-grabbing touch-none ${isDragging ? "z-50" : "z-10"}`}
        >
            <div className="relative">
                <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-auto drop-shadow-2xl rounded-2xl border-2 border-white hover:scale-105 transition-transform duration-200"
                />
                <button
                    onPointerDown={(e) => { e.stopPropagation(); onRemove(item.uniqueId); }}
                    className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-110 hover:bg-red-600 z-30"
                >
                    <X className="w-4 h-4" />
                </button>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {item.name}
                </div>
            </div>
        </motion.div>
    );
}

function DroppableCanvas({ children, isOver }: { children: React.ReactNode, isOver: boolean }) {
    const { setNodeRef } = useDroppable({
        id: 'canvas-zone',
    });

    return (
        <div
            ref={setNodeRef}
            className={`flex-1 flex flex-col rounded-3xl relative overflow-hidden transition-all duration-300 ${isOver
                    ? 'bg-gradient-to-br from-gray-50 to-white border-2 border-gray-900 shadow-2xl'
                    : 'bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200/50 shadow-lg'
                }`}
        >
            {/* Grid Pattern Background */}
            <div className="absolute inset-0 opacity-[0.03]" style={{
                backgroundImage: `radial-gradient(circle, #000 1px, transparent 1px)`,
                backgroundSize: '20px 20px'
            }} />
            {children}
        </div>
    );
}

// --- Main Page Component ---
export function OutfitPlanner() {
    const { showToast } = useToast();
    const [mounted, setMounted] = useState(false);
    const [view, setView] = useState<'planner' | 'library'>('planner');
    const [activeCategory, setActiveCategory] = useState("All");
    const [canvasItems, setCanvasItems] = useState<any[]>([]);
    const [activeDragItem, setActiveDragItem] = useState<any>(null);
    const [wardrobeItems, setWardrobeItems] = useState<any[]>([]);
    const [savedOutfits, setSavedOutfits] = useState<any[]>([]);
    const [isLoadingWardrobe, setIsLoadingWardrobe] = useState(true);
    const [isLoadingOutfits, setIsLoadingOutfits] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [outfitName, setOutfitName] = useState("New Outfit");

    useEffect(() => {
        setMounted(true);
        fetchWardrobe();
        fetchSavedOutfits();
    }, []);

    const fetchWardrobe = async () => {
        setIsLoadingWardrobe(true);
        try {
            const { data, error } = await supabase
                .from('items')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setWardrobeItems(data || []);
        } catch (err) {
            console.error("Error fetching wardrobe:", err);
        } finally {
            setIsLoadingWardrobe(false);
        }
    };

    const fetchSavedOutfits = async () => {
        setIsLoadingOutfits(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            const { data, error } = await supabase
                .from('outfits')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSavedOutfits(data || []);
        } catch (err) {
            console.error("Error fetching outfits:", err);
        } finally {
            setIsLoadingOutfits(false);
        }
    };

    const sensors = useSensors(
        useSensor(MouseSensor),
        useSensor(TouchSensor),
        useSensor(PointerSensor)
    );

    const { isOver } = useDroppable({
        id: 'canvas-zone',
    });

    const filteredWardrobe = activeCategory === "All"
        ? wardrobeItems
        : wardrobeItems.filter(item => item.category?.toLowerCase() === activeCategory.toLowerCase());

    const handleDragStart = useCallback((event: DragStartEvent) => {
        setActiveDragItem(event.active.data.current);
    }, []);

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over, delta } = event;
        setActiveDragItem(null);

        if (!over) return;

        if (over.id === 'canvas-zone') {
            const itemData = active.data.current;
            if (!itemData) return;

            const isSidebarItem = active.id.toString().startsWith("sidebar-");

            if (isSidebarItem) {
                const newItem = {
                    ...itemData,
                    uniqueId: `canvas-${itemData.id}-${Date.now()}`,
                    x: Math.max(0, 50 + delta.x),
                    y: Math.max(0, 50 + delta.y),
                };
                setCanvasItems((prev) => [...prev, newItem]);
            } else {
                setCanvasItems((prev) => prev.map(item => {
                    if (item.uniqueId === active.id) {
                        return {
                            ...item,
                            x: (item.x || 0) + delta.x,
                            y: (item.y || 0) + delta.y
                        };
                    }
                    return item;
                }));
            }
        }
    }, []);

    const handleRemoveItem = useCallback((uniqueId: string) => {
        setCanvasItems(prev => prev.filter(i => i.uniqueId !== uniqueId));
    }, []);

    const handleSaveOutfit = async () => {
        if (canvasItems.length === 0) return;
        setIsSaving(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            const { error } = await supabase
                .from('outfits')
                .insert({
                    user_id: user.id,
                    name: outfitName,
                    items: canvasItems,
                });

            if (error) throw error;

            showToast("Look saved successfully!", "success");
            fetchSavedOutfits();
            setCanvasItems([]);
            setOutfitName("New Outfit");
        } catch (err: any) {
            showToast(err.message || "Failed to save outfit", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteOutfit = async (id: string) => {
        if (!confirm("Are you sure you want to delete this outfit?")) return;
        try {
            const { error } = await supabase.from('outfits').delete().eq('id', id);
            if (error) throw error;
            showToast("Outfit deleted", "info");
            setSavedOutfits(prev => prev.filter(o => o.id !== id));
        } catch (err: any) {
            showToast(err.message, "error");
        }
    };

    const handleRenameOutfit = async (id: string, name: string) => {
        try {
            const { error } = await supabase.from('outfits').update({ name }).eq('id', id);
            if (error) throw error;
            showToast("Name updated");
            setSavedOutfits(prev => prev.map(o => o.id === id ? { ...o, name } : o));
        } catch (err: any) {
            showToast(err.message, "error");
        }
    };

    const handleEditOutfit = (outfit: any) => {
        setCanvasItems(outfit.items);
        setOutfitName(outfit.name);
        setView('planner');
    };

    if (!mounted) return null;

    return (
        <div className="space-y-6 pb-8">
            {/* Header with View Toggle */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-1 tracking-tight">Outfit Lab</h1>
                    <p className="text-gray-600 text-base">Create and manage your perfect combinations.</p>
                </div>
                <div className="flex p-1 bg-white rounded-2xl border border-gray-200 shadow-sm">
                    <button
                        onClick={() => setView('planner')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${view === 'planner'
                                ? 'bg-gray-900 text-white shadow-md'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                    >
                        <Layout className="w-4 h-4" />
                        Planner
                    </button>
                    <button
                        onClick={() => setView('library')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${view === 'library'
                                ? 'bg-gray-900 text-white shadow-md'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                    >
                        <Library className="w-4 h-4" />
                        Library
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {view === 'planner' ? (
                    <motion.div
                        key="planner"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="h-[calc(100vh-14rem)]"
                    >
                        <DndContext
                            sensors={sensors}
                            onDragStart={handleDragStart}
                            onDragEnd={handleDragEnd}
                            collisionDetection={closestCenter}
                        >
                            <div className="h-full flex gap-5">
                                {/* LEFT: Components Sidebar */}
                                <div className="w-80 flex flex-col bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden">
                                    {/* Sidebar Header */}
                                    <div className="p-6 border-b border-gray-100 bg-gradient-to-br from-gray-50 to-white">
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="p-2 bg-gray-900 rounded-xl">
                                                <Sparkles className="w-4 h-4 text-white" />
                                            </div>
                                            <h2 className="font-bold text-gray-900 text-lg">Components</h2>
                                        </div>

                                        {/* Category Filter */}
                                        <div className="flex flex-wrap gap-2">
                                            {["All", "tops", "bottoms", "shoes", "outerwear", "dresses"].map(cat => (
                                                <button
                                                    key={cat}
                                                    onClick={() => setActiveCategory(cat)}
                                                    className={`text-xs font-medium px-3 py-1.5 rounded-lg capitalize transition-all ${activeCategory === cat
                                                            ? "bg-gray-900 text-white shadow-md"
                                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                                                        }`}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Wardrobe Items Grid */}
                                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                                        {isLoadingWardrobe ? (
                                            <div className="flex items-center justify-center py-20">
                                                <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
                                            </div>
                                        ) : filteredWardrobe.length === 0 ? (
                                            <div className="text-center py-12 text-gray-400">
                                                <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                                                <p className="text-sm font-medium">No items in {activeCategory}</p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 gap-3">
                                                {filteredWardrobe.map(item => (
                                                    <DraggableItem key={item.id} item={item} />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* RIGHT: Canvas Area */}
                                <div className="flex-1 flex flex-col">
                                    <DroppableCanvas isOver={isOver}>
                                        {/* Canvas Toolbar */}
                                        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 bg-gradient-to-b from-white/80 to-transparent backdrop-blur-sm">
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    value={outfitName}
                                                    onChange={(e) => setOutfitName(e.target.value)}
                                                    className="text-2xl font-bold text-gray-900 bg-white/50 backdrop-blur-sm border-2 border-transparent hover:border-gray-200 focus:border-gray-900 rounded-2xl px-4 py-2 outline-none transition-all"
                                                    placeholder="Untitled Look"
                                                />
                                                <p className="text-sm text-gray-500 mt-1 ml-4">Drag items from the sidebar to start designing</p>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        if (canvasItems.length > 0 && confirm("Clear canvas?")) {
                                                            setCanvasItems([]);
                                                            setOutfitName("New Outfit");
                                                        }
                                                    }}
                                                    className="p-3 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-gray-900 hover:border-gray-300 hover:shadow-md transition-all"
                                                    title="Reset Canvas"
                                                >
                                                    <RotateCcw className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={handleSaveOutfit}
                                                    disabled={isSaving || canvasItems.length === 0}
                                                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 text-white font-semibold transition-all hover:bg-gray-800 hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
                                                >
                                                    {isSaving ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Save className="w-4 h-4" />
                                                    )}
                                                    Save Look
                                                </button>
                                            </div>
                                        </div>

                                        {/* Canvas Content */}
                                        <div className="relative w-full h-full pt-28">
                                            {canvasItems.length === 0 && (
                                                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 pointer-events-none">
                                                    <div className="relative">
                                                        <div className="p-12 rounded-3xl bg-gradient-to-br from-gray-100 to-gray-50 border-2 border-dashed border-gray-200 mb-6">
                                                            <Shirt className="w-20 h-20 opacity-20" />
                                                        </div>
                                                        <div className="absolute -top-2 -right-2 p-3 bg-white rounded-full border border-gray-200 shadow-lg">
                                                            <Sparkles className="w-5 h-5 text-gray-400" />
                                                        </div>
                                                    </div>
                                                    <p className="text-lg font-semibold text-gray-400 tracking-wide">STUDIO CANVAS</p>
                                                    <p className="text-sm text-gray-400 mt-2">Start building your perfect look</p>
                                                </div>
                                            )}

                                            <AnimatePresence>
                                                {canvasItems.map(item => (
                                                    <CanvasItem
                                                        key={item.uniqueId}
                                                        item={item}
                                                        onRemove={handleRemoveItem}
                                                    />
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    </DroppableCanvas>
                                </div>

                                {/* Drag Overlay */}
                                <DragOverlay dropAnimation={null}>
                                    {activeDragItem ? (
                                        <div className="w-32 opacity-70 cursor-grabbing pointer-events-none rotate-6 scale-110">
                                            <img
                                                src={activeDragItem.image_url}
                                                alt={activeDragItem.name}
                                                className="w-full h-auto drop-shadow-2xl rounded-2xl border-2 border-white"
                                            />
                                        </div>
                                    ) : null}
                                </DragOverlay>
                            </div>
                        </DndContext>
                    </motion.div>
                ) : (
                    <motion.div
                        key="library"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="min-h-[calc(100vh-14rem)]"
                    >
                        {isLoadingOutfits ? (
                            <div className="flex items-center justify-center py-32">
                                <div className="text-center">
                                    <Loader2 className="w-12 h-12 text-gray-400 animate-spin mx-auto mb-4" />
                                    <p className="text-gray-500 font-medium">Loading your collection...</p>
                                </div>
                            </div>
                        ) : savedOutfits.length === 0 ? (
                            <div className="text-center py-32 bg-gradient-to-br from-white to-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                                <div className="relative inline-block mb-6">
                                    <div className="p-8 rounded-3xl bg-gray-100 inline-flex">
                                        <Library className="w-16 h-16 text-gray-300" />
                                    </div>
                                    <div className="absolute -top-2 -right-2 p-2 bg-white rounded-full border border-gray-200 shadow-lg">
                                        <Sparkles className="w-4 h-4 text-gray-400" />
                                    </div>
                                </div>
                                <h3 className="text-3xl font-bold text-gray-900 mb-3">No Saved Looks Yet</h3>
                                <p className="text-gray-600 mb-8 max-w-md mx-auto text-lg">
                                    Your masterpiece awaits. Create your first outfit combination and save it here.
                                </p>
                                <button
                                    onClick={() => setView('planner')}
                                    className="px-8 py-4 bg-gray-900 rounded-2xl text-white font-semibold hover:bg-gray-800 hover:shadow-xl transition-all inline-flex items-center gap-2"
                                >
                                    <Layout className="w-5 h-5" />
                                    Open Planner
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                {savedOutfits.map(outfit => (
                                    <OutfitCard
                                        key={outfit.id}
                                        outfit={outfit}
                                        onDelete={handleDeleteOutfit}
                                        onRename={handleRenameOutfit}
                                        onEdit={handleEditOutfit}
                                        onSchedule={() => { }}
                                    />
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
