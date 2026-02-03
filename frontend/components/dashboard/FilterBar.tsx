"use client";

import { motion } from "framer-motion";
import { Filter, SlidersHorizontal } from "lucide-react";

interface FilterBarProps {
    categories: string[];
    activeCategory: string;
    onCategoryChange: (cat: string) => void;
}

export function FilterBar({ categories, activeCategory, onCategoryChange }: FilterBarProps) {
    return (
        <div className="flex items-center gap-4 py-4 overflow-x-auto no-scrollbar">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shrink-0">
                <Filter className="w-4 h-4" />
                Filters
            </button>

            <div className="h-6 w-[1px] bg-gray-200 shrink-0"></div>

            <div className="flex gap-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => onCategoryChange(cat)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all whitespace-nowrap ${activeCategory === cat
                            ? 'bg-gray-900 border-gray-900 text-white'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-900'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="ml-auto hidden md:block">
                <button className="p-2 text-gray-400 hover:text-gray-700 transition-colors">
                    <SlidersHorizontal className="w-5 h-5" />
                </button>
            </div>
        </div>
    )
}
