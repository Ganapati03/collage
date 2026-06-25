import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().min(1, "Your username or email is required"),
  password: z.string().min(1, "Your password is required"),
  rememberMe: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
