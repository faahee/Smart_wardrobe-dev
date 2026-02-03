"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Sparkles, Shield } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { staggerContainer, fadeInUp } from "@/lib/framer";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otp, setOtp] = useState("");
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      if (authError) throw authError;

      if (data.user) {
        setIsVerifying(true);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during registration");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'signup'
      });

      if (verifyError) throw verifyError;

      if (data.session) {
        alert("Email verified successfully! You can now log in.");
        router.push("/auth/login");
      }
    } catch (err: any) {
      setError(err.message || "Invalid or expired OTP");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left Side - Form */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16 relative bg-white"
      >
        {/* Subtle Background Pattern */}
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

              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900">
                Create account
              </h1>
              <p className="text-gray-600 text-base font-medium">
                Start building your digital wardrobe in minutes.
              </p>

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

            {/* Social Logins */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 gap-4 mt-8">
              <button className="w-full py-3 px-4 rounded-xl bg-gray-50 border-2 border-gray-200 hover:border-gray-900 hover:bg-white text-gray-900 font-bold text-sm transition-all flex items-center justify-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span>Google</span>
              </button>
              <button className="w-full py-3 px-4 rounded-xl bg-gray-50 border-2 border-gray-200 hover:border-gray-900 hover:bg-white text-gray-900 font-bold text-sm transition-all flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Facebook</span>
              </button>
            </motion.div>

            {/* Divider */}
            <motion.div variants={fadeInUp} className="relative mt-8 mb-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-bold uppercase tracking-wider text-xs">
                  Or sign up with email
                </span>
              </div>
            </motion.div>

            {/* Form - Registration */}
            {!isVerifying ? (
              <motion.form variants={fadeInUp} className="space-y-5" onSubmit={handleRegister}>
                <div className="space-y-5">
                  {/* Name Input */}
                  <div className="relative group">
                    <label className="block text-sm font-bold text-gray-900 mb-2">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-gray-900 transition-colors" strokeWidth={2.5} />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        required
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-gray-50 border-2 border-gray-200 focus:border-gray-900 focus:bg-white text-gray-900 placeholder-gray-400 transition-all outline-none font-medium"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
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

                  {/* Password Input */}
                  <div className="relative group">
                    <label className="block text-sm font-bold text-gray-900 mb-2">Password</label>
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
                    <p className="text-xs font-medium text-gray-500 mt-2">Must be at least 6 characters</p>
                  </div>
                </div>

                {/* Terms */}
                <div className="text-sm font-medium text-gray-600">
                  By creating an account, you agree to our{" "}
                  <Link href="#" className="text-gray-900 font-bold hover:underline transition-colors">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="#" className="text-gray-900 font-bold hover:underline transition-colors">
                    Privacy Policy
                  </Link>
                  .
                </div>

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-4 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-black tracking-tight transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 group disabled:opacity-50"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Create Account <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
                    </>
                  )}
                </motion.button>
              </motion.form>
            ) : (
              // OTP Verification Form
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
                onSubmit={handleVerify}
              >
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto">
                    <Mail className="w-10 h-10 text-white" strokeWidth={2.5} />
                  </div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tight">Verify your email</h2>
                  <p className="text-gray-600 font-medium">
                    We sent a 6-digit code to<br/>
                    <span className="text-gray-900 font-black">{email}</span>
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-bold text-gray-900 text-center">Enter Verification Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    required
                    className="w-full text-center text-4xl tracking-[0.5em] font-black py-5 rounded-xl bg-gray-50 border-2 border-gray-200 focus:border-gray-900 focus:bg-white text-gray-900 placeholder-gray-300 transition-all outline-none"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-4 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-black tracking-tight shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 disabled:opacity-50"
                  type="submit"
                  disabled={isLoading || otp.length !== 6}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Verify & Complete"
                  )}
                </motion.button>

                <button
                  type="button"
                  onClick={() => setIsVerifying(false)}
                  className="w-full text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors"
                >
                  ← Go back and change email
                </button>
              </motion.form>
            )}

            {/* Sign In Link */}
            <motion.p variants={fadeInUp} className="text-center text-sm font-medium text-gray-600 mt-8">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-black text-gray-900 hover:underline transition-colors"
              >
                Sign in
              </Link>
            </motion.p>
          </motion.div>
        </div>
      </motion.div>

      {/* Right Side - Enhanced Monochrome Design */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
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
          animate={{ rotate: -360 }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full"
        />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-white/5 rounded-full"
        />

        {/* Animated Blobs */}
        <motion.div
          className="absolute top-1/3 right-1/3 w-96 h-96 bg-white/5 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.2, 1], 
            opacity: [0.05, 0.1, 0.05],
            x: [0, -50, 0],
            y: [0, 30, 0]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/3 left-1/3 w-96 h-96 bg-white/5 rounded-full blur-3xl"
          animate={{ 
            scale: [1, 1.3, 1], 
            opacity: [0.05, 0.1, 0.05],
            x: [0, 30, 0],
            y: [0, -50, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Content */}
        <div className="relative z-10 text-center max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            {/* Icon Badge */}
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/10 backdrop-blur-sm mb-8"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Shield className="w-4 h-4 text-white" strokeWidth={2.5} />
              <span className="text-sm font-bold text-white tracking-tight">Secure & Private</span>
            </motion.div>

            <h2 className="text-7xl md:text-8xl font-black text-white mb-3 tracking-tighter leading-[0.85]">
              CRAFT
            </h2>
            <h2 className="text-7xl md:text-8xl font-black text-gray-600 mb-3 tracking-tighter leading-[0.85]">
              YOUR
            </h2>
            <h2 className="text-7xl md:text-8xl font-black text-white tracking-tighter leading-[0.85]">
              STYLE
            </h2>
          </motion.div>

          {/* Divider Line */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "120px" }}
            transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
            className="h-1.5 bg-white mx-auto mt-10 rounded-full"
          />

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-gray-400 mt-8 font-bold text-sm tracking-wider uppercase"
          >
            Join the Revolution
          </motion.p>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="grid grid-cols-2 gap-4 mt-12"
          >
            {[
              { icon: Sparkles, label: "AI Powered" },
              { icon: Shield, label: "Secure" },
              { icon: User, label: "Personal" },
              { icon: Lock, label: "Private" }
            ].map((feature, i) => (
              <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 text-center">
                <feature.icon className="w-6 h-6 text-white mx-auto mb-2" strokeWidth={2.5} />
                <p className="text-xs font-bold text-gray-300 uppercase tracking-wider">{feature.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
