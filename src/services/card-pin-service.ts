import { supabase } from '@/lib/supabase';

export async function setCardPin(pin: string): Promise<void> {
  const { error } = await supabase.rpc('set_card_pin', { p_pin: pin });
  if (error) throw error;
}

export async function verifyCardPin(pin: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('verify_card_pin', { p_pin: pin });
  if (error) throw error;
  return data === true;
}

export async function hasCardPin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('has_card_pin');
  if (error) throw error;
  return data === true;
}
