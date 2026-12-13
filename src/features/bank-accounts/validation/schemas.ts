import { z } from 'zod';

export const linkBankSchema = z.object({
  bankName: z.string().min(2, 'validation.bankName'),
  accountHolderName: z.string().min(2, 'validation.holderName'),
  accountNumber: z
    .string()
    .min(6, 'validation.accountNumber')
    .max(20, 'validation.accountNumber')
    .regex(/^\d+$/, 'validation.accountDigits'),
});

export type LinkBankFormValues = z.infer<typeof linkBankSchema>;
