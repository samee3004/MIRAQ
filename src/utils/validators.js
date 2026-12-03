import { z } from 'zod';

const email = z.string().trim().toLowerCase().email().max(254);
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const signupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  email,
  password,
});
export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(20).max(200), password });
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: password,
});
export const deleteAccountSchema = z.object({ password: z.string().min(1).max(128) });
export const profileSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  preferences: z
    .object({
      theme: z.enum(['light', 'dark', 'system']).optional(),
      sendOnEnter: z.boolean().optional(),
      showTimestamps: z.boolean().optional(),
      customInstructions: z.string().max(1000).optional(),
    })
    .optional(),
});
export const createConversationSchema = z.object({ assistant: z.string().max(20).optional() });
export const renameSchema = z.object({ title: z.string().trim().min(1).max(120) });
export const chatSchema = z
  .object({
    content: z.string().trim().max(8000).optional(),
    regenerate: z.boolean().optional().default(false),
  })
  .refine((v) => v.regenerate || (v.content && v.content.length > 0), {
    message: 'Message content is required',
    path: ['content'],
  });
