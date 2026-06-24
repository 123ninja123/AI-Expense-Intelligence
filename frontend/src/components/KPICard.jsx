import React from 'react';

export default function KPICard({ title, value, icon: Icon, description, trend, trendType, color = 'blue' }) {
  const colorSchemes = {
    blue: {
      bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      border: 'border-blue-500/20'
    },
    emerald: {
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-500/20'
    },
    amber: {
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      border: 'border-amber-500/20'
    },
    purple: {
      bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      border: 'border-purple-500/20'
    },
    rose: {
      bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
      border: 'border-rose-500/20'
    }
  };

  const scheme = colorSchemes[color] || colorSchemes.blue;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between h-36 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
            {title}
          </span>
          <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`p-2.5 rounded-xl ${scheme.bg} ${scheme.border} border`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      
      <div className="flex items-center gap-1.5 mt-4 text-xs">
        {trend && (
          <span className={`font-semibold ${
            trendType === 'positive' 
              ? 'text-emerald-600 dark:text-emerald-400' 
              : trendType === 'negative' 
                ? 'text-rose-600 dark:text-rose-400' 
                : 'text-slate-500 dark:text-slate-400'
          }`}>
            {trend}
          </span>
        )}
        <span className="text-slate-500 dark:text-slate-400 truncate">
          {description}
        </span>
      </div>
    </div>
  );
}
