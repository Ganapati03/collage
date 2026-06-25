"use client";

import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const PostBlogForm = () => {
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = (data: any) => {
    console.log("Blog Posted:", data);
    alert("Blog published successfully!");
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
      <div className="space-y-2">
        <Label>Blog Title</Label>
        <Input {...register("title", { required: true })} placeholder="e.g. How I cracked the PM interview at Microsoft" className="bg-white" />
      </div>
      <div className="space-y-2">
        <Label>Category</Label>
        <select {...register("category", { required: true })} className="flex h-10 w-full items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
          <option value="interview">Interview Experience</option>
          <option value="career">Career Guidance</option>
          <option value="tech">Technology Trends</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label>Content</Label>
        <textarea 
          {...register("content", { required: true })} 
          placeholder="Share your experiences, advice, or insights..."
          className="flex min-h-[200px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
      <Button type="submit" className="w-full bg-rose-600 hover:bg-rose-700 text-white">
        Publish Blog
      </Button>
    </form>
  );
};
