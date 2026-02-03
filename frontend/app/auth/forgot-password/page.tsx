"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { Mail, ArrowRight, ArrowLeft, Sparkles, CheckCircle } from "lucide-react";
import { staggerContainer, fadeInUp } from "@/lib/framer";
import { supabase } from "@/lib/supabase";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isEmailSent, setIsEmailSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth/reset-password`,
            });

            if (resetError) throw resetError;

            setIsEmailSent(true);
        } catch (err: any) {
            setError(err.message || "Failed to send reset email");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-white">
            {/* Left Side - Design */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="hidden lg:flex w-1/2 bg-gray-900 relative overflow-hidden items-center justify-center p-12"
            >
                {/* Animated Background Pattern */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(255,255,255,0.05)_1px,transparent_0)] [background-size:40px_40px]"></div>
                </div>

                {/* Rotating Circles */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full"
                />
                <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full"
                />

                {/* Animated Blobs */}
                <motion.div
                    className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl"
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.05, 0.1, 0.05],
                    }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Content */}
                <div className="relative z-10 text-center max-w-xl">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                    >
                        <motion.div
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/10 backdrop-blur-sm mb-8"
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <Sparkles className="w-4 h-4 text-white" strokeWidth={2.5} />
                            <span className="text-sm font-bold text-white tracking-tight">Account Recovery</span>
                        </motion.div>

                        <h2 className="text-7xl md:text-8xl font-black text-white mb-3 tracking-tighter leading-[0.85]">
                            DON'T
                        </h2>
                        <h2 className="text-7xl md:text-8xl font-black text-gray-600 mb-3 tracking-tighter leading-[0.85]">
                            WORRY
                        </h2>
                        <h2 className="text-7xl md:text-8xl font-black text-white tracking-tighter leading-[0.85]">
                            WE GOT YOU
                        </h2>

                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "120px" }}
                            transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
                            className="h-1.5 bg-white mx-auto mt-10 rounded-full"
                        />

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.2 }}
                            className="text-gray-400 mt-8 font-bold text-sm tracking-wider uppercase"
                        >
                            Reset in seconds
                        </motion.p>
                    </motion.div>
                </div>
            </motion.div>

            {/* Right Side - Form */}
            <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16 relative bg-white"
            >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_2px_2px,rgba(0,0,0,0.02)_1px,transparent_0)] [background-size:32px_32px] opacity-50"></div>

                <div className="w-full max-w-md space-y-8 relative z-10">
                    <motion.div variants={staggerContainer} initial="hidden" animate="visible">
                        {/* Header */}
                        <motion.div variants={fadeInUp} className="text-center lg:text-left space-y-4">
                            <Link href="/" className="inline-block mb-6">
                                <div className="flex items-center gap-3 justify-center lg:justify-start group">
                                    <div className="w-11 h-11 rounded-2xl overflow-hidden shadow-lg border-2 border-gray-200 group-hover:border-gray-900 transition-all">
                                        <img src="/logo.jpeg" alt="Valluge Logo" className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-2xl font-black tracking-tighter text-gray-900">
                                        VALLUGE
                                    </span>
                                </div>
                            </Link>

                            {!isEmailSent ? (
                                <>
                                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900">
                                        Forgot password?
                                    </h1>
                                    <p className="text-gray-600 text-base font-medium">
                                        No worries! Enter your email and we'll send you a reset link.
                                    </p>
                                </>
                            ) : (
                                <>
                                    <div className="w-20 h-20 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto lg:mx-0">
                                        <CheckCircle className="w-10 h-10 text-white" strokeWidth={2.5} />
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900">
                                        Check your email
                                    </h1>
                                    <p className="text-gray-600 text-base font-medium">
                                        We've sent a password reset link to<br />
                                        <span className="text-gray-900 font-black">{email}</span>
                                    </p>
                                </>
                            )}

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="p-4 rounded-xl bg-gray-900 text-white text-sm font-bold"
                                >
                                    {error}
                                </motion.div>
                            )}
                        </motion.div>

                        {!isEmailSent ? (
                            <>
                                {/* Form */}
                                <motion.form variants={fadeInUp} className="space-y-5 mt-8" onSubmit={handleSubmit}>
                                    <div className="relative group">
                                        <label className="block text-sm font-bold text-gray-900 mb-2">Email address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-gray-900 transition-colors" strokeWidth={2.5} />
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="hello@example.com"
                                                required
                                                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-gray-50 border-2 border-gray-200 focus:border-gray-900 focus:bg-white text-gray-900 placeholder-gray-400 transition-all outline-none font-medium"
                                            />
                                        </div>
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        className="w-full py-4 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-black tracking-tight transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                                        type="submit"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                Send Reset Link <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
                                            </>
                                        )}
                                    </motion.button>
                                </motion.form>
                            </>
                        ) : (
                            <motion.div variants={fadeInUp} className="mt-8 space-y-4">
                                <p className="text-sm text-gray-500 font-medium">
                                    Didn't receive the email? Check your spam folder or try again.
                                </p>
                                <button
                                    onClick={() => setIsEmailSent(false)}
                                    className="w-full py-4 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 font-black tracking-tight transition-all flex items-center justify-center gap-2"
                                >
                                    Try another email
                                </button>
                            </motion.div>
                        )}

                        {/* Back to Login */}
                        <motion.div variants={fadeInUp} className="mt-8">
                            <Link
                                href="/auth/login"
                                className="flex items-center justify-center gap-2 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
                                Back to login
                            </Link>
                        </motion.div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
}
