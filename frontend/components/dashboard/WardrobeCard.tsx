"use client";

import { motion } from "framer-motion";
import { Edit2, Trash2, Plus, Heart, Share2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useState } from "react";

interface ItemProps {
    item: any;
    index: number;
    onEdit: (item: any) => void;
    onDelete: (id: string) => void;
}

export function WardrobeCard({ item, index, onEdit, onDelete }: ItemProps) {
    const { showToast } = useToast();
    const [isHovered, setIsHovered] = useState(false);

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete(item.id);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="group relative break-inside-avoid mb-4"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100/50">
                {/* Image Section */}
                <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
                    {item.image_url ? (
                        <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-gray-200 rounded-2xl mx-auto mb-3 flex items-center justify-center">
                                    <Plus className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-xs text-gray-400 font-medium">No Image</p>
                            </div>
                        </div>
                    )}

                    {/* Gradient Overlay on Hover */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isHovered ? 1 : 0 }}
                        className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"
                    />

                    {/* Quick Actions - Top Right */}
                    <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-4 right-4 flex flex-col gap-2"
                    >
                        <button
                            onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                            className="p-2.5 rounded-full bg-white/95 backdrop-blur-md text-gray-700 hover:text-gray-900 hover:scale-110 transition-all shadow-lg border border-white/20"
                            title="Edit"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleDelete}
                            className="p-2.5 rounded-full bg-white/95 backdrop-blur-md text-gray-700 hover:text-red-600 hover:scale-110 transition-all shadow-lg border border-white/20"
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </motion.div>

                    {/* Add to Outfit - Bottom Center */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
                        transition={{ duration: 0.3, delay: 0.05 }}
                        className="absolute inset-x-0 bottom-5 flex justify-center"
                    >
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                showToast("Added to outfit planner", "success");
                            }}
                            className="bg-white text-gray-900 px-5 py-2.5 rounded-full font-medium text-sm shadow-2xl hover:shadow-xl flex items-center gap-2 transform hover:scale-105 transition-all backdrop-blur-sm border border-gray-100"
                        >
                            <Plus className="w-4 h-4" />
                            Add to Outfit
                        </button>
                    </motion.div>

                    {/* Wear Count Badge - Top Left */}
                    {item.wear_count > 0 && (
                        <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-semibold border border-white/10">
                            {item.wear_count} {item.wear_count === 1 ? 'wear' : 'wears'}
                        </div>
                    )}
                </div>

                {/* Details Section - Refined Typography */}
                <div className="p-5">
                    <div className="flex justify-between items-start mb-2 gap-3">
                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 truncate text-base mb-0.5 leading-tight" title={item.name}>
                                {item.name}
                            </h3>
                            <p className="text-sm text-gray-500 truncate font-medium">
                                {item.brand || 'No brand'}
                            </p>
                        </div>
                        <div className="text-right shrink-0">
                            <p className="text-lg font-bold text-gray-900">₹{item.price?.toLocaleString('en-IN')}</p>
                        </div>
                    </div>

                    {/* Tags/Categories */}
                    <div className="flex flex-wrap gap-2 mt-3">
                        {item.category && (
                            <span className="px-2.5 py-1 bg-gray-50 text-gray-700 rounded-lg text-xs font-medium border border-gray-200/50">
                                {item.category}
                            </span>
                        )}
                        {item.color && (
                            <span className="px-2.5 py-1 bg-gray-50 text-gray-700 rounded-lg text-xs font-medium border border-gray-200/50">
                                {item.color}
                            </span>
                        )}
                        {item.season && (
                            <span className="px-2.5 py-1 bg-gray-50 text-gray-700 rounded-lg text-xs font-medium border border-gray-200/50">
                                {item.season}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
