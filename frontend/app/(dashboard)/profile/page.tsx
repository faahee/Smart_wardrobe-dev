"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User,
    Mail,
    Bell,
    Shield,
    Camera,
    Edit2,
    LogOut,
    Settings,
    Lock,
    Palette,
    ChevronRight,
    AlertTriangle,
    X
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const [userName, setUserName] = useState("User");
    const [userEmail, setUserEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showSignOutModal, setShowSignOutModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [emailError, setEmailError] = useState<string | null>(null);
    const [emailSuccess, setEmailSuccess] = useState(false);
    const router = useRouter();

    const [stats, setStats] = useState({ items: 0, outfits: 0, wears: 0 });

    useEffect(() => {
        const getUserAndStats = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Set User Info
            if (user.user_metadata?.full_name) {
                setUserName(user.user_metadata.full_name);
            } else if (user.email) {
                setUserName(user.email.split('@')[0]);
            }
            if (user.email) {
                setUserEmail(user.email);
            }

            // Fetch Stats
            const [itemsRes, outfitsRes] = await Promise.all([
                supabase.from('items').select('wear_count', { count: 'exact' }).eq('user_id', user.id),
                supabase.from('outfits').select('id', { count: 'exact', head: true }).eq('user_id', user.id)
            ]);

            const itemsCount = itemsRes.count || 0;
            const outfitsCount = outfitsRes.count || 0;

            // Calculate total wears if we have the data, otherwise query it differently if needed
            // Since specific wear_count might be needed, let's just get the sum.
            // Optimally we would use .select('wear_count') and reduce, which we can do since we need the rows for sum

            const totalWears = itemsRes.data?.reduce((sum, item) => sum + (item.wear_count || 0), 0) || 0;

            setStats({
                items: itemsCount,
                outfits: outfitsCount,
                wears: totalWears
            });
        };
        getUserAndStats();
    }, []);

    const handleSignOut = async () => {
        setIsLoading(true);
        await supabase.auth.signOut();
        router.push('/auth/login');
    };

    const handleDeleteAccount = async () => {
        setIsLoading(true);
        // Add your delete account logic here
        console.log("Deleting account...");
        setIsLoading(false);
        setShowDeleteModal(false);
    };

    const handleEmailChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setEmailError(null);
        setEmailSuccess(false);

        if (newEmail === userEmail) {
            setEmailError("New email must be different from current email");
            setIsLoading(false);
            return;
        }

        try {
            const { error } = await supabase.auth.updateUser({ email: newEmail });
            if (error) throw error;

            setEmailSuccess(true);
            setNewEmail("");
            // In a real app, Supabase sends verification emails to BOTH old and new addresses
            setTimeout(() => {
                setShowEmailModal(false);
                setEmailSuccess(false);
            }, 3000);
        } catch (err: any) {
            setEmailError(err.message || "Failed to update email");
        } finally {
            setIsLoading(false);
        }
    };

    const settingsSections = [
        {
            icon: User,
            title: "Personal Details",
            desc: "Update your name, bio, and style preferences",
            action: () => setShowEmailModal(true)
        },
        {
            icon: Bell,
            title: "Notifications",
            desc: "Manage email and push notification settings",
            action: () => console.log("Notifications")
        },
        {
            icon: Lock,
            title: "Security",
            desc: "Password, two-factor authentication, sessions",
            action: () => console.log("Security")
        },
        {
            icon: Palette,
            title: "Appearance",
            desc: "Theme, display preferences, and accessibility",
            action: () => console.log("Appearance")
        },
        {
            icon: Shield,
            title: "Privacy",
            desc: "Control who can see your profile and data",
            action: () => console.log("Privacy")
        },
        {
            icon: Settings,
            title: "Account Settings",
            desc: "Language, region, and data management",
            action: () => console.log("Account Settings")
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
            <div className="max-w-5xl mx-auto px-6 py-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <h1 className="text-5xl font-black text-gray-900 mb-3 tracking-tight">
                        Profile
                    </h1>
                    <p className="text-base text-gray-500 font-medium">
                        Manage your account and preferences
                    </p>
                </motion.div>

                {/* Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white border-2 border-gray-200 rounded-3xl p-8 md:p-10 mb-8 shadow-sm"
                >
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                        {/* Avatar */}
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-2xl border-2 border-gray-900 overflow-hidden bg-gray-100 shadow-lg">
                                <img
                                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=0A0A0A&color=FFFFFF&size=512&bold=true`}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <button className="absolute -bottom-2 -right-2 p-3 rounded-xl bg-gray-900 text-white hover:bg-gray-800 transition-all shadow-xl border-2 border-white group-hover:scale-105">
                                <Camera className="w-5 h-5" strokeWidth={2.5} />
                            </button>
                        </div>

                        {/* User Info */}
                        <div className="flex-1 text-center md:text-left">
                            <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
                                {userName}
                            </h2>
                            <p className="text-base text-gray-500 font-medium mb-1">{userEmail}</p>
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs font-bold mt-3">
                                <Shield className="w-3.5 h-3.5" strokeWidth={2.5} />
                                PRO MEMBER
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-6">
                                <button className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-bold transition-all flex items-center gap-2 shadow-lg">
                                    <Edit2 className="w-4 h-4" strokeWidth={2.5} />
                                    Edit Profile
                                </button>
                                <button className="px-5 py-2.5 bg-gray-50 hover:bg-gray-100 border-2 border-gray-200 text-gray-900 rounded-xl text-sm font-bold transition-all">
                                    Change Photo
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="grid grid-cols-3 gap-4 mb-8"
                >
                    {[
                        { label: "Items", value: stats.items.toString() },
                        { label: "Outfits", value: stats.outfits.toString() },
                        { label: "Wears", value: stats.wears.toString() }
                    ].map((stat, i) => (
                        <div key={i} className="bg-white border-2 border-gray-200 rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition-all">
                            <p className="text-3xl font-black text-gray-900 mb-1">{stat.value}</p>
                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">{stat.label}</p>
                        </div>
                    ))}
                </motion.div>

                {/* Settings Sections */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <h3 className="text-xl font-black text-gray-900 mb-4 tracking-tight">Settings</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {settingsSections.map((item, i) => (
                            <motion.button
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.05 }}
                                onClick={item.action}
                                className="flex items-center gap-4 p-5 rounded-2xl bg-white border-2 border-gray-200 text-left hover:border-gray-900 hover:shadow-lg transition-all group"
                            >
                                <div className="p-3 rounded-xl bg-gray-100 group-hover:bg-gray-900 transition-colors">
                                    <item.icon className="w-6 h-6 text-gray-900 group-hover:text-white transition-colors" strokeWidth={2.5} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-black text-gray-900 text-base mb-0.5 tracking-tight">
                                        {item.title}
                                    </div>
                                    <div className="text-sm text-gray-500 font-medium truncate">
                                        {item.desc}
                                    </div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-900 group-hover:translate-x-1 transition-all flex-shrink-0" strokeWidth={2.5} />
                            </motion.button>
                        ))}
                    </div>
                </motion.div>

                {/* Account Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-8 space-y-4"
                >
                    {/* Sign Out */}
                    <button
                        onClick={() => setShowSignOutModal(true)}
                        className="w-full flex items-center justify-between p-5 rounded-2xl bg-white border-2 border-gray-200 hover:border-gray-900 text-left transition-all group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-gray-100 group-hover:bg-gray-900 transition-colors">
                                <LogOut className="w-6 h-6 text-gray-900 group-hover:text-white transition-colors" strokeWidth={2.5} />
                            </div>
                            <div>
                                <div className="font-black text-gray-900 text-base tracking-tight">Sign Out</div>
                                <div className="text-sm text-gray-500 font-medium">Log out of your account</div>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-900 group-hover:translate-x-1 transition-all" strokeWidth={2.5} />
                    </button>

                    {/* Danger Zone */}
                    <div className="p-6 rounded-2xl border-2 border-red-500 bg-red-50">
                        <h3 className="text-lg font-black text-red-600 mb-2 tracking-tight flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5" strokeWidth={2.5} />
                            Danger Zone
                        </h3>
                        <p className="text-red-700 text-sm font-medium mb-4">
                            Permanently delete your account and all associated data. This action cannot be undone.
                        </p>
                        <button
                            onClick={() => setShowDeleteModal(true)}
                            className="px-6 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg"
                        >
                            Delete Account
                        </button>
                    </div>
                </motion.div>
            </div>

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

            {/* Delete Account Confirmation Modal */}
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
                                <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                    <AlertTriangle className="w-8 h-8 text-white" strokeWidth={2.5} />
                                </div>
                                <h2 className="text-3xl font-black text-red-600 mb-3 tracking-tight">
                                    Delete Account?
                                </h2>
                                <p className="text-gray-600 font-medium mb-2">
                                    This will permanently delete your account and all associated data including:
                                </p>
                                <ul className="text-left text-sm font-medium text-gray-700 mb-6 space-y-1 bg-red-50 rounded-xl p-4">
                                    <li>• All wardrobe items and photos</li>
                                    <li>• Saved outfits and combinations</li>
                                    <li>• Style preferences and history</li>
                                    <li>• Account settings and data</li>
                                </ul>
                                <p className="text-red-600 font-bold text-sm mb-8">
                                    This action cannot be undone!
                                </p>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowDeleteModal(false)}
                                        className="flex-1 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleDeleteAccount}
                                        disabled={isLoading}
                                        className="flex-1 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-all shadow-lg disabled:opacity-50"
                                    >
                                        {isLoading ? "Deleting..." : "Delete Forever"}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Email Change Modal */}
            <AnimatePresence>
                {showEmailModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => !isLoading && setShowEmailModal(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl"
                        >
                            <button
                                onClick={() => setShowEmailModal(false)}
                                className="absolute top-6 right-6 p-2 rounded-xl hover:bg-gray-100 transition-colors"
                                disabled={isLoading}
                            >
                                <X className="w-5 h-5 text-gray-500" strokeWidth={2.5} />
                            </button>

                            <div className="text-center">
                                <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                    <Mail className="w-8 h-8 text-white" strokeWidth={2.5} />
                                </div>
                                <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
                                    Change Email
                                </h2>
                                <p className="text-gray-600 font-medium mb-8">
                                    Enter your new email address. You will need to verify the change.
                                </p>

                                {emailError && (
                                    <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold">
                                        {emailError}
                                    </div>
                                )}

                                {emailSuccess ? (
                                    <div className="mb-6 p-4 bg-gray-900 text-white rounded-xl text-sm font-bold animate-pulse">
                                        Check your email to confirm the change!
                                    </div>
                                ) : (
                                    <form onSubmit={handleEmailChange} className="space-y-4">
                                        <div className="text-left">
                                            <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-2 ml-1">
                                                New Email Address
                                            </label>
                                            <input
                                                type="email"
                                                value={newEmail}
                                                onChange={(e) => setNewEmail(e.target.value)}
                                                placeholder="new@example.com"
                                                required
                                                className="w-full px-5 py-4 rounded-xl bg-gray-50 border-2 border-gray-100 focus:border-gray-900 focus:bg-white outline-none transition-all font-bold text-gray-900"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="w-full py-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-black tracking-tight transition-all shadow-xl disabled:opacity-50"
                                        >
                                            {isLoading ? "Updating..." : "Update Email"}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
