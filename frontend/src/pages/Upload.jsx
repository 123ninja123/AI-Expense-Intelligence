import React, { useState } from 'react';
import axios from 'axios';
import { 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Cpu, 
  Zap, 
  Clock, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Upload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [successMetrics, setSuccessMetrics] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setSuccessMetrics(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith('.csv')) {
        setFile(droppedFile);
        setError(null);
        setSuccessMetrics(null);
      } else {
        setError("Invalid file format. Only CSV files are allowed.");
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select or drop a CSV file first.");
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessMetrics(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("http://localhost:8000/upload", formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSuccessMetrics(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Upload failed. Verify API connection and CSV schema.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white font-sans">Upload Financial Data</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Import CSV transaction statements to feed BigQuery, ML algorithms, and Gemini.</p>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        {/* Upload Widget */}
        <div className="md:col-span-3 space-y-4">
          <form onSubmit={handleUpload} className="space-y-4">
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="glass-panel border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-2xl p-8 text-center cursor-pointer transition-colors duration-150 flex flex-col items-center justify-center min-h-64"
            >
              <input 
                type="file" 
                id="csv-file-input"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="csv-file-input" className="cursor-pointer flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {file ? file.name : "Select or drag CSV file"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {file ? `${(file.size / 1024).toFixed(1)} KB` : "Max file size: 5MB. Must contain date, category, amount, description."}
                  </p>
                </div>
              </label>
            </div>

            <button 
              type="submit"
              disabled={uploading}
              className="w-full py-3 text-sm font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/10 hover:shadow-lg disabled:opacity-50 transition-all duration-200"
            >
              {uploading ? "Ingesting and Cleaning..." : "Start Ingestion Pipeline"}
            </button>
          </form>

          {error && (
            <div className="glass-panel p-4 rounded-xl border border-rose-200 dark:border-rose-950/20 bg-rose-500/5 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-rose-800 dark:text-rose-400">Processing Error</h4>
                <p className="text-xs text-rose-700 dark:text-rose-500/90 mt-1 leading-normal">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Info Panel / Success Stats */}
        <div className="md:col-span-2 space-y-4">
          {!successMetrics ? (
            <div className="glass-panel p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm h-full flex flex-col justify-between space-y-4 min-h-64">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">CSV Schema Guide</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                  Your statements must contain the following columns (case-insensitive):
                </p>
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-400 space-y-2 mt-4 font-mono pl-1">
                  <li><span className="font-semibold">date</span>: YYYY-MM-DD or standard formats</li>
                  <li><span className="font-semibold">category</span>: Food, Transport, Rent, Shopping etc.</li>
                  <li><span className="font-semibold">amount</span>: Numerical transaction cost</li>
                  <li><span className="font-semibold">description</span>: Notes or vendor name</li>
                </ul>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <span className="font-bold block mb-1">Pipeline Note</span>
                CSV files are first validated, duplicates are dropped, and records are mirrored to Google Cloud Storage (GCS) and BigQuery.
              </div>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-2xl border border-emerald-500/20 dark:border-emerald-950/20 shadow-sm space-y-6">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h3 className="text-sm font-bold">Ingestion Complete</h3>
              </div>

              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Rows Ingested</span>
                  <span className="font-bold text-slate-900 dark:text-white">{successMetrics.rows_processed}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Storage Location</span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-40" title={successMetrics.storage_path}>
                    {successMetrics.storage_path.startsWith("gs://") ? "Google Cloud (GCS)" : "Local Filesystem"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs border-t border-slate-200/80 dark:border-slate-800/80 pt-3">
                  <span className="text-slate-500 dark:text-slate-400">Processor Engine</span>
                  <span className="font-bold text-blue-500 flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" />
                    {successMetrics.performance_metrics.engine_used}
                  </span>
                </div>
              </div>

              {/* Performance Speedup Widget */}
              <div className="bg-gradient-to-br from-blue-500/5 to-indigo-500/5 dark:from-blue-500/10 dark:to-indigo-500/10 p-4 rounded-xl border border-blue-500/10 dark:border-blue-500/20 flex flex-col justify-between h-32">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">GPU Speedup</span>
                    <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                      {successMetrics.performance_metrics.speedup_factor}x
                    </h4>
                  </div>
                  <div className="p-1.5 rounded-lg bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border border-yellow-500/20">
                    <Zap className="w-4 h-4 fill-yellow-500/20" />
                  </div>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 border-t border-slate-200/40 dark:border-slate-800/40 pt-2 mt-2">
                  <span className="flex items-center gap-0.5">
                    <Clock className="w-3 h-3" />
                    CPU: {successMetrics.performance_metrics.cpu_time_ms}ms
                  </span>
                  <span>
                    GPU: {successMetrics.performance_metrics.gpu_time_ms}ms
                  </span>
                </div>
              </div>

              <button 
                onClick={() => navigate('/dashboard')}
                className="w-full flex items-center justify-center px-4 py-2.5 text-xs font-semibold rounded-xl bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white hover:bg-slate-800 dark:hover:bg-white transition-colors"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
