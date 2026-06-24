import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  TrendingUp, 
  AlertCircle, 
  HelpCircle, 
  ArrowRight,
  TrendingDown,
  Activity,
  Gauge
} from 'lucide-react';
import { 
  ComposedChart, 
  Line, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

export default function Forecast() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchForecast = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get('http://localhost:8000/forecast');
        setData(res.data);
      } catch (err) {
        setError("Failed to fetch spending forecast. Verify API connectivity.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchForecast();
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

  const isEmpty = !data || data.historical.length === 0;

  if (isEmpty) {
    return (
      <div className="text-center max-w-md mx-auto py-12 space-y-6">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto">
          <TrendingUp className="w-8 h-8 text-slate-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">No Forecast Available</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Provide monthly expense rows to calculate linear regression projections.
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

  // Build charting data: Append next month forecast point to historical data
  const chartData = data.historical.map(item => ({
    month: item.month,
    historical: item.amount,
    forecast: null
  }));

  // Append a connector point for the forecast line
  if (chartData.length > 0) {
    const lastHistorical = chartData[chartData.length - 1];
    
    // Find next month name (simple string increment or just "Next Month" label)
    let nextMonthLabel = "Forecast";
    try {
      const parts = lastHistorical.month.split('-');
      if (parts.length === 2) {
        let year = parseInt(parts[0]);
        let month = parseInt(parts[1]);
        month += 1;
        if (month > 12) {
          month = 1;
          year += 1;
        }
        nextMonthLabel = `${year}-${month.toString().padStart(2, '0')}`;
      }
    } catch(e) {}

    // Add connector point
    chartData[chartData.length - 1].forecast = lastHistorical.historical;
    
    // Add predicted point
    chartData.push({
      month: nextMonthLabel,
      historical: null,
      forecast: data.predicted_next_month
    });
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">Spending Forecast</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Machine Learning (Linear Regression) budgeting projections.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Forecast Timeline Chart */}
        <div className="md:col-span-2 glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Predictive Expense Timeline</h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Historical billing levels extended by one month of prediction (dashed).</span>
          </div>
          <div className="h-80 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHist" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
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
                  formatter={(val, name) => {
                    const label = name === 'historical' ? 'Actual spend' : 'Forecast prediction';
                    return [`$${val.toLocaleString()}`, label];
                  }}
                />
                <Area type="monotone" dataKey="historical" fill="url(#colorHist)" stroke="none" />
                <Line type="monotone" dataKey="historical" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="forecast" stroke="#8b5cf6" strokeWidth={2.5} strokeDasharray="5 5" dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Prediction Cards */}
        <div className="space-y-6">
          {/* Target Box */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Next Month Target</h3>
            <div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                ${data.predicted_next_month.toLocaleString()}
              </span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                Estimated budget requirement for the next billing cycle.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-200/40 dark:border-slate-800/40 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-slate-400" />
                  Model Confidence
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-28" title={data.confidence}>
                  {data.confidence}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-slate-400" />
                  Trend Vector
                </span>
                <span className={`font-bold capitalize flex items-center gap-1 ${
                  data.trend === 'upward' 
                    ? 'text-rose-600 dark:text-rose-400' 
                    : data.trend === 'downward' 
                      ? 'text-emerald-600 dark:text-emerald-400' 
                      : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {data.trend === 'upward' ? <TrendingUp className="w-3.5 h-3.5" /> : data.trend === 'downward' ? <TrendingDown className="w-3.5 h-3.5" /> : null}
                  {data.trend}
                </span>
              </div>
            </div>
          </div>

          {/* Model Explanation */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mb-2">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              How it works
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              This system aggregates your transaction database into monthly bins. It trains a <strong>Linear Regression</strong> model where <em>X</em> represents historical monthly indexes and <em>Y</em> represents total spending sums. 
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2">
              The model projects the line equation forward to predict the next month's envelope. R² value indicates fit quality.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
