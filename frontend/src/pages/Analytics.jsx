import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  AlertCircle,
  Tag,
  ArrowRight,
  TrendingDown
} from 'lucide-react';

export default function Analytics() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#374151', '#06b6d4'];

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get('http://localhost:8000/dashboard');
        setData(res.data);
      } catch (err) {
        setError("Failed to fetch analytics data. Verify API connection.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-rose-200/80 dark:border-rose-950/20 text-center max-w-xl mx-auto my-8 space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">API Connection Offline</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-5 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const isEmpty = !data || data.transaction_count === 0;

  if (isEmpty) {
    return (
      <div className="text-center max-w-md mx-auto py-12 space-y-6">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto">
          <BarChart3 className="w-8 h-8 text-slate-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">No Analytics Data</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please upload a CSV sheet first to activate category breakdowns and budget dashboards.
          </p>
        </div>
        <button 
          onClick={() => navigate('/upload')}
          className="inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          Upload CSV
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    );
  }

  // Find most expensive category
  const topCategory = data.category_summary[0] || { category: "N/A", amount: 0 };
  const lowestCategory = data.category_summary[data.category_summary.length - 1] || { category: "N/A", amount: 0 };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Expense Analytics</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Deep category profile and allocation rankings.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Category Breakdown Bar Chart */}
        <div className="md:col-span-2 glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Spending by Category</h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Comparing total spending amounts between divisions.</span>
          </div>
          <div className="h-80 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.category_summary} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.3)"/>
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false}/>
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false}/>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 41, 59, 0.95)', 
                    border: 'none', 
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  formatter={(val) => [`$${val.toLocaleString()}`, 'Spent']}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {data.category_summary.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insights & Ranking List */}
        <div className="space-y-6">
          {/* Quick Category Stats */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Category Insights</h3>
            
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">Top Spend Division</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white truncate block max-w-40">{topCategory.category} (${topCategory.amount.toLocaleString()})</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">Lowest Spend Division</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white truncate block max-w-40">{lowestCategory.category} (${lowestCategory.amount.toLocaleString()})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Ranking list */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Category Ranking</h3>
              <div className="space-y-4 overflow-y-auto max-h-60 pr-1">
                {data.category_summary.map((cat, i) => (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 truncate max-w-40">
                        <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {cat.category}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">${cat.amount.toLocaleString()}</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full" 
                        style={{ 
                          width: `${cat.percentage}%`,
                          backgroundColor: COLORS[i % COLORS.length]
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
