"use client";

import { motion } from "framer-motion";
import { BookOpen, Calendar, Utensils, Bell, MessageSquare } from "lucide-react";

export default function RightSidebar() {
  const quickActions = [
    { title: "Library", subtitle: "Find books", icon: <BookOpen size={24} className="text-blue-400" />, glow: "neon-glow" },
    { title: "Schedule", subtitle: "View classes", icon: <Calendar size={24} className="text-cyan-400" />, glow: "shadow-[0_0_15px_rgba(0,255,255,0.3)]" },
    { title: "Food", subtitle: "Order now", icon: <Utensils size={24} className="text-purple-400" />, glow: "neon-glow-purple" },
    { title: "Reminders", subtitle: "Set alerts", icon: <Bell size={24} className="text-emerald-400" />, glow: "shadow-[0_0_15px_rgba(52,211,153,0.3)]" },
  ];

  return (
    <motion.aside 
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-80 h-full p-6 flex flex-col bg-black/20 border-l border-white/5 backdrop-blur-sm"
    >
      <div className="mb-8">
        <h3 className="text-slate-400 text-sm font-medium mb-4 text-center">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-4">
          {quickActions.map((action, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.05, y: -5 }}
              className={`glass-panel p-4 rounded-3xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${action.glow}`}
            >
              <div className="mb-1">{action.icon}</div>
              <h4 className="text-white text-sm font-semibold">{action.title}</h4>
              <p className="text-slate-500 text-xs">{action.subtitle}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-auto">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="glass-panel p-4 rounded-2xl flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <MessageSquare size={18} className="text-blue-400" />
            <span className="text-white text-sm font-medium">View conversation</span>
          </div>
          <span className="text-slate-500 text-xs">4 messages</span>
        </motion.div>
      </div>
    </motion.aside>
  );
}
