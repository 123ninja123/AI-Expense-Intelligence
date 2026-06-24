import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Sparkles, 
  AlertCircle, 
  HelpCircle, 
  ArrowRight,
  TrendingDown,
  ShieldAlert,
  ListTodo,
  AlertTriangle,
  Lightbulb,
  Tag
} from 'lucide-react';

export default function AIInsights() {
  const navigate = useNavigate();
  const [recData, setRecData] = useState(null);
  const [anomalyData, setAnomalyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [recRes, anomalyRes] = await Promise.all([
        axios.get('http://localhost:8000/recommendations'),
        axios.get('http://localhost:8000/anomalies')
      ]);
      setRecData(recRes.data);
      setAnomalyData(anomalyRes.data);
    } catch (err) {
      setError("Failed to compile AI insights or anomalous lists. Verify backend API.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
          onClick={fetchData}
          className="px-5 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  const hasData = recData && (recData.financial_health_score !== 50 || anomalyData?.anomaly_count > 0);

  if (!hasData) {
    return (
      <div className="text-center max-w-md mx-auto py-12 space-y-6">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto">
          <Sparkles className="w-8 h-8 text-slate-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">No AI Analysis</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Upload transaction logs to prompt Gemini and run anomaly filters.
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

  const score = recData.financial_health_score || 70;
  const scoreColors = score >= 80 
    ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' 
    : score >= 60 
      ? 'text-amber-500 border-amber-500/20 bg-amber-500/5' 
      : 'text-rose-500 border-rose-500/20 bg-rose-500/5';

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white font-sans flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-purple-500 fill-purple-500/10 shrink-0" />
          AI & Machine Learning Insights
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Custom financial advise formulated by Gemini and anomaly classification models.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Column: Recommendations & Saving Tips */}
        <div className="md:col-span-2 space-y-6">
          {/* Executive Summary */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Lightbulb className="w-4.5 h-4.5 text-amber-500 shrink-0" />
              Executive Financial Advisory
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {recData.expense_summary}
            </p>
          </div>

          {/* Actionable Tips */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ListTodo className="w-4.5 h-4.5 text-blue-500 shrink-0" />
              Savings Action Checklist
            </h3>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {recData.savings_tips.map((tip, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/40 dark:border-slate-800/40 space-y-1.5 hover:shadow-sm transition-all">
                  <span className="text-[10px] font-bold text-slate-400">TIP #{idx+1}</span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Health Score & Risk Callouts */}
        <div className="space-y-6">
          {/* Health Score Gauge */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm text-center flex flex-col items-center justify-center gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Financial Health Score</h3>
            
            <div className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center ${scoreColors} shadow-inner`}>
              <span className="text-4xl font-black tracking-tight">{score}</span>
              <span className="text-[10px] font-bold uppercase mt-1">out of 100</span>
            </div>
            
            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
              Based on budget fluctuations, savings velocity, and outliers.
            </p>
          </div>

          {/* Risk Alerts */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
              AI Risk Alerts
            </h3>
            
            <div className="space-y-3">
              {recData.risk_alerts.map((alert, idx) => (
                <div key={idx} className="flex gap-2.5 p-3 rounded-xl bg-rose-500/5 dark:bg-rose-950/10 border border-rose-500/10 dark:border-rose-900/20 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1.5"></span>
                  <p className="text-slate-600 dark:text-slate-300 leading-normal">{alert}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Isolation Forest Anomaly Section */}
      <div className="glass-panel rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-500 shrink-0" />
              Machine Learning Outliers Flagged
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Transactions marked as anomalies by Isolation Forest models.</span>
          </div>
          <span className="px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-600 dark:text-rose-400 shrink-0">
            {anomalyData?.anomaly_count || 0} Flagged
          </span>
        </div>
        
        {!anomalyData || anomalyData.anomaly_count === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 leading-normal">
            No spending anomalies detected by the Isolation Forest model. Transaction amounts conform to normal levels.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/80 dark:border-slate-800/80">
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Description</th>
                  <th className="px-6 py-3.5">Reason / Alert</th>
                  <th className="px-6 py-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {anomalyData.anomalies.map((anom, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300 transition-colors">
                    <td className="px-6 py-3.5 font-medium">{anom.date}</td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-400 font-medium">
                        <Tag className="w-3 h-3 text-rose-400 shrink-0" />
                        {anom.category}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 max-w-xs truncate">{anom.description}</td>
                    <td className="px-6 py-3.5 text-slate-550 dark:text-slate-400 italic font-mono text-[10px]">{anom.reason}</td>
                    <td className="px-6 py-3.5 text-right font-bold text-rose-600 dark:text-rose-400">${anom.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
