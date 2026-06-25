"use client";

import { useState, useEffect } from "react";
import { Bot, Key, Server, Save, CheckCircle2, AlertCircle } from "lucide-react";

export default function AIConfigPage() {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });
  const [credits, setCredits] = useState<{ usage: number; limit: number | null; isFree: boolean } | null>(null);
  const [totalTokens, setTotalTokens] = useState<number>(0);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch("/api/officer/system-config");
      if (res.ok) {
        const data = await res.json();
        setApiKey(data.openRouterApiKey || "");
        setModel(data.openRouterModel || "meta-llama/llama-3-8b-instruct");
        setTotalTokens(data.totalTokensUsed || 0);
      }
    } catch (e) {
      console.error("Failed to load config");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus({ type: null, message: "" });
    try {
      const res = await fetch("/api/officer/system-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          openRouterApiKey: apiKey,
          openRouterModel: model,
        }),
      });
      
      if (res.ok) {
        setStatus({ type: "success", message: "Configuration saved successfully." });
      } else {
        const data = await res.json();
        setStatus({ type: "error", message: data.error || "Failed to save configuration." });
      }
    } catch (e) {
      setStatus({ type: "error", message: "Network error occurred." });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setStatus({ type: null, message: "" });
    setCredits(null);
    try {
      const res = await fetch("/api/officer/system-config/test-key", { method: "POST" });
      const data = await res.json();
      
      if (res.ok) {
        setStatus({ type: "success", message: "Connection successful! Key is valid." });
        setCredits({
          usage: data.data.usage,
          limit: data.data.limit,
          isFree: data.data.is_free_tier,
        });
      } else {
        setStatus({ type: "error", message: data.error || "Failed to authenticate with OpenRouter." });
      }
    } catch (e) {
      setStatus({ type: "error", message: "Network error occurred while testing connection." });
    } finally {
      setTesting(false);
    }
  };

  const suggestedModels = [
    "meta-llama/llama-3-8b-instruct",
    "meta-llama/llama-3-70b-instruct",
    "google/gemini-flash-1.5",
    "anthropic/claude-3-haiku",
    "openai/gpt-4o-mini"
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
      </div>
    );
  }

  return (
    <div className="relative pb-24">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-rose-50/50 to-transparent -z-10 pointer-events-none" />
      
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
              <Bot className="w-8 h-8 text-rose-500" />
              AI Integration Settings
            </h1>
            <p className="text-slate-500 mt-2 text-base">Configure OpenRouter API integration for automated mock interviews and intelligent tracking.</p>
          </div>
        </div>

        {status.message && (
          <div className={`p-4 rounded-xl flex items-start gap-3 border ${
            status.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            {status.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            )}
            <p className="text-sm font-medium">{status.message}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6">
              
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Key className="w-5 h-5 text-slate-400" />
                  OpenRouter API Key
                </h3>
                <p className="text-sm text-slate-500">Provide your OpenRouter API key. It will be stored securely and used across the platform for AI tasks.</p>
                
                <input
                  type="text"
                  placeholder="sk-or-v1-..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all font-mono"
                />
              </div>

              <hr className="border-slate-100" />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Server className="w-5 h-5 text-slate-400" />
                  Default AI Model
                </h3>
                <p className="text-sm text-slate-500">Select or type the model identifier you wish to use for intelligent evaluations.</p>
                
                <div className="space-y-3">
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all font-mono"
                  />
                  
                  <div className="flex flex-wrap gap-2">
                    {suggestedModels.map(sm => (
                      <button
                        key={sm}
                        onClick={() => setModel(sm)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          model === sm 
                            ? 'bg-rose-50 border-rose-200 text-rose-700' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {sm}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-4">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-colors disabled:opacity-70"
                >
                  {saving ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {saving ? "Saving..." : "Save Configuration"}
                </button>
                
                <button
                  onClick={handleTestConnection}
                  disabled={testing}
                  className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-medium transition-colors disabled:opacity-70"
                >
                  {testing ? "Testing..." : "Test Connection"}
                </button>
              </div>

            </div>
          </div>

          <div className="md:col-span-1 space-y-6">
            <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
              
              <h3 className="text-lg font-semibold mb-6 relative z-10">Usage & Limits</h3>
              
              {credits ? (
                <div className="space-y-6 relative z-10">
                  <div>
                    <p className="text-sm text-slate-400 mb-1">Total Usage</p>
                    <p className="text-3xl font-bold text-emerald-400">${credits.usage.toFixed(4)}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-slate-400 mb-1">Credit Limit</p>
                    <p className="text-xl font-semibold">
                      {credits.limit ? `$${credits.limit.toFixed(2)}` : "Unlimited"}
                    </p>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-800">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      credits.isFree ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {credits.isFree ? 'Free Tier' : 'Paid Tier'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-center relative z-10 border border-slate-800 border-dashed rounded-xl">
                  <Server className="w-8 h-8 text-slate-600 mb-3" />
                  <p className="text-sm text-slate-400">Click "Test Connection" to fetch live credit limits.</p>
                </div>
              )}
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden border border-slate-800">
              <h3 className="text-lg font-semibold mb-2 relative z-10 text-rose-400">Platform Telemetry</h3>
              <p className="text-sm text-slate-400 mb-4">Total AI tokens consumed by Resume Scans and Mock Interviews across all students.</p>
              <div>
                <p className="text-4xl font-black text-white">{totalTokens?.toLocaleString() || "0"}</p>
                <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Tokens Processed</p>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
              <h4 className="font-medium text-slate-900 mb-2">Need an API Key?</h4>
              <p className="text-sm text-slate-500 mb-4">Create an account at OpenRouter.ai to generate a secure API key.</p>
              <a 
                href="https://openrouter.ai/keys" 
                target="_blank" 
                rel="noreferrer"
                className="text-sm font-medium text-rose-600 hover:underline"
              >
                Get API Key &rarr;
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
