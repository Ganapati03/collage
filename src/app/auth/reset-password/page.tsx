"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthSidebar } from "@/features/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing password reset token.");
    }
  }, [token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (password !== confirmPassword) {
      setStatus("error");
      setMessage("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setStatus("error");
      setMessage("Password must be at least 6 characters long");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Failed to reset password");
      } else {
        setStatus("success");
        setMessage("Your password has been reset successfully. You can now login with your new password.");
      }
    } catch (err) {
      setStatus("error");
      setMessage("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-background">
      <AuthSidebar 
        title="Password Recovery"
        heading="Set New Password"
        description="Choose a strong password to secure your account."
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
                Set New Password
              </h1>
              <p className="text-muted-foreground text-sm mt-3">
                Please enter your new password below.
              </p>
            </div>

            {status === "success" ? (
              <div className="space-y-6">
                <div className="p-4 rounded-md bg-green-500/10 border border-green-500/20 text-green-600 text-sm">
                  {message}
                </div>
                <Button
                  onClick={() => router.push("/auth/student/login")}
                  className="w-full h-12 text-base font-semibold"
                >
                  Go to Login
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                {status === "error" && (
                  <div className="p-3 rounded bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                    {message}
                  </div>
                )}
                <div className="space-y-3">
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="New Password"
                    className="h-12 bg-background border-border"
                    required
                    disabled={!token}
                  />
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm New Password"
                    className="h-12 bg-background border-border"
                    required
                    disabled={!token}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={status === "loading" || !token || !password || !confirmPassword}
                  className="w-full h-12 text-base font-semibold mt-4"
                >
                  {status === "loading" ? "Resetting..." : "Reset Password"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
