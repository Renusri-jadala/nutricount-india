/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Trash2, 
  Utensils, 
  Flame, 
  Dna, 
  Wheat, 
  Droplets,
  History,
  Info,
  ChevronRight,
  Loader2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { toast, Toaster } from 'sonner';
import { useEffect } from 'react';
import { getNutritionInfo, type NutritionInfo } from './services/nutritionService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LogEntry extends NutritionInfo {
  id: string;
  timestamp: number;
  quantity: number;
}

export default function App() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NutritionInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [log, setLog] = useState<LogEntry[]>(() => {
    const saved = localStorage.getItem('nutricount_log');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeTab, setActiveTab] = useState<'search' | 'log' | 'stats'>('search');
  
  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [cuisineFilter, setCuisineFilter] = useState<'all' | 'indian' | 'global'>('all');
  const [maxCalories, setMaxCalories] = useState<number | ''>('');
  const [minProtein, setMinProtein] = useState<number | ''>('');

  useEffect(() => {
    localStorage.setItem('nutricount_log', JSON.stringify(log));
  }, [log]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const results = await getNutritionInfo(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setIsSearching(false);
    }
  };

  const addToLog = (item: NutritionInfo) => {
    const newEntry: LogEntry = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      quantity: 1,
    };
    setLog([newEntry, ...log]);
    toast.success(`Added ${item.name} to log`, {
      description: `${item.calories} calories added to your daily total.`,
      icon: <Utensils className="text-emerald-500" size={16} />,
    });
  };

  const removeFromLog = (id: string) => {
    const item = log.find(entry => entry.id === id);
    setLog(log.filter(entry => entry.id !== id));
    if (item) {
      toast.info(`Removed ${item.name} from log`);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setLog(prevLog => prevLog.map(entry => {
      if (entry.id === id) {
        const newQuantity = Math.max(0.5, entry.quantity + delta);
        return { ...entry, quantity: newQuantity };
      }
      return entry;
    }));
  };

  const clearLog = () => {
    if (log.length === 0) return;
    if (window.confirm('Are you sure you want to clear your entire log for today?')) {
      setLog([]);
      toast.success('Log cleared successfully');
    }
  };

  const totals = useMemo(() => {
    return log.reduce((acc, entry) => ({
      calories: acc.calories + entry.calories * entry.quantity,
      protein: acc.protein + entry.protein * entry.quantity,
      carbs: acc.carbs + entry.carbs * entry.quantity,
      fat: acc.fat + entry.fat * entry.quantity,
      fiber: acc.fiber + entry.fiber * entry.quantity,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  }, [log]);

  const filteredResults = useMemo(() => {
    return searchResults.filter(item => {
      // Cuisine Filter
      if (cuisineFilter === 'indian' && !item.isIndianFood) return false;
      if (cuisineFilter === 'global' && item.isIndianFood) return false;

      // Macro Filters
      if (maxCalories !== '' && item.calories > maxCalories) return false;
      if (minProtein !== '' && item.protein < minProtein) return false;

      return true;
    });
  }, [searchResults, cuisineFilter, maxCalories, minProtein]);

  const macroData = [
    { name: 'Protein', value: totals.protein, color: '#10b981' },
    { name: 'Carbs', value: totals.carbs, color: '#3b82f6' },
    { name: 'Fat', value: totals.fat, color: '#f59e0b' },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      <Toaster position="top-center" expand={false} richColors />
      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#fafaf9] relative overflow-hidden"
          >
            {/* Enhanced Background Decorations */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Animated Blobs */}
              <motion.div 
                animate={{ 
                  x: [0, 100, 0],
                  y: [0, 50, 0],
                  scale: [1, 1.2, 1],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-200/30 rounded-full blur-[120px]"
              />
              <motion.div 
                animate={{ 
                  x: [0, -80, 0],
                  y: [0, 120, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-200/20 rounded-full blur-[120px]"
              />
              <motion.div 
                animate={{ 
                  x: [0, 50, 0],
                  y: [0, -100, 0],
                  scale: [1, 1.3, 1],
                }}
                transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-orange-100/30 rounded-full blur-[100px]"
              />

              {/* Grid Pattern */}
              <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] [background-size:40px_40px]" />

              {/* Floating Icons */}
              <div className="absolute inset-0 overflow-hidden">
                {[Utensils, Flame, Dna, Wheat, Droplets].map((Icon, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ 
                      opacity: [0.05, 0.15, 0.05],
                      y: [Math.random() * 100, Math.random() * -100, Math.random() * 100],
                      x: [Math.random() * 100, Math.random() * -100, Math.random() * 100],
                      rotate: [0, 360]
                    }}
                    transition={{ 
                      duration: 20 + Math.random() * 10, 
                      repeat: Infinity, 
                      ease: "linear" 
                    }}
                    className="absolute text-emerald-900/20"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                    }}
                  >
                    <Icon size={40 + Math.random() * 40} />
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="max-w-2xl w-full text-center space-y-12 relative z-10">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="flex flex-col items-center gap-6"
              >
                <div className="w-24 h-24 bg-emerald-600 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-emerald-200 transform -rotate-6 hover:rotate-0 transition-transform duration-500">
                  <Utensils size={48} />
                </div>
                <div className="space-y-2">
                  <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-emerald-900">
                    NutriCount <span className="text-emerald-600">India</span>
                  </h1>
                  <p className="text-stone-500 text-lg md:text-xl font-medium max-w-md mx-auto">
                    The ultimate nutrition tracker for global and Indian cuisine.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col items-center gap-4"
              >
                <button
                  onClick={() => setView('app')}
                  className="group relative px-8 py-4 bg-emerald-600 text-white rounded-2xl text-xl font-bold hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 hover:scale-105 active:scale-95 flex items-center gap-3"
                >
                  Get Started
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                </button>
                <p className="text-stone-400 text-sm font-medium flex items-center gap-2">
                  <Info size={14} /> No login required. Start tracking instantly.
                </p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-3 gap-8 pt-12 border-t border-stone-200"
              >
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-emerald-900">10k+</p>
                  <p className="text-xs text-stone-400 font-bold uppercase">Food Items</p>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-emerald-900">100%</p>
                  <p className="text-xs text-stone-400 font-bold uppercase">Indian Dishes</p>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-emerald-900">Free</p>
                  <p className="text-xs text-stone-400 font-bold uppercase">Forever</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col min-h-screen"
          >
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-stone-200 sticky top-0 z-20">
              <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
                <div 
                  className="flex items-center gap-3 cursor-pointer group"
                  onClick={() => setView('landing')}
                >
                  <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
                    <Utensils size={22} />
                  </div>
                  <div className="hidden sm:block">
                    <h1 className="text-xl font-black tracking-tighter text-emerald-900 leading-none">NutriCount</h1>
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">India Edition</p>
                  </div>
                </div>

                <div className="flex bg-stone-100 p-1 rounded-2xl">
                  <button 
                    onClick={() => setActiveTab('search')}
                    className={cn(
                      "px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                      activeTab === 'search' ? "bg-white shadow-md text-emerald-600" : "text-stone-500 hover:text-stone-700"
                    )}
                  >
                    <Search size={16} />
                    <span className="hidden md:inline">Search</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('log')}
                    className={cn(
                      "px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                      activeTab === 'log' ? "bg-white shadow-md text-emerald-600" : "text-stone-500 hover:text-stone-700"
                    )}
                  >
                    <History size={16} />
                    <span className="hidden md:inline">Log</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('stats')}
                    className={cn(
                      "px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                      activeTab === 'stats' ? "bg-white shadow-md text-emerald-600" : "text-stone-500 hover:text-stone-700"
                    )}
                  >
                    <Flame size={16} />
                    <span className="hidden md:inline">Stats</span>
                  </button>
                </div>

                <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center text-stone-400 hover:bg-stone-200 transition-colors cursor-pointer">
                  <div className="w-6 h-6 rounded-full bg-emerald-200" />
                </div>
              </div>
            </header>

            <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 pb-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-7 space-y-8">
                  <AnimatePresence mode="wait">
                    {activeTab === 'search' && (
                      <motion.div
                        key="search"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-6"
                      >
                        <div className="space-y-2">
                          <h2 className="text-3xl font-black text-stone-900 tracking-tight">Find your food</h2>
                          <p className="text-stone-500 font-medium">Search from thousands of global and Indian dishes.</p>
                        </div>

                        <form onSubmit={handleSearch} className="relative group">
                          <input
                            type="text"
                            placeholder="Try 'Butter Chicken' or 'Quinoa Salad'..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white border-2 border-stone-100 rounded-3xl py-5 pl-14 pr-32 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all shadow-xl shadow-stone-200/50 text-lg"
                          />
                          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-emerald-500 transition-colors" size={24} />
                          
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                            {searchQuery && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchQuery('');
                                  setSearchResults([]);
                                }}
                                className="p-2 text-stone-400 hover:text-stone-600 transition-colors"
                              >
                                <X size={20} />
                              </button>
                            )}
                            <button 
                              type="submit"
                              disabled={isSearching}
                              className="bg-emerald-600 text-white px-6 py-2.5 rounded-2xl text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-lg shadow-emerald-200"
                            >
                              {isSearching ? <Loader2 className="animate-spin" size={20} /> : 'Search'}
                            </button>
                          </div>
                        </form>

                        {/* Filters Panel */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <button 
                              onClick={() => setShowFilters(!showFilters)}
                              className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold transition-all",
                                showFilters ? "bg-emerald-100 text-emerald-700" : "bg-stone-100 text-stone-500 hover:bg-stone-200"
                              )}
                            >
                              <Search size={16} />
                              {showFilters ? 'Hide Filters' : 'Show Filters'}
                              {(cuisineFilter !== 'all' || maxCalories !== '' || minProtein !== '') && (
                                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                              )}
                            </button>
                            {showFilters && (
                              <button 
                                onClick={() => {
                                  setCuisineFilter('all');
                                  setMaxCalories('');
                                  setMinProtein('');
                                }}
                                className="text-xs font-bold text-stone-400 hover:text-stone-600 uppercase tracking-widest"
                              >
                                Reset
                              </button>
                            )}
                          </div>

                          <AnimatePresence>
                            {showFilters && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-6">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                      <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Cuisine Type</p>
                                      <div className="flex bg-stone-50 p-1 rounded-2xl">
                                        {(['all', 'indian', 'global'] as const).map((type) => (
                                          <button
                                            key={type}
                                            onClick={() => setCuisineFilter(type)}
                                            className={cn(
                                              "flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all",
                                              cuisineFilter === type ? "bg-white shadow-sm text-emerald-600" : "text-stone-400"
                                            )}
                                          >
                                            {type}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-3">
                                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Max Calories</p>
                                        <input 
                                          type="number"
                                          placeholder="e.g. 500"
                                          value={maxCalories}
                                          onChange={(e) => setMaxCalories(e.target.value ? Number(e.target.value) : '')}
                                          className="w-full bg-stone-50 border-none rounded-2xl px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-emerald-500/20"
                                        />
                                      </div>
                                      <div className="space-y-3">
                                        <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Min Protein (g)</p>
                                        <input 
                                          type="number"
                                          placeholder="e.g. 20"
                                          value={minProtein}
                                          onChange={(e) => setMinProtein(e.target.value ? Number(e.target.value) : '')}
                                          className="w-full bg-stone-50 border-none rounded-2xl px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-emerald-500/20"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <div className="space-y-4">
                          {filteredResults.length > 0 ? (
                            filteredResults.map((item, idx) => (
                              <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={item.name}
                                className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group relative overflow-hidden"
                              >
                                <div className="flex justify-between items-start relative z-10">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <h3 className="font-bold text-lg text-stone-800">{item.name}</h3>
                                      {item.isIndianFood && (
                                        <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">
                                          Indian
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm text-stone-400 font-medium">Serving: {item.servingSize}</p>
                                  </div>
                                  <button 
                                    onClick={() => addToLog(item)}
                                    className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-sm active:scale-90"
                                  >
                                    <Plus size={24} />
                                  </button>
                                </div>
                                <div className="grid grid-cols-4 gap-3 mt-6">
                                  <div className="bg-stone-50 rounded-2xl p-3 text-center group-hover:bg-emerald-50/50 transition-colors">
                                    <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Calories</p>
                                    <p className="font-mono font-black text-xl text-stone-700">{item.calories}</p>
                                  </div>
                                  <div className="bg-stone-50 rounded-2xl p-3 text-center group-hover:bg-emerald-50/50 transition-colors">
                                    <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Protein</p>
                                    <p className="font-mono font-black text-xl text-emerald-600">{item.protein}g</p>
                                  </div>
                                  <div className="bg-stone-50 rounded-2xl p-3 text-center group-hover:bg-emerald-50/50 transition-colors">
                                    <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Carbs</p>
                                    <p className="font-mono font-black text-xl text-blue-600">{item.carbs}g</p>
                                  </div>
                                  <div className="bg-stone-50 rounded-2xl p-3 text-center group-hover:bg-emerald-50/50 transition-colors">
                                    <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Fat</p>
                                    <p className="font-mono font-black text-xl text-amber-600">{item.fat}g</p>
                                  </div>
                                </div>
                              </motion.div>
                            ))
                          ) : searchResults.length > 0 ? (
                            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-stone-200">
                              <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto text-stone-200 mb-4">
                                <Search size={40} />
                              </div>
                              <div className="space-y-1">
                                <p className="text-stone-500 font-bold text-lg">No matches for current filters</p>
                                <p className="text-stone-400 text-sm max-w-xs mx-auto">Try adjusting your filters to see more results.</p>
                              </div>
                            </div>
                          ) : !isSearching && (
                            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-stone-200">
                              <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto text-stone-200 mb-4">
                                <Utensils size={40} />
                              </div>
                              <div className="space-y-1">
                                <p className="text-stone-500 font-bold text-lg">Your kitchen is quiet</p>
                                <p className="text-stone-400 text-sm max-w-xs mx-auto">Search for any dish to see its nutritional breakdown and add it to your log.</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'log' && (
                      <motion.div
                        key="log"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-6"
                      >
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <h2 className="text-3xl font-black text-stone-900 tracking-tight">Daily Log</h2>
                            <p className="text-stone-500 font-medium">Everything you've eaten today.</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={clearLog}
                              className="text-xs font-bold text-red-500 hover:text-red-600 transition-colors uppercase tracking-widest px-3 py-2 rounded-xl hover:bg-red-50"
                            >
                              Clear All
                            </button>
                            <div className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-2xl font-black text-sm">
                              {log.length} ITEMS
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <AnimatePresence mode="popLayout">
                            {log.length > 0 ? (
                              log.map((entry) => (
                                <motion.div 
                                  layout
                                  initial={{ opacity: 0, scale: 0.95, x: -20 }}
                                  animate={{ opacity: 1, scale: 1, x: 0 }}
                                  exit={{ opacity: 0, scale: 0.95, x: 20 }}
                                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                  key={entry.id} 
                                  className="bg-white border border-stone-200 rounded-3xl p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-all"
                                >
                                <div className="flex items-center gap-4">
                                  <div className="w-14 h-14 bg-stone-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                                    <Utensils size={28} />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-lg text-stone-800">{entry.name}</h4>
                                    <div className="flex items-center gap-3 text-xs font-bold text-stone-400 uppercase tracking-wider">
                                      <span>{Math.round(entry.calories * entry.quantity)} kcal</span>
                                      <span className="w-1 h-1 bg-stone-300 rounded-full" />
                                      <span>{Math.round(entry.protein * entry.quantity)}g P</span>
                                      <span className="w-1 h-1 bg-stone-300 rounded-full" />
                                      <span>{Math.round(entry.carbs * entry.quantity)}g C</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-6">
                                  <div className="flex items-center bg-stone-100 rounded-2xl p-1">
                                    <button 
                                      onClick={() => updateQuantity(entry.id, -0.5)}
                                      className="w-8 h-8 flex items-center justify-center text-stone-500 hover:bg-white hover:text-emerald-600 rounded-xl transition-all font-black"
                                    >
                                      -
                                    </button>
                                    <span className="w-12 text-center text-sm font-black text-stone-700">
                                      {entry.quantity}x
                                    </span>
                                    <button 
                                      onClick={() => updateQuantity(entry.id, 0.5)}
                                      className="w-8 h-8 flex items-center justify-center text-stone-500 hover:bg-white hover:text-emerald-600 rounded-xl transition-all font-black"
                                    >
                                      +
                                    </button>
                                  </div>
                                  <button 
                                    onClick={() => removeFromLog(entry.id)}
                                    className="w-10 h-10 rounded-xl text-stone-300 hover:bg-red-50 hover:text-red-500 transition-all flex items-center justify-center"
                                  >
                                    <Trash2 size={20} />
                                  </button>
                                </div>
                              </motion.div>
                            ))
                          ) : (
                            <motion.div 
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="text-center py-20 bg-white border-2 border-dashed border-stone-200 rounded-3xl"
                            >
                              <p className="text-stone-400 font-bold">Your log is empty. Start adding food!</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      </motion.div>
                    )}

                    {activeTab === 'stats' && (
                      <motion.div
                        key="stats"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-8"
                      >
                        <div className="space-y-1">
                          <h2 className="text-3xl font-black text-stone-900 tracking-tight">Nutrition Stats</h2>
                          <p className="text-stone-500 font-medium">Visualizing your daily intake.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <StatsCards totals={totals} />
                          <MacroChart macroData={macroData} hasData={log.length > 0} />
                          <NutrientBreakdown totals={totals} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Sidebar Stats (Visible on Desktop) */}
                <aside className="hidden lg:block lg:col-span-5 space-y-8 sticky top-28 h-fit">
                  <div className="bg-emerald-900 text-white rounded-[2.5rem] p-8 shadow-2xl shadow-emerald-200 relative overflow-hidden">
                    <div className="relative z-10 space-y-8">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-emerald-300 text-xs font-black uppercase tracking-[0.2em] mb-2">Daily Summary</p>
                          <h3 className="text-6xl font-black font-mono tracking-tighter">{totals.calories.toLocaleString()}</h3>
                          <p className="text-emerald-400 text-sm font-bold mt-1">TOTAL CALORIES</p>
                        </div>
                        <div className="w-16 h-16 bg-emerald-800/50 rounded-2xl flex items-center justify-center">
                          <Flame className="text-orange-400" size={32} />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-6 pt-8 border-t border-emerald-800/50">
                        <div className="space-y-1">
                          <p className="text-emerald-400 text-[10px] font-black uppercase tracking-wider">Protein</p>
                          <p className="text-2xl font-black font-mono">{totals.protein}<span className="text-xs ml-1 opacity-50">g</span></p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-emerald-400 text-[10px] font-black uppercase tracking-wider">Carbs</p>
                          <p className="text-2xl font-black font-mono">{totals.carbs}<span className="text-xs ml-1 opacity-50">g</span></p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-emerald-400 text-[10px] font-black uppercase tracking-wider">Fat</p>
                          <p className="text-2xl font-black font-mono">{totals.fat}<span className="text-xs ml-1 opacity-50">g</span></p>
                        </div>
                      </div>

                      <div className="pt-4">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-wider text-emerald-400 mb-2">
                          <span>Daily Progress</span>
                          <span>{Math.round((totals.calories / 2500) * 100)}%</span>
                        </div>
                        <div className="h-3 bg-emerald-950 rounded-full overflow-hidden p-0.5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min((totals.calories / 2500) * 100, 100)}%` }}
                            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 rounded-full"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="absolute -right-12 -bottom-12 opacity-5">
                      <Utensils size={240} />
                    </div>
                  </div>

                  <div className="bg-white border border-stone-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
                    <h3 className="text-sm font-black text-stone-800 uppercase tracking-[0.2em]">Macro Distribution</h3>
                    <div className="h-64">
                      <MacroChart macroData={macroData} hasData={log.length > 0} compact />
                    </div>
                    <NutrientBreakdown totals={totals} />
                  </div>
                </aside>
              </div>
            </main>

            {/* Bottom Navigation for Mobile */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-stone-200 px-8 py-4 md:hidden z-30">
              <div className="max-w-xl mx-auto flex justify-between items-center">
                <button 
                  onClick={() => setActiveTab('search')}
                  className={cn("flex flex-col items-center gap-1.5 transition-all", activeTab === 'search' ? "text-emerald-600 scale-110" : "text-stone-400")}
                >
                  <Search size={22} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Search</span>
                </button>
                <button 
                  onClick={() => setActiveTab('log')}
                  className={cn("flex flex-col items-center gap-1.5 transition-all", activeTab === 'log' ? "text-emerald-600 scale-110" : "text-stone-400")}
                >
                  <History size={22} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Log</span>
                </button>
                <button 
                  onClick={() => setActiveTab('stats')}
                  className={cn("flex flex-col items-center gap-1.5 transition-all", activeTab === 'stats' ? "text-emerald-600 scale-110" : "text-stone-400")}
                >
                  <Flame size={22} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Stats</span>
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatsCards({ totals }: { totals: any }) {
  return (
    <div className="col-span-full grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
        <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Calories</p>
        <p className="text-2xl font-black font-mono text-stone-800">{totals.calories}</p>
      </div>
      <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
        <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Protein</p>
        <p className="text-2xl font-black font-mono text-emerald-600">{totals.protein}g</p>
      </div>
      <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
        <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Carbs</p>
        <p className="text-2xl font-black font-mono text-blue-600">{totals.carbs}g</p>
      </div>
      <div className="bg-white border border-stone-200 rounded-3xl p-5 shadow-sm">
        <p className="text-[10px] text-stone-400 font-black uppercase tracking-wider mb-1">Fat</p>
        <p className="text-2xl font-black font-mono text-amber-600">{totals.fat}g</p>
      </div>
    </div>
  );
}

function MacroChart({ macroData, hasData, compact = false }: { macroData: any[], hasData: boolean, compact?: boolean }) {
  return (
    <div className={cn("bg-white border border-stone-200 rounded-3xl p-6 shadow-sm", compact && "border-none shadow-none p-0")}>
      {!compact && <h3 className="text-sm font-black text-stone-800 mb-6 uppercase tracking-widest">Macro Distribution</h3>}
      <div className="h-64">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={macroData}
                cx="50%"
                cy="50%"
                innerRadius={compact ? 50 : 60}
                outerRadius={compact ? 70 : 80}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                {macroData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-stone-300 gap-2">
            <Dna size={32} />
            <span className="text-xs font-bold uppercase tracking-widest">No Data</span>
          </div>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-4">
        {macroData.map(item => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-[10px] font-black text-stone-500 uppercase tracking-wider">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NutrientBreakdown({ totals }: { totals: any }) {
  return (
    <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-6">
      <h3 className="text-sm font-black text-stone-800 uppercase tracking-widest">Nutrient Breakdown</h3>
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-stone-400">Fiber</span>
            <span className="text-stone-800">{totals.fiber}g / 30g</span>
          </div>
          <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden p-0.5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((totals.fiber / 30) * 100, 100)}%` }}
              className="h-full bg-emerald-500 rounded-full" 
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-stone-400">Protein Target</span>
            <span className="text-stone-800">{totals.protein}g / 150g</span>
          </div>
          <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden p-0.5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((totals.protein / 150) * 100, 100)}%` }}
              className="h-full bg-blue-500 rounded-full" 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
