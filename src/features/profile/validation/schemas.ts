import { z } from 'zod';

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a valid phone number'),
});

export type PersonalInfoFormValues = z.infer<typeof personalInfoSchema>;
