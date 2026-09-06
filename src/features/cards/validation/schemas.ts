import { z } from 'zod';

/** `requireCurrentPin` is false only for a user's very first PIN setup. */
export function buildChangePinSchema(requireCurrentPin: boolean) {
  return z
    .object({
      currentPin: requireCurrentPin
        ? z.string().regex(/^\d{4}$/, 'Enter your current 4-digit PIN')
        : z.string(),
      pin: z.string().regex(/^\d{4}$/, 'Enter a 4-digit PIN'),
      confirmPin: z.string().regex(/^\d{4}$/, 'Enter a 4-digit PIN'),
    })
    .refine((data) => data.pin === data.confirmPin, {
      message: "PINs don't match",
      path: ['confirmPin'],
    });
}

export type ChangePinFormValues = {
  currentPin: string;
  pin: string;
  confirmPin: string;
};
