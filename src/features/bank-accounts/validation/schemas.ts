import { z } from 'zod';

export const linkBankSchema = z.object({
  bankName: z.string().min(2, 'Enter your bank name'),
  accountHolderName: z.string().min(2, 'Enter the account holder name'),
  accountNumber: z
    .string()
    .min(6, 'Enter a valid account number')
    .max(20, 'Enter a valid account number')
    .regex(/^\d+$/, 'Account number must be digits only'),
});

export type LinkBankFormValues = z.infer<typeof linkBankSchema>;
