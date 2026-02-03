"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle, Shield, XCircle } from "lucide-react";
import { staggerContainer, fadeInUp } from "@/lib/framer";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isValidSession, setIsValidSession] = useState(false);
    const [isCheckingSession, setIsCheckingSession] = useState(true);
    const router = useRouter();

    // Check if user has a valid reset session
    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();

            if (session) {
                setIsValidSession(true);
            }
            setIsCheckingSession(false);
        };

        checkSession();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'PASSWORD_RECOVERY') {
                setIsValidSession(true);
                setIsCheckingSession(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            setIsLoading(false);
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            setIsLoading(false);
            return;
        }

        try {
            const { error: updateError } = await supabase.auth.updateUser({
                password: password
            });

            if (updateError) throw updateError;

            setIsSuccess(true);

            setTimeout(() => {
                router.push("/auth/login");
            }, 3000);
        } catch (err: any) {
            setError(err.message || "Failed to reset password");
        } finally {
            setIsLoading(false);
        }
    };

    // Loading state
    if (isCheckingSession) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-white">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto"></div>
                    <p className="text-gray-500 font-medium mt-6">Verifying reset link...</p>
                </div>
            </div>
        );
    }

    // Invalid link
    if (!isValidSession && !isCheckingSession) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-white p-8">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <XCircle className="w-10 h-10 text-gray-400" strokeWidth={2.5} />
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 mb-4">Invalid or Expired Link</h1>
                    <p className="text-gray-600 font-medium mb-8">
                        This password reset link is invalid or has expired. Please request a new one.
                    </p>
                    <Link
                        href="/auth/forgot-password"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
                    >
                        Request New Link
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(0,0,0,0.03)_1px,transparent_0)] [background-size:32px_32px]"></div>

            {/* Decorative Circles */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-gray-900/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-gray-900/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

            {/* Centered Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 w-full max-w-md mx-4"
            >
                <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8 sm:p-10">
                    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                        {/* Logo */}
                        <motion.div variants={fadeInUp} className="text-center mb-8">
                            <Link href="/" className="inline-block">
                                <div className="flex items-center gap-3 justify-center group">
                                    <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg border-2 border-gray-200 group-hover:border-gray-900 transition-all">
                                        <img src="/logo.jpeg" alt="Valluge Logo" className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-2xl font-black tracking-tighter text-gray-900">
                                        VALLUGE
                                    </span>
                                </div>
                            </Link>
                        </motion.div>

                        {/* Header */}
                        <motion.div variants={fadeInUp} className="text-center mb-8">
                            {!isSuccess ? (
                                <>
                                    <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                        <Shield className="w-8 h-8 text-white" strokeWidth={2.5} />
                                    </div>
                                    <h1 className="text-3xl font-black tracking-tight text-gray-900 mb-2">
                                        Set new password
                                    </h1>
                                    <p className="text-gray-500 font-medium text-sm">
                                        Your new password must be at least 6 characters long.
                                    </p>
                                </>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle className="w-8 h-8 text-white" strokeWidth={2.5} />
                                    </div>
                                    <h1 className="text-3xl font-black tracking-tight text-gray-900 mb-2">
                                        Password updated!
                                    </h1>
                                    <p className="text-gray-500 font-medium text-sm">
                                        Your password has been changed successfully.<br />Redirecting to login...
                                    </p>
                                </>
                            )}
                        </motion.div>

                        {/* Error */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-4 rounded-xl bg-gray-900 text-white text-sm font-bold text-center mb-6"
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* Form */}
                        {!isSuccess && (
                            <motion.form variants={fadeInUp} className="space-y-5" onSubmit={handleSubmit}>
                                {/* New Password */}
                                <div className="relative group">
                                    <label className="block text-sm font-bold text-gray-900 mb-2">New Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-gray-900 transition-colors" strokeWidth={2.5} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            minLength={6}
                                            className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-gray-50 border-2 border-gray-200 focus:border-gray-900 focus:bg-white text-gray-900 placeholder-gray-400 transition-all outline-none font-medium"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-900 transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" strokeWidth={2.5} /> : <Eye className="w-5 h-5" strokeWidth={2.5} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Confirm Password */}
                                <div className="relative group">
                                    <label className="block text-sm font-bold text-gray-900 mb-2">Confirm Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-gray-900 transition-colors" strokeWidth={2.5} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            minLength={6}
                                            className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-gray-50 border-2 border-gray-200 focus:border-gray-900 focus:bg-white text-gray-900 placeholder-gray-400 transition-all outline-none font-medium"
                                        />
                                    </div>
                                    {password && confirmPassword && password !== confirmPassword && (
                                        <p className="text-xs font-medium text-red-500 mt-2">Passwords do not match</p>
                                    )}
                                </div>

                                {/* Submit Button */}
                                <motion.button
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.99 }}
                                    className="w-full py-4 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-black tracking-tight transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                                    type="submit"
                                    disabled={isLoading || password !== confirmPassword}
                                >
                                    {isLoading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            Reset Password <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
                                        </>
                                    )}
                                </motion.button>
                            </motion.form>
                        )}

                        {/* Back to Login */}
                        <motion.div variants={fadeInUp} className="mt-6 text-center">
                            <Link
                                href="/auth/login"
                                className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors"
                            >
                                ← Back to login
                            </Link>
                        </motion.div>
                    </motion.div>
                </div>

                {/* Footer */}
                <p className="text-center text-xs text-gray-400 font-medium mt-6">
                    © 2026 Valluge. All rights reserved.
                </p>
            </motion.div>
        </div>
    );
}
