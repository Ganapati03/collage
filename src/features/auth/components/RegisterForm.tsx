"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { registerSchema, type RegisterFormData } from "../schemas/register.schema";

interface RegisterFormProps {
  role: "student" | "alumni";
}

export const RegisterForm = ({ role }: RegisterFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      agreeTerms: false,
    },
  });

  const agreeTerms = watch("agreeTerms");

  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.fullName,
          email: data.email,
          password: data.password,
          role: role,
        }),
      });
      
      const json = await res.json();
      
      if (!res.ok) {
        setServerError(json.error || "Registration failed. Please try again.");
        return;
      }

      // Success, redirect to dashboard based on role
      window.location.href = `/dashboard/${role}`;
    } catch (e) {
      setServerError("An unexpected error occurred.");
    }
  };

  const title = role === "student" ? "Create a Student account" : "Create an Alumni account";
  const subtitle = role === "student" 
    ? "Be part of our community of top-tier students and launch your career"
    : "Join our network to mentor students, offer referrals, and stay connected";
  const loginHref = `/auth/${role}/login`;

  return (
    <div className="w-full max-w-[420px] mx-auto p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1">
          Join us<br />
          {title}
        </h1>
        <p className="text-muted-foreground text-sm mt-3">
          {subtitle}
        </p>
      </div>

      {serverError && (
        <div className="mb-4 p-3 rounded bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Input
            {...register("fullName")}
            type="text"
            placeholder="Full Name"
            className="h-12 bg-background border-border"
          />
          {errors.fullName && (
            <p className="text-destructive text-xs mt-1">{errors.fullName.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Input
            {...register("email")}
            type="email"
            placeholder="Email"
            className="h-12 bg-background border-border"
          />
          {errors.email && (
            <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Input
            {...register("password")}
            type="password"
            placeholder="Your password"
            className="h-12 bg-background border-border"
          />
          {errors.password && (
            <p className="text-destructive text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-start space-x-2 pt-2">
          <Checkbox
            id="agreeTerms"
            checked={agreeTerms}
            onCheckedChange={(checked) => setValue("agreeTerms", checked as boolean, { shouldValidate: true })}
            className="mt-1"
          />
          <Label
            htmlFor="agreeTerms"
            className="text-sm font-normal text-muted-foreground leading-relaxed cursor-pointer"
          >
            I agree to Atria's <Link href="/terms" className="text-blue-600 hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>.
          </Label>
        </div>
        {errors.agreeTerms && (
          <p className="text-destructive text-xs mt-1">{errors.agreeTerms.message}</p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-12 text-base font-semibold mt-4"
        >
          {isSubmitting ? "Signing up..." : "Sign up"}
        </Button>
      </form>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">or</span>
        </div>
      </div>

      <div className="space-y-4">
        <Button
          variant="outline"
          className="w-full h-11 bg-background text-foreground border-border hover:bg-muted"
        >
          <svg
            className="mr-2 h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </Button>
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="outline"
            className="w-full h-11 bg-background text-foreground border-border hover:bg-muted"
            nativeButton={false}
            render={<a href="/auth/linkedin" />}
          >
            <svg
              className="mr-2 h-4 w-4 text-[#0A66C2]"
              fill="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            LinkedIn
          </Button>
          <Button
            variant="outline"
            className="w-full h-11 bg-background text-foreground border-border hover:bg-muted"
            nativeButton={false}
            render={<a href="/auth/github" />}
          >
            <svg
              className="mr-2 h-4 w-4"
              fill="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
            </svg>
            GitHub
          </Button>
        </div>
      </div>

      <div className="text-center mt-10">
        <span className="text-sm text-muted-foreground">Already have an account? </span>
        <Link href={loginHref} className="text-sm text-blue-600 hover:underline">
          Log in
        </Link>
      </div>
    </div>
  );
};
