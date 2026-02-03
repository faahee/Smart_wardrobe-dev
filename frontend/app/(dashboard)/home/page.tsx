"use client";

import { motion } from "framer-motion";
import { Cloud, MapPin, MoreHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

// Mock Data for Today's Outfit
const TODAYS_OUTFIT = {
    id: 1,
    date: new Date(),
    occasion: "Office Meeting",
    title: "Office Meeting",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
    weather: "Partly Sunny",
    temperature: 26,
    location: "Your Location",
    colors: ["#E8DCC8", "#D4A574", "#8B7355", "#F5F1E8"],
    description: "Why this outfit?",
    reasons: [
        "Office-friendly",
        "Smart casual",
        "Light & airy colors",
        "Weather appropriate"
    ]
};

// Mock Data for Style Stories
const STYLE_STORIES = [
    {
        id: 1,
        name: "Sarah C.",
        location: "Brooklyn, UK",
        tag: "#Office",
        image: "https://i.pravatar.cc/150?u=a042581f4e29026024d"
    },
    {
        id: 2,
        name: "James Wilson",
        location: "Toronto, CA",
        tag: "#Business Lunch",
        image: "https://i.pravatar.cc/150?u=a04258114e29026302d"
    },
    {
        id: 3,
        name: "Olivia M.",
        location: "San Diego, CA",
        tag: "#Casual & Chic",
        image: "https://i.pravatar.cc/150?u=a042581f4e29026024e"
    }
];

export default function HomePage() {
    const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
    const today = new Date();
    const formattedDate = today.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Greeting Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Good Morning, Fahmeen 👋
                    </h1>
                    <p className="text-gray-600">
                        Here's your outfit for today, curated by your AI stylist.
                    </p>
                </motion.div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Today's Outfit - Main Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="lg:col-span-1"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Today's Outfit</h2>
                            <button className="text-gray-400 hover:text-gray-900">
                                <MoreHorizontal className="w-5 h-5" strokeWidth={2} />
                            </button>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                            {/* Outfit Image */}
                            <div className="relative aspect-[3/4] bg-gray-100">
                                <img
                                    src={TODAYS_OUTFIT.image}
                                    alt="Today's Outfit"
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Outfit Details */}
                            <div className="p-4">
                                {/* Occasion Badge */}
                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full mb-3">
                                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                    <span className="text-xs font-medium text-gray-900">{TODAYS_OUTFIT.occasion}</span>
                                </div>

                                {/* Title */}
                                <h3 className="text-lg font-bold text-gray-900 mb-3">{TODAYS_OUTFIT.title}</h3>

                                {/* Weather & Location */}
                                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200 text-sm">
                                    <div className="flex items-center gap-1.5">
                                        <Cloud className="w-4 h-4 text-gray-500" strokeWidth={2} />
                                        <span className="text-gray-700">{TODAYS_OUTFIT.weather}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-gray-900">{TODAYS_OUTFIT.temperature}°C</span>
                                    </div>
                                </div>

                                {/* Color Palette */}
                                <div className="mb-4">
                                    <p className="text-xs text-gray-600 mb-2">Color Palette</p>
                                    <div className="flex items-center gap-2">
                                        {TODAYS_OUTFIT.colors.map((color, idx) => (
                                            <div
                                                key={idx}
                                                className="w-6 h-6 rounded-lg border border-gray-300 shadow-sm"
                                                style={{ backgroundColor: color }}
                                                title={color}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Why This Outfit */}
                                <div className="mb-4">
                                    <h4 className="font-bold text-gray-900 mb-2 text-sm">{TODAYS_OUTFIT.description}</h4>
                                    <ul className="space-y-1">
                                        {TODAYS_OUTFIT.reasons.map((reason, idx) => (
                                            <li key={idx} className="flex items-center gap-2 text-gray-700 text-xs">
                                                <div className="w-1 h-1 bg-gray-900 rounded-full"></div>
                                                {reason}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2 mb-3">
                                    <Link
                                        href={`/planner?date=${formattedDate}`}
                                        className="flex-1 bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm"
                                    >
                                        Wear this
                                    </Link>
                                    <button className="flex-1 border border-gray-300 text-gray-900 font-semibold py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                                        Regenerate
                                    </button>
                                </div>

                                {/* Save for later */}
                                <button className="text-gray-600 text-sm font-medium hover:text-gray-900">
                                    Save for later
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    {/* Style Stories - Sidebar */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Style Stories</h2>
                            <button className="text-gray-400 hover:text-gray-900">
                                <MoreHorizontal className="w-5 h-5" strokeWidth={2} />
                            </button>
                        </div>

                        {/* Stories Grid */}
                        <div className="grid grid-cols-3 gap-3 mb-4">
                            {STYLE_STORIES.map((story, idx) => (
                                <motion.div
                                    key={story.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.15 + idx * 0.05 }}
                                    className="group cursor-pointer"
                                >
                                    <div className="relative aspect-square bg-gray-200 rounded-xl overflow-hidden mb-2">
                                        <img
                                            src={`https://images.unsplash.com/photo-${1515886657613 + idx}?q=80&w=200&auto=format&fit=crop`}
                                            alt={story.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                        />
                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                                    </div>
                                    <h4 className="font-semibold text-sm text-gray-900">{story.name}</h4>
                                    <p className="text-xs text-gray-600">{story.location}</p>
                                    <p className="text-xs text-gray-500 mt-1">{story.tag}</p>
                                </motion.div>
                            ))}
                        </div>

                        {/* Navigation Dots */}
                        <div className="flex gap-1 justify-center">
                            {[0, 1].map((idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentStoryIndex(idx)}
                                    className={`h-1.5 transition-all ${
                                        currentStoryIndex === idx
                                            ? "bg-gray-900 w-6"
                                            : "bg-gray-300 w-1.5"
                                    }`}
                                />
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
