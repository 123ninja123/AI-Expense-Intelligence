import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Tag, 
  Trash2, 
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import KPICard from '../components/KPICard';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [clearing, setClearing] = useState(false);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#374151', '#06b6d4'];

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('http://localhost:8000/dashboard');
      setData(res.data);
    } catch (err) {
      setError("Failed to fetch dashboard metrics. Is the backend API running?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleClearData = async () => {
    if (!window.confirm("Are you sure you want to clear all data? This deletes records from local SQLite and BigQuery tables!")) {
      return;
    }
    setClearing(true);
    try {
      await axios.delete('http://localhost:8000/dashboard/clear');
      fetchDashboardData();
    } catch (err) {
      alert("Wipe failed: " + err.message);
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-36 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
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
          onClick={fetchDashboardData}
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
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-800">
          <Clock className="w-8 h-8 text-slate-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">No Financial Records Found</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please upload your financial CSV transaction logs to populate this dashboard and execute ML anomaly detection.
          </p>
        </div>
        <button 
          onClick={() => navigate('/upload')}
          className="inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/10 transition-colors"
        >
          Upload CSV
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Dashboard Overview</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time financial indicators aggregated from logs.</p>
        </div>
        <button 
          onClick={handleClearData}
          disabled={clearing}
          className="flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-xl text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 transition-colors self-start sm:self-auto"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          {clearing ? "Wiping..." : "Wipe Database"}
        </button>
      </div>

      {/* KPI Section */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard 
          title="Total Spending" 
          value={`$${data.total_spending.toLocaleString()}`} 
          icon={DollarSign} 
          description="Cumulative logged expenses"
          color="blue"
        />
        <KPICard 
          title="Average Expense" 
          value={`$${data.average_expense.toLocaleString(undefined, {maximumFractionDigits: 2})}`} 
          icon={TrendingUp} 
          description="Average budget per receipt"
          color="emerald"
        />
        <KPICard 
          title="Highest Expense" 
          value={`$${data.highest_expense.toLocaleString()}`} 
          icon={TrendingDown} 
          description="Peak single spend record"
          color="rose"
        />
        <KPICard 
          title="Logged Receipts" 
          value={data.transaction_count.toString()} 
          icon={Calendar} 
          description="Total clean transaction entries"
          color="purple"
        />
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Monthly Trend Area Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Monthly Expense Timeline</h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Total spending trends month-over-month.</span>
          </div>
          <div className="h-72 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_spending} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.3)"/>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false}/>
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false}/>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(30, 41, 59, 0.95)', 
                    border: 'none', 
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px'
                  }} 
                  formatter={(val) => [`$${val.toLocaleString()}`, 'Amount']}
                />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorSpend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Category Allocation</h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Breakdown of budget share percentage.</span>
          </div>
          <div className="h-60 w-full mt-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.category_summary}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="amount"
                  nameKey="category"
                >
                  {data.category_summary.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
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
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-500 mt-4 overflow-y-auto max-h-16">
            {data.category_summary.map((entry, index) => (
              <div key={entry.category} className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span className="truncate">{entry.category} ({entry.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="glass-panel rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200/80 dark:border-slate-800/80">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Transactions</h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">List of latest transactions uploaded.</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/80 dark:border-slate-800/80">
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {data.recent_transactions.map((tx, i) => (
                <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300 transition-colors">
                  <td className="px-6 py-3.5 font-medium">{tx.date}</td>
                  <td className="px-6 py-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                      <Tag className="w-3 h-3 text-slate-400 shrink-0" />
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 max-w-xs truncate">{tx.description}</td>
                  <td className="px-6 py-3.5 text-right font-bold text-slate-900 dark:text-white">${tx.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
