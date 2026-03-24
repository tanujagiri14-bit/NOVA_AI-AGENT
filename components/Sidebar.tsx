"use client";

import { motion } from "framer-motion";
import { LayoutDashboard, BookOpen, Calendar, Utensils, Settings, ChevronLeft } from "lucide-react";

export default function Sidebar() {
  const menuItems = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Book Library", icon: <BookOpen size={20} /> },
    { name: "Check Timetable", icon: <Calendar size={20} />, active: true },
    { name: "Order Food", icon: <Utensils size={20} /> },
    { name: "Notifications", icon: <Settings size={20} /> }, // Using settings icon for now, later Bell
  ];

  return (
    <motion.aside 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 h-full flex flex-col justify-between py-6 px-4 bg-black/40 border-r border-white/5 backdrop-blur-md"
    >
      <div>
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 rounded-full border border-blue-500 flex items-center justify-center neon-glow">
            <span className="text-blue-400 font-bold text-xl">N</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-xl tracking-wide">NOVA</h1>
            <p className="text-xs text-slate-400 uppercase tracking-wider">AI Assistant</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 ${
                item.active 
                  ? "bg-blue-900/40 text-blue-400 neon-glow" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.icon}
              <span className="font-medium text-sm">{item.name}</span>
            </motion.button>
          ))}
        </nav>
      </div>

      <div className="space-y-4">
        <button className="flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-white transition-colors w-full">
          <Settings size={20} />
          <span className="text-sm font-medium">Settings</span>
        </button>
        <div className="flex justify-center pt-4 border-t border-white/5">
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors">
            <ChevronLeft size={16} className="text-slate-400" />
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
