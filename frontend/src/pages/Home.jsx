import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UploadCloud, 
  BrainCircuit, 
  Cpu, 
  LineChart, 
  ShieldAlert, 
  ArrowRight,
  TrendingUp,
  Sparkles
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      title: "GPU Data Acceleration",
      description: "Uses NVIDIA RAPIDS (cuDF) to clean, load, and validate CSV tables up to 50x faster, falling back to pandas on CPUs.",
      icon: Cpu,
      color: "text-blue-500 bg-blue-500/10"
    },
    {
      title: "Generative AI Recommendations",
      description: "Feeds anonymized aggregated telemetry to Google Gemini to get actionable savings tips, risk ratings, and custom advice.",
      icon: BrainCircuit,
      color: "text-purple-500 bg-purple-500/10"
    },
    {
      title: "Isolation Forest Anomaly Detection",
      description: "Utilizes advanced unsupervised machine learning to inspect transaction volume/outliers and pinpoint leakage risks.",
      icon: ShieldAlert,
      color: "text-rose-500 bg-rose-500/10"
    },
    {
      title: "Predictive Spending Forecasts",
      description: "Applies linear regression on historical timelines to predict next month's spending run rates, ensuring budget control.",
      icon: TrendingUp,
      color: "text-emerald-500 bg-emerald-500/10"
    }
  ];

  return (
    <div className="space-y-12 py-4">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-600 dark:text-blue-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Hackathon Edition: AI Expense Intelligence</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Turn Raw Financial Logs into <span className="text-gradient">Actionable Analytics</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
          Clean, analyze, and forecast your personal or organizational budget. Harnessing Google Cloud, NVIDIA RAPIDS, and Gemini AI to supercharge your financial decision making.
        </p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
          <button 
            onClick={() => navigate('/upload')}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-3.5 text-sm font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/25 transition-all duration-200"
          >
            <UploadCloud className="w-4.5 h-4.5 mr-2 shrink-0" />
            Upload Expense CSV
            <ArrowRight className="w-4.5 h-4.5 ml-2 shrink-0" />
          </button>
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-3.5 text-sm font-semibold rounded-xl bg-white dark:bg-dark-card hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800/80 transition-all duration-200"
          >
            <LineChart className="w-4.5 h-4.5 mr-2 shrink-0" />
            Open Dashboard
          </button>
        </div>
      </div>

      {/* Grid Features */}
      <div className="grid md:grid-cols-2 gap-6 pt-6">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <div key={i} className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 hover:shadow-md transition-all duration-200 flex gap-4">
              <div className={`p-3 rounded-xl shrink-0 h-12 w-12 flex items-center justify-center ${f.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {f.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cloud & Edge Tech Stack */}
      <div className="glass-panel p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 text-center space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Powered By Modern Enterprise Technologies
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 items-center max-w-4xl mx-auto pt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
            Google Cloud Storage
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
            Google BigQuery
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
            NVIDIA RAPIDS (cuDF)
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
            Google Gemini API
          </div>
        </div>
      </div>
    </div>
  );
}
