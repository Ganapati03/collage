"use client";

import { useState, useEffect } from "react";
import { Mail, X, Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface SendEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipients: { email: string; name: string }[];
}

export function SendEmailModal({ isOpen, onClose, recipients }: SendEmailModalProps) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | "info" | null; message: string }>({ type: null, message: "" });
  const [progress, setProgress] = useState<{ total: number; remaining: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchTemplates();
      setStatus({ type: null, message: "" });
      setSubject("");
      setBody("");
      setSelectedTemplateId("");
      setProgress(null);
    }
  }, [isOpen]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/officer/email-templates");
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates || []);
      }
    } catch (e) {
      console.error("Failed to load templates", e);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedTemplateId(id);
    const template = templates.find(t => t._id === id);
    if (template) {
      // Basic substitution preview with the first recipient's name, or generic "User" if bulk
      const previewName = recipients.length === 1 ? recipients[0].name : '{{name}}';
      let parsedSubject = template.subject.replace(/{{name}}/gi, previewName);
      let parsedBody = template.body.replace(/{{name}}/gi, previewName);
      
      setSubject(parsedSubject);
      setBody(parsedBody);
    } else {
      setSubject("");
      setBody("");
    }
  };

  const handleSend = async () => {
    if (!subject || !body) {
      setStatus({ type: "error", message: "Subject and body are required." });
      return;
    }
    if (recipients.length === 0) {
      setStatus({ type: "error", message: "No recipients selected." });
      return;
    }

    setSending(true);
    setStatus({ type: "info", message: `Queuing ${recipients.length} emails...` });

    try {
      // 1. Queue the emails
      const queueRes = await fetch("/api/officer/send-email/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients,
          subject,
          html: body
        })
      });

      const queueData = await queueRes.json();
      if (!queueRes.ok) {
        setStatus({ type: "error", message: queueData.error || "Failed to queue emails." });
        setSending(false);
        return;
      }

      const batchId = queueData.batchId;
      const totalQueued = queueData.totalQueued;
      
      setProgress({ total: totalQueued, remaining: totalQueued });
      setStatus({ type: "info", message: `Processing emails. Please do not close this window...` });

      // 2. Poll the processor
      let remaining = totalQueued;
      while (remaining > 0) {
        const processRes = await fetch("/api/officer/send-email/process", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ batchId })
        });
        
        if (!processRes.ok) {
          setStatus({ type: "error", message: "Error occurred during processing. Some emails may be pending." });
          setSending(false);
          return;
        }

        const processData = await processRes.json();
        remaining = processData.remaining;
        
        setProgress({ total: totalQueued, remaining });
        
        // Wait 2 seconds before next poll
        if (remaining > 0) {
          await new Promise(r => setTimeout(r, 2000));
        }
      }

      setStatus({ type: "success", message: `Successfully sent ${totalQueued} emails!` });
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (e) {
      setStatus({ type: "error", message: "Network error occurred." });
      setSending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white rounded-2xl border-none shadow-2xl">
        <div className="bg-rose-50 p-6 border-b border-rose-100 flex items-start gap-4">
          <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <DialogTitle className="text-xl font-bold text-slate-900 mb-1">Send Email</DialogTitle>
            <DialogDescription className="text-slate-600 text-sm">
              {recipients.length === 1 ? (
                <>Dispatch an email to <strong className="text-slate-900">{recipients[0].name}</strong> ({recipients[0].email})</>
              ) : (
                <>Dispatching bulk email to <strong className="text-rose-600">{recipients.length} Selected Users</strong></>
              )}
            </DialogDescription>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {progress && progress.total > 0 && (
            <div className="w-full bg-slate-100 rounded-full h-2 mb-2 overflow-hidden">
              <div 
                className="bg-rose-500 h-2 rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${((progress.total - progress.remaining) / progress.total) * 100}%` }}
              ></div>
            </div>
          )}

          {status.message && (
            <div className={`p-4 rounded-xl flex items-start gap-3 border ${
              status.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 
              status.type === 'info' ? 'bg-blue-50 border-blue-200 text-blue-800' : 
              'bg-red-50 border-red-200 text-red-800'
            }`}>
              {status.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : status.type === 'info' ? (
                <Loader2 className="w-5 h-5 shrink-0 mt-0.5 animate-spin" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">{status.message}</p>
                {progress && progress.remaining > 0 && (
                  <p className="text-xs mt-1 text-blue-600 font-semibold">{progress.total - progress.remaining} / {progress.total} Sent</p>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Select Template</label>
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-slate-500 py-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading templates...
              </div>
            ) : (
              <select
                value={selectedTemplateId}
                onChange={handleTemplateChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all appearance-none"
              >
                <option value="">-- Custom Email --</option>
                {templates.map(t => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject..."
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Message Body (HTML)</label>
            <textarea
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message here..."
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 resize-y font-mono text-sm"
            />
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={sending} className="rounded-xl px-6">
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending} className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl px-6 gap-2">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {sending ? "Sending..." : "Send Email"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
