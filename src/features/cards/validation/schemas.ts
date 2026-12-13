import { z } from 'zod';

/** `requireCurrentPin` is false only for a user's very first PIN setup. */
export function buildChangePinSchema(requireCurrentPin: boolean) {
  return z
    .object({
      currentPin: requireCurrentPin
        ? z.string().regex(/^\d{4}$/, 'validation.pinCurrent')
        : z.string(),
      pin: z.string().regex(/^\d{4}$/, 'validation.pin'),
      confirmPin: z.string().regex(/^\d{4}$/, 'validation.pin'),
    })
    .refine((data) => data.pin === data.confirmPin, {
      message: 'validation.pinMismatch',
      path: ['confirmPin'],
    });
}

export type ChangePinFormValues = {
  currentPin: string;
  pin: string;
  confirmPin: string;
};
