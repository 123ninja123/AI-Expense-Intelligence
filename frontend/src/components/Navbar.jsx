import React, { useState, useEffect } from 'react';
import { Menu, Sun, Moon, Database, Cpu, Cloud, Sparkles } from 'lucide-react';
import axios from 'axios';

export default function Navbar({ toggleSidebar, isDarkMode, setIsDarkMode }) {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    const fetchHealthStatus = async () => {
      try {
        const res = await axios.get('http://localhost:8000/health');
        setHealth(res.data);
      } catch (err) {
        console.warn("Unable to fetch health status. API might be offline.");
      }
    };
    fetchHealthStatus();
    
    // Refresh health status every 20 seconds
    const interval = setInterval(fetchHealthStatus, 20000);
    return () => clearInterval(interval);
  }, []);

  const isGpu = health?.gpu_acceleration?.available;
  const isCloud = health?.cloud_integrations?.bigquery_enabled && health?.cloud_integrations?.google_cloud_storage_enabled;
  const isGemini = health?.cloud_integrations?.gemini_api_enabled;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white/80 dark:bg-dark-card/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button 
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base font-semibold text-slate-800 dark:text-slate-200">
          Financial Intelligence Hub
        </h1>
      </div>

      {/* Right: Status Indicators & Dark Mode Toggle */}
      <div className="flex items-center gap-4">
        {/* Status Indicators */}
        <div className="hidden sm:flex items-center gap-3 text-xs">
          {/* GPU Status */}
          <div 
            title={isGpu ? "GPU Acceleration Active (cuDF)" : "GPU Acceleration Inactive (Pandas Fallback)"}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full border ${
              isGpu 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50' 
                : 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{isGpu ? "cuDF GPU" : "Pandas CPU"}</span>
          </div>

          {/* Cloud Integration Status */}
          <div 
            title={isCloud ? "Google Cloud BigQuery & GCS Connected" : "Local Mock Storage Active (Cloud Offline)"}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full border ${
              isCloud 
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/50' 
                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{isCloud ? "Cloud Connected" : "Local DB"}</span>
          </div>

          {/* Gemini API Status */}
          <div 
            title={isGemini ? "Gemini AI Advisor Connected" : "Local Advisor Active (Gemini API Offline)"}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full border ${
              isGemini 
                ? 'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/50' 
                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isGemini ? "Gemini Live" : "Local AI"}</span>
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 transition-colors"
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
        </button>
      </div>
    </header>
  );
}
