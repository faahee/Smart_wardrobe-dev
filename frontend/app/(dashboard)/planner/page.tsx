"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Loader2,
  Sparkles,
  TrendingUp,
  Calendar as CalendarIcon,
  Star,
  Flame,
  Clock,
  Grid3x3,
  Package,
  Zap
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/components/ui/Toast";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
  differenceInDays
} from "date-fns";

export default function CalendarPage() {
  const { showToast } = useToast();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [scheduledOutfits, setScheduledOutfits] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [savedOutfits, setSavedOutfits] = useState<any[]>([]);
  const [isScheduling, setIsScheduling] = useState(false);
  const [items, setItems] = useState<any[]>([]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const fetchSavedOutfits = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('outfits').select('*').eq('user_id', user.id);
    setSavedOutfits(data || []);
  };

  const fetchItems = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('items').select('*').eq('user_id', user.id);
    setItems(data || []);
  };

  useEffect(() => {
    const fetchCalendarData = async () => {
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const start = startOfMonth(currentMonth);
        const end = endOfMonth(currentMonth);

        const { data, error } = await supabase
          .from('calendar_entries')
          .select(`
            *,
            outfits (
              id,
              name,
              items
            )
          `)
          .eq('user_id', user.id)
          .gte('date', format(start, 'yyyy-MM-dd'))
          .lte('date', format(end, 'yyyy-MM-dd'));

        if (!error && data) {
          setScheduledOutfits(data);
        }

        await fetchItems();
      } catch (err) {
        console.error("Error fetching calendar data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCalendarData();
  }, [currentMonth]);

  // Calculate stats
  const totalScheduled = scheduledOutfits.length;
  const todayOutfit = scheduledOutfits.find(entry =>
    isSameDay(new Date(entry.date), new Date())
  );

  // Calculate streak
  let currentStreak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const hasOutfit = scheduledOutfits.some(entry =>
      isSameDay(new Date(entry.date), checkDate)
    );
    if (hasOutfit) currentStreak++;
    else break;
  }

  // Most worn category
  const categoryCount: Record<string, number> = {};
  items.forEach(item => {
    const cat = item.category || 'other';
    categoryCount[cat] = (categoryCount[cat] || 0) + (item.wear_count || 0);
  });
  const mostWornCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0];

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const handleSchedule = async (outfitId: string) => {
    if (!selectedDate) return;
    setIsScheduling(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const outfit = savedOutfits.find(o => o.id === outfitId);

      const { error } = await supabase.from('calendar_entries').insert({
        user_id: user.id,
        outfit_id: outfitId,
        date: format(selectedDate, 'yyyy-MM-dd')
      });

      if (error) throw error;

      // Increment wear count
      if (outfit?.items && Array.isArray(outfit.items)) {
        for (const item of outfit.items) {
          const { data: itemData } = await supabase
            .from('items')
            .select('wear_count')
            .eq('id', item.id)
            .single();

          const currentCount = itemData?.wear_count || 0;
          await supabase
            .from('items')
            .update({ wear_count: currentCount + 1 })
            .eq('id', item.id);
        }
      }

      showToast(`Outfit scheduled for ${format(selectedDate, 'PP')}`);
      setIsModalOpen(false);
      setCurrentMonth(new Date(currentMonth));
    } catch (err: any) {
      showToast(err.message, "error");
    } finally {
      setIsScheduling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
          <CalendarIcon className="w-8 h-8 text-gray-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-gray-500 font-medium mt-6">Loading your schedule...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 flex flex-col lg:flex-row lg:items-start justify-between gap-6"
        >
          <div>
            <h1 className="text-5xl font-black text-gray-900 mb-3 tracking-tight">
              Outfit Planner
            </h1>
            <p className="text-base text-gray-500">
              Schedule your looks and track your style journey.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={prevMonth}
              className="p-3 bg-white border border-gray-200 rounded-2xl hover:border-gray-900 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-900" strokeWidth={2.5} />
            </button>
            <div className="px-6 py-3 bg-white border border-gray-200 rounded-2xl">
              <span className="text-lg font-bold text-gray-900">
                {format(currentMonth, 'MMMM yyyy')}
              </span>
            </div>
            <button
              onClick={nextMonth}
              className="p-3 bg-white border border-gray-200 rounded-2xl hover:border-gray-900 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-900" strokeWidth={2.5} />
            </button>
          </div>
        </motion.div>

        {/* Stats Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {/* This Month */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gray-900 rounded-2xl">
                <CalendarIcon className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-gray-900">{totalScheduled}</p>
                <p className="text-xs text-gray-500 mt-1">This Month</p>
              </div>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-600">
                <span className="font-bold text-gray-900">{savedOutfits.length}</span> saved outfits
              </p>
            </div>
          </div>

          {/* Current Streak */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-3xl p-6 hover:shadow-xl transition-all relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-white/10 backdrop-blur-sm rounded-2xl">
                  <Flame className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black">{currentStreak}</p>
                  <p className="text-xs text-white/70 mt-1">Day Streak</p>
                </div>
              </div>
              <div className="pt-3 border-t border-white/20">
                <p className="text-xs text-white/70">Keep planning daily!</p>
              </div>
            </div>
          </div>

          {/* Most Worn Style */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gray-900 rounded-2xl">
                <TrendingUp className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-gray-900 capitalize">
                  {mostWornCategory?.[0] || 'N/A'}
                </p>
                <p className="text-xs text-gray-500 mt-1">Most Worn</p>
              </div>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-600">
                <span className="font-bold text-gray-900">{mostWornCategory?.[1] || 0}</span> total wears
              </p>
            </div>
          </div>

          {/* Today's Outfit */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gray-900 rounded-2xl">
                <Sparkles className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Today's Look</p>
              <p className="text-lg font-bold text-gray-900 truncate">
                {todayOutfit?.outfits?.name || 'Not planned'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Main Layout: Calendar + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
              {/* Day Headers */}
              <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50">
                {days.map(day => (
                  <div
                    key={day}
                    className="py-4 text-center text-xs font-black uppercase tracking-wider text-gray-500"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days */}
              <div className="grid grid-cols-7">
                {calendarDays.map((date, i) => {
                  const dayScheduled = scheduledOutfits.filter(entry =>
                    isSameDay(new Date(entry.date), date)
                  );
                  const isCurrentMonth = isSameMonth(date, monthStart);
                  const isDateToday = isToday(date);

                  return (
                    <div
                      key={i}
                      className={`min-h-[120px] p-3 border-r border-b border-gray-100 relative group transition-all hover:bg-gray-50 ${!isCurrentMonth ? 'bg-gray-50/50' : ''
                        }`}
                    >
                      {/* Date Number */}
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`text-sm font-bold transition-all ${isDateToday
                            ? 'bg-gray-900 text-white w-7 h-7 rounded-full flex items-center justify-center'
                            : isCurrentMonth
                              ? 'text-gray-900'
                              : 'text-gray-400'
                            }`}
                        >
                          {format(date, 'd')}
                        </span>
                      </div>

                      {/* Outfit Thumbnails */}
                      <div className="space-y-2">
                        {dayScheduled.slice(0, 2).map((entry, idx) => (
                          <div
                            key={idx}
                            className="relative group/outfit"
                          >
                            {/* Mini outfit preview */}
                            <div className="bg-gray-900 rounded-xl p-1 text-white overflow-hidden">
                              <div className="flex items-center gap-1.5 mb-1 px-1">
                                <span className="text-[10px] font-bold truncate">
                                  {entry.outfits?.name || "Outfit"}
                                </span>
                              </div>
                              {entry.outfits?.items && (
                                <div className="grid grid-cols-2 gap-0.5 aspect-[3/2] overflow-hidden rounded-lg">
                                  {entry.outfits.items.slice(0, 4).map((item: any, i: number) => (
                                    <div key={i} className="relative w-full h-full bg-white">
                                      <img
                                        src={item.image_url}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}

                        {dayScheduled.length > 2 && (
                          <div className="text-[10px] text-gray-500 font-bold text-center">
                            +{dayScheduled.length - 2} more
                          </div>
                        )}
                      </div>

                      {/* Add Button */}
                      <button
                        onClick={() => {
                          setSelectedDate(date);
                          setIsModalOpen(true);
                          fetchSavedOutfits();
                        }}
                        className={`absolute bottom-2 right-2 p-2 rounded-xl bg-gray-100 transition-all ${isCurrentMonth
                          ? 'opacity-0 group-hover:opacity-100 hover:bg-gray-900 hover:text-white'
                          : 'opacity-50'
                          }`}
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.5} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Today's Outfit Detail */}
            {todayOutfit && (
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-3xl p-6 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5" strokeWidth={2.5} />
                    <h3 className="text-lg font-bold">Today's Outfit</h3>
                  </div>
                  <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                    <p className="text-xl font-bold mb-2">{todayOutfit.outfits?.name}</p>
                    {todayOutfit.outfits?.items && (
                      <div className="grid grid-cols-2 gap-1 mt-3 rounded-xl overflow-hidden">
                        {todayOutfit.outfits.items.slice(0, 4).map((item: any, i: number) => (
                          <div
                            key={i}
                            className="aspect-square bg-white/20"
                          >
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Saved Outfits Quick Access */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Saved Outfits</h3>
                <span className="text-sm font-bold text-gray-500">{savedOutfits.length}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto">
                {savedOutfits.slice(0, 6).map((outfit) => (
                  <div
                    key={outfit.id}
                    className="aspect-square bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-900 transition-all p-2 cursor-pointer group overflow-hidden"
                    onClick={() => {
                      setSelectedDate(new Date());
                      setIsModalOpen(true);
                    }}
                  >
                    <div className="h-full flex flex-col justify-between">
                      {/* Outfit Preview */}
                      <div className="flex-1 grid grid-cols-2 gap-0.5 rounded-lg overflow-hidden mb-2">
                        {outfit.items?.slice(0, 4).map((item: any, i: number) => (
                          <div key={i} className="bg-white relative">
                            <img src={item.image_url} alt="item" className="w-full h-full object-cover" />
                          </div>
                        ))}
                        {(!outfit.items || outfit.items.length === 0) && (
                          <div className="col-span-2 flex items-center justify-center bg-gray-100 h-full">
                            <Package className="w-6 h-6 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <p className="text-xs font-bold text-gray-900 truncate">{outfit.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-600">Planned Days</span>
                  <span className="text-lg font-black text-gray-900">{totalScheduled}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-600">Current Streak</span>
                  <div className="flex items-center gap-1">
                    <Flame className="w-4 h-4 text-gray-900" strokeWidth={2.5} />
                    <span className="text-lg font-black text-gray-900">{currentStreak}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Schedule Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-2xl bg-white rounded-3xl p-8 shadow-2xl max-h-[80vh] overflow-y-auto"
              >
                <div className="mb-6">
                  <h2 className="text-3xl font-black text-gray-900 mb-2">Schedule Outfit</h2>
                  <p className="text-gray-500">
                    Planning for {selectedDate && format(selectedDate, 'PPPP')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  {savedOutfits.length === 0 ? (
                    <div className="col-span-2 text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                      <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" strokeWidth={2} />
                      <p className="text-gray-500 font-bold mb-4">No saved outfits yet!</p>
                      <button
                        onClick={() => window.location.href = '/stylist'}
                        className="px-6 py-3 bg-gray-900 rounded-2xl text-white font-bold hover:bg-gray-800 transition-colors"
                      >
                        Create Outfit
                      </button>
                    </div>
                  ) : (
                    savedOutfits.map(outfit => (
                      <button
                        key={outfit.id}
                        disabled={isScheduling}
                        onClick={() => handleSchedule(outfit.id)}
                        className="p-6 rounded-2xl bg-white border-2 border-gray-100 hover:border-gray-900 transition-all text-left group relative overflow-hidden disabled:opacity-50"
                      >
                        <div className="absolute inset-0 bg-gray-900 opacity-0 group-hover:opacity-5 transition-opacity"></div>
                        <div className="relative z-10">
                          <div className="w-full aspect-square bg-gray-50 rounded-xl mb-4 overflow-hidden border border-gray-100">
                            <div className="grid grid-cols-2 h-full">
                              {outfit.items?.slice(0, 4).map((item: any, i: number) => (
                                <img key={i} src={item.image_url} className="w-full h-full object-cover border-r border-b border-white" />
                              ))}
                            </div>
                          </div>
                          <p className="font-bold text-gray-900 mb-1 truncate">{outfit.name}</p>
                          <p className="text-xs text-gray-500">
                            {outfit.items?.length || 0} items
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-4 rounded-2xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
