"use client";

import { motion } from "framer-motion";
import { Edit2, Trash2, Calendar, Pencil, Check, X } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

interface OutfitCardProps {
    outfit: {
        id: string;
        name: string;
        items: any[];
        created_at: string;
    };
    onDelete: (id: string) => void;
    onRename: (id: string, newName: string) => void;
    onEdit: (outfit: any) => void;
    onSchedule: (outfit: any) => void;
}

export function OutfitCard({ outfit, onDelete, onRename, onEdit, onSchedule }: OutfitCardProps) {
    const [isEditingName, setIsEditingName] = useState(false);
    const [newName, setNewName] = useState(outfit.name);

    const handleRename = () => {
        if (newName.trim() && newName !== outfit.name) {
            onRename(outfit.id, newName);
        }
        setIsEditingName(false);
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group relative bg-white border border-gray-200 rounded-3xl overflow-hidden hover:border-gray-300 hover:shadow-lg transition-all duration-300"
        >
            {/* Visual Preview (Stacked Items) */}
            <div className="aspect-square bg-gray-50 relative overflow-hidden p-6 cursor-pointer" onClick={() => onEdit(outfit)}>
                <div className="relative w-full h-full">
                    {Array.from(new Map(outfit.items.map(item => [item.id, item])).values())
                        .slice(0, 4)
                        .map((item, idx) => (
                            <motion.img
                                key={item.uniqueId || idx}
                                src={item.image_url}
                                alt=""
                                className="absolute w-2/3 h-auto drop-shadow-xl rounded-lg border border-gray-200"
                                style={{
                                    top: `${idx * 15}%`,
                                    left: `${idx * 15}%`,
                                    zIndex: outfit.items.length - idx,
                                    transform: `rotate(${idx % 2 === 0 ? '-5deg' : '5deg'})`
                                }}
                                whileHover={{ scale: 1.1, zIndex: 10, rotate: 0 }}
                            />
                        ))}
                    {outfit.items.length > 4 && (
                        <div className="absolute bottom-2 right-2 bg-gray-900 text-white text-[10px] font-black px-2 py-1 rounded-full z-20">
                            +{outfit.items.length - 4} MORE
                        </div>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="p-5">
                <div className="flex justify-between items-start mb-1">
                    {isEditingName ? (
                        <div className="flex items-center gap-1 w-full">
                            <input
                                autoFocus
                                type="text"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                                className="bg-gray-100 border border-gray-200 rounded-lg px-2 py-1 text-sm font-bold text-gray-900 outline-none focus:border-gray-400 w-full"
                            />
                            <button onClick={handleRename} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg">
                                <Check className="w-4 h-4" />
                            </button>
                            <button onClick={() => setIsEditingName(false)} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 group/name">
                            <h3 className="text-gray-900 font-bold truncate max-w-[150px]">{outfit.name}</h3>
                            <button
                                onClick={() => setIsEditingName(true)}
                                className="opacity-0 group-hover/name:opacity-100 p-1 text-gray-400 hover:text-gray-700 transition-opacity"
                            >
                                <Edit2 className="w-3 h-3" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="text-[10px] text-gray-400 font-medium mb-4 flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(outfit.created_at), 'PPP')}
                </div>

                <div className="flex items-center justify-between gap-2 pt-4 border-t border-gray-100">
                    <button
                        onClick={() => onEdit(outfit)}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-gray-100 text-xs font-bold text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-all"
                    >
                        <Pencil className="w-3 h-3" />
                        Edit
                    </button>
                    <button
                        onClick={() => onDelete(outfit.id)}
                        className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
