import { supabase } from '@/lib/supabase';

export type PayMerchantResult = { success: boolean; message: string };

/**
 * Debit-only demo "pay a merchant" flow — used by Scan to Pay for any QR
 * that isn't another NexaPay user. Never throws on a business-rule decline
 * (insufficient balance, over limit) — those are logged server-side too, so
 * they show up in the user's own activity feed, and are reported back via
 * `success: false` instead of an exception.
 */
export async function payMerchant(merchantName: string, amountCents: number): Promise<PayMerchantResult> {
  const { data, error } = await supabase
    .rpc('record_purchase', { p_merchant_name: merchantName, p_amount_cents: amountCents })
    .single();
  if (error) throw error;

  return data as PayMerchantResult;
}
