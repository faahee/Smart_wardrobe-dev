"use client";

import { useState, useEffect, useRef } from "react";
import {
  Send,
  Shirt,
  Sparkles,
  Loader2,
  Briefcase,
  Heart,
  CloudRain,
  Compass,
  TrendingUp,
  Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { ChatOutfitCard } from "@/components/outfits/ChatOutfitCard";
import { useToast } from "@/components/ui/Toast";

interface Message {
  type: 'ai' | 'user';
  text?: string;
  items?: any[];
  time: string;
}

export default function AIStylistPage() {
  const { showToast } = useToast();
  const [userName, setUserName] = useState("Friend");
  const [inputValue, setInputValue] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [wardrobe, setWardrobe] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  // Load persistence
  useEffect(() => {
    setIsMounted(true);
    const saved = localStorage.getItem('stylist_chat_history');
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
        setDefaultGreeting();
      }
    } else {
      setDefaultGreeting();
    }
  }, []);

  // Save persistence
  useEffect(() => {
    if (isMounted && messages.length > 0) {
      localStorage.setItem('stylist_chat_history', JSON.stringify(messages));
    }
  }, [messages, isMounted]);

  const setDefaultGreeting = () => {
    setMessages([{
      type: "ai",
      text: "Hi! I'm VALLUGE Stylist. I can see your wardrobe and help you create stunning outfits. Where are you headed today?",
      time: "Just now"
    }]);
  };

  const isInitialLoad = useRef(true);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.user_metadata?.full_name) {
        setUserName(user.user_metadata.full_name.split(' ')[0]);
      }
      fetchWardrobe();
    };
    init();
  }, []);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }
    scrollToBottom();
  }, [messages, isThinking]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchWardrobe = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('items').select('*').eq('user_id', user.id);
    setWardrobe(data || []);
  };

  // Warmup Effect
  useEffect(() => {
    if (wardrobe.length > 0) {
      const urls = wardrobe
        .map((item: any) => item.image_url)
        .filter((url: any) => url && typeof url === 'string' && url.startsWith('http'));

      if (urls.length > 0) {
        console.log(`🔥 Triggering Warmup for ${urls.length} images...`);
        const apiUrl = process.env.NEXT_PUBLIC_ML_API_URL || 'http://localhost:8000';
        fetch(`${apiUrl}/stylist/warmup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image_urls: urls })
        }).catch(err => console.error("Warmup failed (silent):", err));
      }
    }
  }, [wardrobe]);

  const handleSend = async (text: string = inputValue) => {
    if (!text.trim()) return;

    if (wardrobe.length === 0) {
      const userMsg: Message = {
        type: 'user',
        text: text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, userMsg]);
      setInputValue("");

      setTimeout(() => {
        const aiMsg: Message = {
          type: 'ai',
          text: "Your wardrobe is empty! Add some items first so I can create amazing outfits for you. Head to 'My Wardrobe' to get started! 👕",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);
      }, 800);
      return;
    }

    const userMsg: Message = {
      type: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsThinking(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_ML_API_URL || 'http://localhost:8000';

      // DEBUG: Log wardrobe layout
      console.log('🔍 Frontend Wardrobe:', wardrobe);

      // Prepare strict JSON payload
      const payload = {
        query: text,
        wardrobe_items: wardrobe.map(item => ({
          id: item.id,
          name: item.name,
          category: item.category || "unknown",
          color: item.color || "unknown",
          brand: item.brand,
          season: item.season || "any",
          image_url: item.image_url
        }))
      };

      const response = await fetch(`${apiUrl}/stylist/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });



      const data = await response.json();

      if (data.success) {
        const aiResponse = data.data;
        const recommendedItems = aiResponse.selected_item_ids
          .map((id: string) => wardrobe.find(i => i.id === id))
          .filter((i: any) => i !== undefined);

        const aiMsg: Message = {
          type: 'ai',
          text: aiResponse.thought_process || "Here's a curated look for you!",
          items: recommendedItems.length > 0 ? recommendedItems : undefined,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);

      } else if (data.error === "API_KEY_MISSING") {
        const errorMsg: Message = {
          type: 'ai',
          text: "⚠️ System Alert: AI brain offline. Please configure GEMINI_API_KEY in backend.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, errorMsg]);
      } else {
        throw new Error(data.detail || "AI failed to respond");
      }

    } catch (error) {
      console.error("AI Stylist Error:", error);
      const errorMsg: Message = {
        type: 'ai',
        text: "I'm having connection issues. Please try again! 🔌",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSaveOutfit = async (items: any[]) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('outfits').insert({
        user_id: user.id,
        name: `AI Look ${new Date().toLocaleDateString()}`,
        items: items
      });

      if (error) throw error;
      showToast("Outfit saved successfully!");
    } catch (err) {
      console.error(err);
      showToast("Failed to save outfit", "error");
    }
  };

  const actionCards = [
    {
      title: "Daily outfit suggestion",
      description: "What should I wear today?",
      icon: Sparkles,
      prompt: "What should I wear today?"
    },
    {
      title: "Formal office look",
      description: "Professional attire",
      icon: Briefcase,
      prompt: "Suggest a formal office look"
    },
    {
      title: "Casual date night",
      description: "Elegant evening style",
      icon: Heart,
      prompt: "Create a casual date night outfit"
    },
  ];

  const quickPrompts = [
    { text: "Comfy everyday look", icon: Shirt },
    { text: "Elegant date outfit", icon: Heart },
    { text: "Work attire", icon: Briefcase },
    { text: "Winter layered", icon: CloudRain }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50">
      <div className="max-w-[1600px] mx-auto px-8 py-10">
        {/* Spacious Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <div>
              <h1 className="text-5xl font-bold text-gray-900 tracking-tight">
                AI Stylist
              </h1>
              <p className="text-gray-500 mt-1">
                Your personal fashion intelligence
              </p>
            </div>
          </div>
          <p className="text-lg text-gray-600 ml-[68px]">
            Hi {userName}! 👋 I can see <span className="font-semibold text-gray-900">{wardrobe.length} items</span> in your wardrobe ready to style.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Left Sidebar - Lighter, More Spacious */}
          <div className="xl:col-span-4 space-y-6">
            {/* Stats Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-3xl shadow-xl"
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-5xl font-black text-white mb-1">{wardrobe.length}</p>
                  <p className="text-sm text-gray-300 font-medium">Items Ready</p>
                </div>
                <div className="p-3 bg-white/10 backdrop-blur-sm rounded-2xl">
                  <TrendingUp className="w-6 h-6 text-white" strokeWidth={2} />
                </div>
              </div>
              <div className="pt-5 border-t border-white/10">
                <p className="text-sm text-gray-300">
                  Endless style possibilities at your fingertips
                </p>
              </div>
            </motion.div>

            {/* Action Cards - Light Theme */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-1">
                <Compass className="w-4 h-4 text-gray-400" strokeWidth={2} />
                <h3 className="text-sm font-semibold text-gray-900">Quick Actions</h3>
              </div>
              {actionCards.map((card, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleSend(card.prompt)}
                  className="w-full bg-white/80 backdrop-blur-sm p-5 rounded-2xl border border-gray-200/60 text-left hover:bg-gray-900 hover:border-gray-900 transition-all duration-300 group hover:shadow-xl"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-gray-100 group-hover:bg-white/20 transition-colors shrink-0">
                      <card.icon className="w-5 h-5 text-gray-700 group-hover:text-white" strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 group-hover:text-white mb-1 leading-tight">
                        {card.title}
                      </h3>
                      <p className="text-xs text-gray-500 group-hover:text-gray-300 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Quick Prompts */}
            <div className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-gray-200/60">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                Quick Styles
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {quickPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(prompt.text)}
                    className="text-left px-3 py-2.5 rounded-xl bg-gray-50/80 hover:bg-gray-900 hover:text-white text-xs font-medium text-gray-700 transition-all duration-200 flex items-center gap-2 border border-transparent hover:border-gray-900"
                  >
                    <prompt.icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span className="truncate">{prompt.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Interface - Lighter, More Spacious */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="xl:col-span-8"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-gray-200/60 overflow-hidden shadow-xl h-[750px] flex flex-col">
              {/* Chat Header */}
              <div className="flex items-center gap-4 px-7 py-5 border-b border-gray-200/60 bg-white/90 backdrop-blur-sm">
                <div className="p-2.5 bg-gradient-to-br from-gray-900 to-gray-700 rounded-xl shadow-md">
                  <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                <div className="flex-1">
                  <h2 className="text-base font-semibold text-gray-900">VALLUGE Stylist</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs text-gray-600 font-medium">Online & Ready</span>
                  </div>
                </div>
                <div className="text-right px-4 py-2 bg-gray-50 rounded-xl border border-gray-200/60 flex items-center gap-3">
                  <div>
                    <p className="text-xs font-semibold text-gray-900">{wardrobe.length} Items</p>
                    <p className="text-[10px] text-gray-500">in wardrobe</p>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm("Clear chat history?")) {
                        localStorage.removeItem('stylist_chat_history');
                        setDefaultGreeting();
                      }
                    }}
                    className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                    title="Clear History"
                  >
                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                  </button>
                </div>
              </div>

              {/* Messages Area - More Breathing Room */}
              <div className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-gray-50/50 via-white/30 to-gray-50/50 space-y-6">
                <AnimatePresence initial={false}>
                  {messages.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[75%] ${msg.type === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
                        <div className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.type === 'user'
                          ? 'bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-br-md'
                          : 'bg-white/90 backdrop-blur-sm text-gray-800 border border-gray-200/60 rounded-bl-md'
                          }`}>
                          {msg.text}
                        </div>

                        {msg.type === 'ai' && msg.items && (
                          <div className="mt-2 w-full">
                            <ChatOutfitCard
                              items={msg.items}
                              onSave={() => msg.items && handleSaveOutfit(msg.items)}
                              onRefresh={() => handleSend(messages[idx - 1]?.text || "Suggest outfit")}
                            />
                          </div>
                        )}

                        <span className="text-[10px] text-gray-400 px-1">
                          {msg.time}
                        </span>
                      </div>
                    </motion.div>
                  ))}

                  {isThinking && (
                    <motion.div
                      key="thinking"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex justify-start"
                    >
                      <div className="bg-white/90 backdrop-blur-sm border border-gray-200/60 px-5 py-3.5 rounded-2xl rounded-bl-md flex items-center gap-3 shadow-sm">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-700" strokeWidth={2} />
                        <span className="text-sm text-gray-700 font-medium">Alright, give me a sec…</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area - Cleaner Design */}
              <div className="p-6 bg-white/95 backdrop-blur-sm border-t border-gray-200/60">
                <form
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="flex items-center gap-3"
                >
                  <input
                    type="text"
                    placeholder="Describe your style (e.g., 'casual Friday', 'elegant dinner')..."
                    className="flex-1 px-5 py-3.5 bg-gray-50/80 border border-gray-300/60 rounded-2xl outline-none text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-gray-900 transition-all text-sm font-medium shadow-sm"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={!inputValue.trim() || isThinking}
                    className="p-3.5 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl hover:from-gray-800 hover:to-gray-700 disabled:opacity-50 disabled:hover:from-gray-900 transition-all shadow-lg disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" strokeWidth={2} />
                  </motion.button>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
