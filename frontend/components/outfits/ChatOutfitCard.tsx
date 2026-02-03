"use client";

import { motion } from "framer-motion";
import { Save, RefreshCcw, Check, ArrowRight } from "lucide-react";
import { useState } from "react";

interface ChatOutfitCardProps {
    items: any[];
    onSave: () => void;
    onRefresh: () => void;
    isSaving?: boolean;
}

export function ChatOutfitCard({ items, onSave, onRefresh, isSaving = false }: ChatOutfitCardProps) {
    const [isSaved, setIsSaved] = useState(false);

    const handleSave = () => {
        onSave();
        setIsSaved(true);
    };

    if (!items || items.length === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm max-w-sm mt-2"
        >
            {/* Collage Grid */}
            <div className="grid grid-cols-2 gap-0.5 bg-gray-100 aspect-[4/3]">
                {items.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="relative bg-white overflow-hidden">
                        <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                ))}
            </div>

            {/* Content */}
            <div className="p-4">
                <div className="mb-4">
                    <h3 className="font-bold text-gray-900 text-sm mb-1">Suggested Look</h3>
                    <p className="text-xs text-gray-500">
                        {items.map(i => i.name).join(' + ')}
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handleSave}
                        disabled={isSaved || isSaving}
                        className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${isSaved
                                ? "bg-green-50 text-green-600 border border-green-100"
                                : "bg-gray-900 text-white hover:bg-gray-800 shadow-sm"
                            }`}
                    >
                        {isSaved ? (
                            <>
                                <Check className="w-3.5 h-3.5" strokeWidth={3} />
                                Saved to Wardrobe
                            </>
                        ) : (
                            <>
                                <Save className="w-3.5 h-3.5" />
                                {isSaving ? "Saving..." : "Save Look"}
                            </>
                        )}
                    </button>

                    {!isSaved && (
                        <button
                            onClick={onRefresh}
                            className="p-2.5 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                        >
                            <RefreshCcw className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
