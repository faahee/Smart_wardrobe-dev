"use client";

import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { motion } from "framer-motion";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 selection:bg-gray-200">
            <Sidebar />

            {/* Main Content Area (Offset by Sidebar width) */}
            <div className="md:ml-20 lg:ml-72 min-h-screen flex flex-col relative overflow-x-hidden">
                <Header />

                <main className="flex-1 relative p-6 md:p-8">
                    <div className="relative z-10 transition-all">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {children}
                        </motion.div>
                    </div>
                </main>
            </div>
        </div>
    );
}
