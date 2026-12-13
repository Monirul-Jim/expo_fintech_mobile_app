import { z } from 'zod';

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, 'validation.fullName'),
  phone: z.string().min(7, 'validation.phone'),
  bankName: z.string().optional(),
});

export type PersonalInfoFormValues = z.infer<typeof personalInfoSchema>;
