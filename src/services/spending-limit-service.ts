import { supabase } from '@/lib/supabase';

export type SpendingLimits = {
  dailyLimitCents: number | null;
  monthlyLimitCents: number | null;
};

export async function getSpendingLimits(userId: string): Promise<SpendingLimits> {
  const { data, error } = await supabase
    .from('spending_limits')
    .select('daily_limit_cents, monthly_limit_cents')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;

  return {
    dailyLimitCents: data?.daily_limit_cents ?? null,
    monthlyLimitCents: data?.monthly_limit_cents ?? null,
  };
}

export async function setSpendingLimits(userId: string, limits: SpendingLimits): Promise<void> {
  const { error } = await supabase.from('spending_limits').upsert(
    {
      user_id: userId,
      daily_limit_cents: limits.dailyLimitCents,
      monthly_limit_cents: limits.monthlyLimitCents,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (error) throw error;
}
