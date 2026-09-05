import { z } from 'zod';

export const changePinSchema = z
  .object({
    pin: z.string().regex(/^\d{4}$/, 'Enter a 4-digit PIN'),
    confirmPin: z.string().regex(/^\d{4}$/, 'Enter a 4-digit PIN'),
  })
  .refine((data) => data.pin === data.confirmPin, {
    message: "PINs don't match",
    path: ['confirmPin'],
  });

export type ChangePinFormValues = z.infer<typeof changePinSchema>;
