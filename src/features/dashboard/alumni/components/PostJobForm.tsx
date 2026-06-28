"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export const PostJobForm = () => {
  const { register, handleSubmit, reset } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/alumni/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (res.ok) {
        alert("Job opportunity posted successfully!");
        reset();
      } else {
        alert("Failed to post job.");
      }
    } catch (error) {
      console.error("Failed to post job:", error);
      alert("An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Job Title</Label>
          <Input {...register("title", { required: true })} placeholder="e.g. Software Engineer" className="bg-white" />
        </div>
        <div className="space-y-2">
          <Label>Company</Label>
          <Input {...register("company", { required: true })} placeholder="e.g. Google" className="bg-white" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Location</Label>
          <Input {...register("location", { required: true })} placeholder="e.g. Bangalore / Remote" className="bg-white" />
        </div>
        <div className="space-y-2">
          <Label>Employment Type</Label>
          <select {...register("type", { required: true })} className="flex h-10 w-full items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
            <option value="full-time">Full-time</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Application Link</Label>
        <Input {...register("link", { required: true })} type="url" placeholder="https://..." className="bg-white" />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <textarea 
          {...register("description", { required: true })} 
          placeholder="Briefly describe the role and any specific requirements or referral details..."
          className="flex min-h-[100px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-full bg-rose-600 hover:bg-rose-700 text-white">
        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Post Opportunity"}
      </Button>
    </form>
  );
};
