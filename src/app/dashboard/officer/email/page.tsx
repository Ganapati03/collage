"use client";

import { useState, useEffect } from "react";
import { Mail, Settings, LayoutTemplate, Save, CheckCircle2, AlertCircle, Plus, Edit2, Trash2 } from "lucide-react";

export default function EmailSystemPage() {
  const [activeTab, setActiveTab] = useState<"smtp" | "templates">("smtp");
  
  // SMTP State
  const [smtpEmail, setSmtpEmail] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [testEmail, setTestEmail] = useState("");
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  
  // Templates State
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [templateForm, setTemplateForm] = useState({ name: "", subject: "", body: "" });
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

  // Global Status
  const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });

  useEffect(() => {
    fetchConfig();
    fetchTemplates();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch("/api/officer/system-config");
      if (res.ok) {
        const data = await res.json();
        setSmtpEmail(data.smtpEmail || "");
        setSmtpPassword(data.smtpPassword || "");
      }
    } catch (e) {
      console.error("Failed to load config");
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await fetch("/api/officer/email-templates");
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates || []);
      }
    } catch (e) {
      console.error("Failed to load templates");
    } finally {
      setLoadingTemplates(false);
    }
  };

  const handleSaveSmtp = async () => {
    setSavingSmtp(true);
    setStatus({ type: null, message: "" });
    try {
      const res = await fetch("/api/officer/system-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ smtpEmail, smtpPassword }),
      });
      if (res.ok) {
        setStatus({ type: "success", message: "SMTP Configuration saved successfully." });
      } else {
        const data = await res.json();
        setStatus({ type: "error", message: data.error || "Failed to save configuration." });
      }
    } catch (e) {
      setStatus({ type: "error", message: "Network error occurred." });
    } finally {
      setSavingSmtp(false);
    }
  };

  const handleTestSmtp = async () => {
    if (!testEmail) {
      setStatus({ type: "error", message: "Please enter an email address to send the test to." });
      return;
    }
    setTestingSmtp(true);
    setStatus({ type: null, message: "" });
    try {
      const res = await fetch("/api/officer/system-config/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: "success", message: data.message });
      } else {
        setStatus({ type: "error", message: data.error || "Failed to send test email." });
      }
    } catch (e) {
      setStatus({ type: "error", message: "Network error occurred while testing connection." });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateForm.name || !templateForm.subject || !templateForm.body) {
      setStatus({ type: "error", message: "All template fields are required." });
      return;
    }
    setSavingTemplate(true);
    setStatus({ type: null, message: "" });
    
    try {
      const url = selectedTemplate ? `/api/officer/email-templates/${selectedTemplate._id}` : "/api/officer/email-templates";
      const method = selectedTemplate ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(templateForm),
      });
      const data = await res.json();
      
      if (res.ok) {
        setStatus({ type: "success", message: "Template saved successfully!" });
        setSelectedTemplate(null);
        setTemplateForm({ name: "", subject: "", body: "" });
        fetchTemplates();
      } else {
        setStatus({ type: "error", message: data.error || "Failed to save template." });
      }
    } catch (e) {
      setStatus({ type: "error", message: "Network error occurred." });
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm("Are you sure you want to delete this template?")) return;
    setStatus({ type: null, message: "" });
    try {
      const res = await fetch(`/api/officer/email-templates/${id}`, { method: "DELETE" });
      if (res.ok) {
        setStatus({ type: "success", message: "Template deleted successfully." });
        if (selectedTemplate?._id === id) {
          setSelectedTemplate(null);
          setTemplateForm({ name: "", subject: "", body: "" });
        }
        fetchTemplates();
      } else {
        setStatus({ type: "error", message: "Failed to delete template." });
      }
    } catch (e) {
      setStatus({ type: "error", message: "Network error occurred." });
    }
  };

  const editTemplate = (t: any) => {
    setSelectedTemplate(t);
    setTemplateForm({ name: t.name, subject: t.subject, body: t.body });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative pb-24">
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-rose-50/50 to-transparent -z-10 pointer-events-none" />
      
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
              <Mail className="w-8 h-8 text-rose-500" />
              Email System
            </h1>
            <p className="text-slate-500 mt-2 text-base">Configure Google Free SMTP and build automated email templates.</p>
          </div>
        </div>

        {/* Custom Tabs */}
        <div className="flex space-x-1 p-1 bg-slate-100 rounded-xl w-fit">
          <button
            onClick={() => { setActiveTab("smtp"); setStatus({ type: null, message: "" }); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "smtp" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
            }`}
          >
            <Settings className="w-4 h-4" />
            SMTP Configuration
          </button>
          <button
            onClick={() => { setActiveTab("templates"); setStatus({ type: null, message: "" }); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "templates" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
            }`}
          >
            <LayoutTemplate className="w-4 h-4" />
            Template Builder
          </button>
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

        {/* SMTP TAB */}
        {activeTab === "smtp" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900">Gmail Address</h3>
                  <input
                    type="email"
                    placeholder="placement.cell@gmail.com"
                    value={smtpEmail}
                    onChange={(e) => setSmtpEmail(e.target.value)}
                    className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500 transition-all font-mono"
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900">App Password</h3>
                  <p className="text-sm text-slate-500 -mt-2">Do not use your standard password. Use a Google App Password.</p>
                  <input
                    type="text"
                    placeholder="••••••••••••••••"
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500 transition-all font-mono"
                  />
                </div>

                <div className="pt-4 flex items-center gap-4">
                  <button
                    onClick={handleSaveSmtp}
                    disabled={savingSmtp}
                    className="flex items-center gap-2 px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-colors disabled:opacity-70"
                  >
                    {savingSmtp ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <Save className="w-4 h-4" />}
                    {savingSmtp ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-6 md:p-8 rounded-2xl border border-slate-800 shadow-lg space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                <h3 className="text-lg font-semibold relative z-10">Test SMTP Connection</h3>
                <p className="text-sm text-slate-400 relative z-10">Send a test email to verify your settings.</p>
                <div className="flex gap-3 relative z-10">
                  <input
                    type="email"
                    placeholder="Enter your personal email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    className="flex-1 px-4 py-3 border border-slate-700 rounded-xl bg-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500 text-white"
                  />
                  <button
                    onClick={handleTestSmtp}
                    disabled={testingSmtp}
                    className="px-6 py-3 bg-white text-slate-900 rounded-xl font-medium hover:bg-slate-100 transition-colors disabled:opacity-70 whitespace-nowrap"
                  >
                    {testingSmtp ? "Sending..." : "Send Test"}
                  </button>
                </div>
              </div>
            </div>

            <div className="md:col-span-1">
              <div className="bg-rose-50 rounded-2xl p-6 border border-rose-100">
                <h4 className="font-semibold text-rose-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                  How to get an App Password
                </h4>
                <ol className="list-decimal list-inside space-y-3 text-sm text-rose-800">
                  <li>Go to your Google Account.</li>
                  <li>Select <strong>Security</strong> on the left panel.</li>
                  <li>Under "How you sign in to Google", make sure <strong>2-Step Verification</strong> is ON.</li>
                  <li>Click on <strong>App passwords</strong> (or search for it).</li>
                  <li>Create a new app password named "Placement App".</li>
                  <li>Copy the 16-character code and paste it here.</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATES TAB */}
        {activeTab === "templates" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900">
                    {selectedTemplate ? "Edit Template" : "Create New Template"}
                  </h3>
                  {selectedTemplate && (
                    <button 
                      onClick={() => { setSelectedTemplate(null); setTemplateForm({ name: "", subject: "", body: "" }); }}
                      className="text-sm font-medium text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Internal Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Welcome Email"
                      value={templateForm.name}
                      onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                      className="block w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Email Subject</label>
                    <input
                      type="text"
                      placeholder="e.g., Welcome to Atria Placement App!"
                      value={templateForm.subject}
                      onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
                      className="block w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-end mb-1">
                      <label className="block text-sm font-semibold text-slate-700">Email Body (HTML Supported)</label>
                    </div>
                    <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-rose-500 focus-within:border-rose-500">
                      <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex gap-2">
                        <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded">{'<b>'} Bold</span>
                        <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded">{'<i>'} Italic</span>
                        <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded">{'<br/>'} Line Break</span>
                      </div>
                      <textarea
                        rows={12}
                        placeholder="Write your email content here. You can use standard HTML tags for bold, links, etc."
                        value={templateForm.body}
                        onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })}
                        className="block w-full px-4 py-3 focus:outline-none resize-y font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleSaveTemplate}
                    disabled={savingTemplate}
                    className="flex items-center gap-2 px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-colors disabled:opacity-70"
                  >
                    {savingTemplate ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : <Save className="w-4 h-4" />}
                    {selectedTemplate ? "Update Template" : "Save Template"}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 h-full">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Saved Templates</h3>
                
                {loadingTemplates ? (
                  <div className="flex justify-center p-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-rose-500"></div>
                  </div>
                ) : templates.length === 0 ? (
                  <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-xl">
                    <LayoutTemplate className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">No templates saved yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {templates.map(t => (
                      <div key={t._id} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm hover:border-rose-300 transition-colors group">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-slate-900 text-sm">{t.name}</h4>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">{t.subject}</p>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => editTemplate(t)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50">
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteTemplate(t._id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
