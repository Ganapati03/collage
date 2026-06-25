"use client";

import { useEffect, useState } from "react";
import { X, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function GlobalAlert({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<{ id: number; message: string }[]>([]);

  useEffect(() => {
    // Save original alert to prevent losing it completely if needed internally
    const originalAlert = window.alert;

    // Override global window.alert
    window.alert = (message: any) => {
      const id = Date.now();
      const msgString = String(message);
      
      setAlerts((prev) => [...prev, { id, message: msgString }]);

      // Auto-dismiss after 4 seconds
      setTimeout(() => {
        setAlerts((prev) => prev.filter((a) => a.id !== id));
      }, 4000);
    };

    return () => {
      // Restore on unmount
      window.alert = originalAlert;
    };
  }, []);

  const removeAlert = (id: number) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <>
      {children}
      
      {/* Toast Container - Fixed at top center */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              className="bg-red-600 text-white px-5 py-3.5 rounded-lg shadow-xl shadow-red-600/20 flex items-center gap-3 min-w-[300px] max-w-[500px] pointer-events-auto"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-red-100" />
              <p className="text-sm font-medium flex-1">{alert.message}</p>
              <button
                onClick={() => removeAlert(alert.id)}
                className="shrink-0 p-1 hover:bg-red-700 rounded-md transition-colors text-red-100 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
