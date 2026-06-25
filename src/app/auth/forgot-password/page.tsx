"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthSidebar } from "@/features/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || countdown > 0) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Failed to send reset email");
      } else {
        setStatus("success");
        setMessage("If an account exists, a reset link has been sent to your email.");
        setCountdown(150); // 2.5 minutes
      }
    } catch (err) {
      setStatus("error");
      setMessage("An unexpected error occurred. Please try again.");
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AuthSidebar 
        title="Password Recovery"
        heading="Forgot Your Password?"
        description="Don't worry, it happens to the best of us. We'll get you back in."
      />

      <div className="flex-1 flex flex-col justify-center bg-background">
        <div className="lg:hidden w-full p-6 flex justify-center border-b border-border">
          <Link href="/">
            <Image
              src="/Atria-logo.f721d879.png"
              alt="Atria Logo"
              width={140}
              height={48}
              className="object-contain h-10 w-auto"
              priority
            />
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center py-12">
          <div className="w-full max-w-[420px] mx-auto p-6 md:p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1">
                Forgot Password
              </h1>
              <p className="text-muted-foreground text-sm mt-3">
                Enter your email address and we'll send you a link to reset your password.
              </p>
            </div>

            {status === "success" ? (
              <div className="p-4 rounded-md bg-green-500/10 border border-green-500/20 text-green-600 text-sm">
                {message}
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                {status === "error" && (
                  <div className="p-3 rounded bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                    {message}
                  </div>
                )}
                <div className="space-y-1">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="h-12 bg-background border-border"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={status === "loading" || !email || countdown > 0}
                  className="w-full h-12 text-base font-semibold mt-2"
                >
                  {status === "loading" 
                    ? "Sending..." 
                    : countdown > 0 
                    ? `Resend available in ${formatTime(countdown)}` 
                    : "Send Reset Link"}
                </Button>
              </form>
            )}

            <div className="text-center mt-10">
              <Link href="/auth/student/login" className="text-sm text-blue-600 hover:underline">
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
