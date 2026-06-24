import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Settings as SettingsIcon, 
  Database, 
  Cloud, 
  Cpu, 
  Sparkles, 
  AlertCircle,
  Key,
  Shield,
  FileJson
} from 'lucide-react';

export default function Settings() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get('http://localhost:8000/health');
        setConfig(res.data);
      } catch (err) {
        setError("Failed to fetch settings from health endpoint. Verify backend is running.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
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

  const cloud = config?.cloud_integrations;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white font-sans flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-slate-600 dark:text-slate-400 shrink-0" />
          System Settings & Environment
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Inspect system variables, performance acceleration state, and cloud connections.</p>
      </div>

      {/* Integration Status Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* GPU card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between min-h-36">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">GPU Acceleration</span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                {config.gpu_acceleration?.available ? "RAPIDS cuDF Active" : "Pandas CPU Fallback"}
              </h4>
            </div>
            <div className={`p-2 rounded-xl border ${
              config.gpu_acceleration?.available 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' 
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
            }`}>
              <Cpu className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            {config.gpu_acceleration?.available 
              ? "Backend is running with GPU-accelerated cuDF parsing libraries." 
              : "No NVIDIA CUDA GPU detected. Falling back to pandas CPU runtime."}
          </span>
        </div>

        {/* Database Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between min-h-36">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Storage & Database</span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                {cloud?.bigquery_enabled ? "BigQuery Connected" : "Local SQLite Active"}
              </h4>
            </div>
            <div className={`p-2 rounded-xl border ${
              cloud?.bigquery_enabled 
                ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20' 
                : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'
            }`}>
              <Database className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate" title={config.local_paths?.db_path}>
            {cloud?.bigquery_enabled 
              ? "Syncing tables directly to Cloud BigQuery." 
              : `Saving transactions to local SQLite: ${config.local_paths?.db_path}`}
          </span>
        </div>

        {/* AI advisor */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between min-h-36">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Generative AI</span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                {cloud?.gemini_api_enabled ? "Gemini Live Link" : "Local Rule Advisor"}
              </h4>
            </div>
            <div className={`p-2 rounded-xl border ${
              cloud?.gemini_api_enabled 
                ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20' 
                : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'
            }`}>
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            {cloud?.gemini_api_enabled 
              ? "Sending prompts to Gemini Generative AI models." 
              : "GEMINI_API_KEY is empty. Generating recommendations locally."}
          </span>
        </div>
      </div>

      {/* Cloud Configuration Guide */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Cloud className="w-4.5 h-4.5 text-blue-500 shrink-0" />
            How to Connect Google Cloud & Gemini API
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
            To unlock BigQuery pipelines, Google Cloud Storage uploads, and live Gemini AI advice, update the variables inside your <code className="font-mono bg-slate-100 dark:bg-slate-900 p-0.5 rounded text-[11px]">.env</code> file in the project root:
          </p>
        </div>

        <div className="space-y-4">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0 flex items-center justify-center">
              1
            </div>
            <div className="space-y-1.5 pt-0.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-slate-400" />
                Gemini API Key
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                Visit Google AI Studio and copy your free-tier Gemini API key. Set:
              </p>
              <code className="block font-mono bg-slate-100 dark:bg-slate-900 p-2 rounded text-[11px] text-slate-800 dark:text-slate-300">
                GEMINI_API_KEY=your_copied_gemini_key_here
              </code>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0 flex items-center justify-center">
              2
            </div>
            <div className="space-y-1.5 pt-0.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-slate-400" />
                GCP Credentials Service Account JSON
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                In Google Cloud Console, create a service account with **BigQuery Admin** and **Storage Admin** roles. Download the keys as JSON, place it in the project directory, and reference it:
              </p>
              <code className="block font-mono bg-slate-100 dark:bg-slate-900 p-2 rounded text-[11px] text-slate-800 dark:text-slate-300">
                GCP_PROJECT_ID=your-project-id<br/>
                GCP_SERVICE_ACCOUNT_JSON=./credentials-key.json<br/>
                GCS_BUCKET_NAME=your-gcs-bucket-name<br/>
                BQ_DATASET_NAME=your_bigquery_dataset
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
